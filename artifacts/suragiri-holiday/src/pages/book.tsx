import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/constants";
import {
  useListVehicles,
  getListVehiclesQueryKey,
  useEstimateFare,
  useCreateBooking
} from "@workspace/api-client-react";
import { Car, MapPin, Calendar, User, IndianRupee, Loader2, Info, Navigation, RotateCcw, MapPinned, CreditCard } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

const POPULAR_DESTINATIONS = [
  { name: "Dharmasthala", state: "Karnataka" },
  { name: "Goa", state: "Goa" },
  { name: "Murudeshwar", state: "Karnataka" },
  { name: "Tirupati", state: "Andhra Pradesh" },
];

const bookingSchema = z.object({
  vehicleId: z.string().min(1, "Please select a vehicle"),
  pickupLocation: z.string().min(3, "Pickup location is required"),
  dropLocation: z.string().min(3, "Drop location is required"),
  pickupDate: z.string().min(1, "Pickup date is required"),
  returnDate: z.string().min(1, "Return date is required"),
  estimatedKm: z.coerce.number().min(10, "Minimum 10 km required").default(100),
  customerName: z.string().min(3, "Full name is required"),
  customerPhone: z.string().min(10, "Valid phone number is required"),
  customerEmail: z.string().email("Valid email is required").optional().or(z.literal("")),
  notes: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

async function geocode(place: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(place + ", India")}&format=json&limit=1`;
    const res = await fetch(url, { headers: { "Accept-Language": "en" } });
    const data = await res.json();
    if (data && data[0]) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
  } catch { /* ignore */ }
  return null;
}

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
    const res = await fetch(url, { headers: { "Accept-Language": "en" } });
    const data = await res.json();
    const a = data.address;
    return a.city || a.town || a.village || a.county || data.display_name.split(",")[0];
  } catch { /* ignore */ }
  return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}

async function getDrivingDistanceKm(from: { lat: number; lng: number }, to: { lat: number; lng: number }): Promise<number | null> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.code === "Ok" && data.routes?.[0]) {
      return Math.round(data.routes[0].distance / 1000);
    }
  } catch { /* ignore */ }
  return null;
}

export default function Book() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const preselectedVehicleId = searchParams.get("vehicleId");
  const { toast } = useToast();

  const [fareEstimate, setFareEstimate] = useState<any>(null);
  const [locating, setLocating] = useState(false);
  const [calculatingDist, setCalculatingDist] = useState(false);

  const { data: vehicles, isLoading: vehiclesLoading } = useListVehicles({}, {
    query: { queryKey: getListVehiclesQueryKey({}) }
  });

  const [checkingOut, setCheckingOut] = useState(false);
  const estimateFareMutation = useEstimateFare();
  const createBookingMutation = useCreateBooking();

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      vehicleId: preselectedVehicleId || "",
      pickupLocation: "",
      dropLocation: "",
      pickupDate: format(new Date(Date.now() + 86400000), "yyyy-MM-dd"),
      returnDate: format(new Date(Date.now() + 86400000 * 2), "yyyy-MM-dd"),
      estimatedKm: 0,
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      notes: "",
    },
  });

  const { watch, setValue, trigger } = form;
  const watchedFields = watch();
  const selectedVehicle = vehicles?.find(v => v.id.toString() === watchedFields.vehicleId);

  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  useEffect(() => {
    const { vehicleId, pickupDate, returnDate, estimatedKm } = watchedFields;
    if (vehicleId && pickupDate && returnDate && estimatedKm > 0) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        estimateFareMutation.mutate({
          data: {
            vehicleId: parseInt(vehicleId),
            pickupLocation: watchedFields.pickupLocation || "TBD",
            dropLocation: watchedFields.dropLocation || "TBD",
            pickupDate,
            returnDate,
            estimatedKm: Number(estimatedKm),
          }
        }, {
          onSuccess: (data) => setFareEstimate(data),
        });
      }, 600);
    }
  }, [watchedFields.vehicleId, watchedFields.pickupDate, watchedFields.returnDate, watchedFields.estimatedKm]);

  const useMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      toast({ title: "Not supported", description: "Your browser doesn't support geolocation.", variant: "destructive" });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const name = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        setValue("pickupLocation", name);
        trigger("pickupLocation");
        setLocating(false);
        toast({ title: "Location detected", description: `Pickup set to: ${name}` });
      },
      () => {
        setLocating(false);
        toast({ title: "Location unavailable", description: "Please type your pickup location manually.", variant: "destructive" });
      },
      { timeout: 10000 }
    );
  }, [setValue, trigger, toast]);

  const autoCalculateDistance = useCallback(async () => {
    const pickup = watchedFields.pickupLocation?.trim();
    const drop = watchedFields.dropLocation?.trim();
    if (!pickup || !drop || pickup.length < 3 || drop.length < 3) {
      toast({ title: "Enter both locations first", description: "Fill in pickup and drop locations before calculating distance.", variant: "destructive" });
      return;
    }
    setCalculatingDist(true);
    try {
      const [fromCoords, toCoords] = await Promise.all([geocode(pickup), geocode(drop)]);
      if (!fromCoords || !toCoords) {
        toast({ title: "Location not found", description: "Could not find one of the locations. Try a city name.", variant: "destructive" });
        return;
      }
      const oneWayKm = await getDrivingDistanceKm(fromCoords, toCoords);
      if (!oneWayKm) {
        toast({ title: "Route not found", description: "Could not calculate distance. Please enter manually.", variant: "destructive" });
        return;
      }
      const roundTrip = oneWayKm * 2;
      setValue("estimatedKm", roundTrip);
      trigger("estimatedKm");
      toast({ title: "Distance calculated", description: `~${oneWayKm} km one way → ${roundTrip} km round trip` });
    } finally {
      setCalculatingDist(false);
    }
  }, [watchedFields.pickupLocation, watchedFields.dropLocation, setValue, trigger, toast]);

  const onSubmit = async (data: BookingFormValues) => {
    if (!fareEstimate) {
      toast({ title: "Waiting for fare estimate", description: "Please wait while we calculate your fare.", variant: "destructive" });
      return;
    }
    setCheckingOut(true);
    try {
      const res = await fetch("/api/stripe/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: parseInt(data.vehicleId),
          customerId: "phone_" + data.customerPhone.replace(/\D/g, ""),
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: data.customerEmail || "",
          pickupLocation: data.pickupLocation,
          dropLocation: data.dropLocation,
          pickupDate: data.pickupDate,
          returnDate: data.returnDate,
          estimatedKm: Number(data.estimatedKm),
          totalAmount: fareEstimate.totalAmount,
          vehicleName: selectedVehicle?.name || "Tempo Traveller",
          notes: data.notes || "",
        }),
      });
      const json = await res.json();
      if (json.url) {
        window.location.href = json.url;
      } else {
        toast({ title: "Payment setup failed", description: json.error || "Please try again.", variant: "destructive" });
        setCheckingOut(false);
      }
    } catch {
      toast({ title: "Network error", description: "Could not reach payment server. Please try again.", variant: "destructive" });
      setCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />

      <div className="bg-secondary py-12 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-white mb-4">Book Your Vehicle</h1>
          <p className="text-white/80 max-w-2xl mx-auto">Fill in the details below to get an instant fare estimate and confirm your booking.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <div className="lg:col-span-2 space-y-6">

            {/* Popular Destinations */}
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold flex items-center gap-2 text-secondary">
                  <MapPinned className="h-4 w-4 text-primary" /> Popular Destinations
                </CardTitle>
                <CardDescription className="text-xs">Click a destination to set it as your drop location</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_DESTINATIONS.map(dest => (
                    <button
                      key={dest.name}
                      type="button"
                      onClick={() => {
                        setValue("dropLocation", dest.name);
                        trigger("dropLocation");
                      }}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                        watchedFields.dropLocation === dest.name
                          ? "bg-primary text-white border-primary"
                          : "bg-card border-border text-secondary hover:border-primary hover:text-primary"
                      }`}
                    >
                      📍 {dest.name}
                      <span className="text-xs ml-1 opacity-60">{dest.state}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Main Booking Form */}
            <Card className="border-border shadow-md">
              <CardHeader className="bg-muted/50 border-b border-border pb-6">
                <CardTitle className="text-2xl font-serif flex items-center gap-2 text-secondary">
                  <Car className="h-6 w-6 text-primary" /> Journey Details
                </CardTitle>
                <CardDescription>Select a vehicle and enter your trip requirements.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form id="booking-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                  {/* Step 1: Vehicle */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <span className="bg-primary text-primary-foreground h-6 w-6 rounded-full flex items-center justify-center text-sm">1</span>
                      Select Vehicle
                    </h3>
                    <div className="grid gap-2">
                      <Label htmlFor="vehicleId">Vehicle Type <span className="text-destructive">*</span></Label>
                      <Select
                        value={watchedFields.vehicleId}
                        onValueChange={(val) => { setValue("vehicleId", val); trigger("vehicleId"); }}
                      >
                        <SelectTrigger className={form.formState.errors.vehicleId ? "border-destructive" : ""}>
                          <SelectValue placeholder={vehiclesLoading ? "Loading vehicles..." : "Select a vehicle..."} />
                        </SelectTrigger>
                        <SelectContent>
                          {vehicles?.map(v => (
                            <SelectItem key={v.id} value={v.id.toString()}>
                              {v.name} — {formatCurrency(v.pricePerKm)}/km
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.vehicleId && (
                        <p className="text-sm text-destructive">{form.formState.errors.vehicleId.message}</p>
                      )}
                    </div>
                    {/* Pricing info */}
                    <div className="bg-muted/40 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
                      <p className="font-semibold text-secondary text-sm">Pricing Rates</p>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-1">
                        <span>12-seat Non-AC</span><span>₹6,000/day + ₹22/km extra</span>
                        <span>12-seat AC</span><span>₹7,500/day + ₹25/km extra</span>
                        <span>21-seat Non-AC</span><span>₹6,000/day + ₹30/km extra</span>
                        <span>21-seat AC</span><span>₹7,500/day + ₹35/km extra</span>
                      </div>
                      <p className="text-primary font-medium mt-2">✓ 250 km included per day in base charge</p>
                    </div>
                  </div>

                  <Separator />

                  {/* Step 2: Trip Details */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <span className="bg-primary text-primary-foreground h-6 w-6 rounded-full flex items-center justify-center text-sm">2</span>
                      Trip Schedule
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="grid gap-2">
                        <Label htmlFor="pickupLocation">
                          Pickup Location <span className="text-destructive">*</span>
                        </Label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="pickupLocation"
                              placeholder="Enter pickup city/address"
                              className={`pl-9 ${form.formState.errors.pickupLocation ? "border-destructive" : ""}`}
                              {...form.register("pickupLocation")}
                            />
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            title="Use my current location"
                            onClick={useMyLocation}
                            disabled={locating}
                            className="shrink-0"
                          >
                            {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
                          </Button>
                        </div>
                        {form.formState.errors.pickupLocation && (
                          <p className="text-sm text-destructive">{form.formState.errors.pickupLocation.message}</p>
                        )}
                      </div>

                      <div className="grid gap-2">
                        <Label htmlFor="dropLocation">Drop Location <span className="text-destructive">*</span></Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="dropLocation"
                            placeholder="Enter destination"
                            className={`pl-9 ${form.formState.errors.dropLocation ? "border-destructive" : ""}`}
                            {...form.register("dropLocation")}
                          />
                        </div>
                        {form.formState.errors.dropLocation && (
                          <p className="text-sm text-destructive">{form.formState.errors.dropLocation.message}</p>
                        )}
                      </div>

                      <div className="grid gap-2">
                        <Label htmlFor="pickupDate">Pickup Date <span className="text-destructive">*</span></Label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="pickupDate"
                            type="date"
                            min={format(new Date(), "yyyy-MM-dd")}
                            className={`pl-9 ${form.formState.errors.pickupDate ? "border-destructive" : ""}`}
                            {...form.register("pickupDate")}
                          />
                        </div>
                        {form.formState.errors.pickupDate && (
                          <p className="text-sm text-destructive">{form.formState.errors.pickupDate.message}</p>
                        )}
                      </div>

                      <div className="grid gap-2">
                        <Label htmlFor="returnDate">Return Date <span className="text-destructive">*</span></Label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="returnDate"
                            type="date"
                            min={watchedFields.pickupDate || format(new Date(), "yyyy-MM-dd")}
                            className={`pl-9 ${form.formState.errors.returnDate ? "border-destructive" : ""}`}
                            {...form.register("returnDate")}
                          />
                        </div>
                        {form.formState.errors.returnDate && (
                          <p className="text-sm text-destructive">{form.formState.errors.returnDate.message}</p>
                        )}
                      </div>

                      <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="estimatedKm" className="flex items-center justify-between">
                          <span>Estimated Total Kilometers <span className="text-primary font-semibold">(Round Trip)</span> <span className="text-destructive">*</span></span>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="text-xs h-7 gap-1"
                            onClick={autoCalculateDistance}
                            disabled={calculatingDist}
                          >
                            {calculatingDist ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />}
                            Auto-calculate
                          </Button>
                        </Label>
                        <div className="relative">
                          <Input
                            id="estimatedKm"
                            type="number"
                            min="10"
                            placeholder="e.g. 350"
                            className={form.formState.errors.estimatedKm ? "border-destructive" : ""}
                            {...form.register("estimatedKm")}
                          />
                          <span className="absolute right-4 top-2.5 text-sm text-muted-foreground">km</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Total distance for the full trip (there and back). Click <strong>Auto-calculate</strong> after entering pickup and drop locations. Final billing based on actual odometer reading.
                        </p>
                        {form.formState.errors.estimatedKm && (
                          <p className="text-sm text-destructive">{form.formState.errors.estimatedKm.message}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Step 3: Personal Details */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <span className="bg-primary text-primary-foreground h-6 w-6 rounded-full flex items-center justify-center text-sm">3</span>
                      Personal Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="grid gap-2">
                        <Label htmlFor="customerName">Full Name <span className="text-destructive">*</span></Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="customerName"
                            placeholder="Your full name"
                            className={`pl-9 ${form.formState.errors.customerName ? "border-destructive" : ""}`}
                            {...form.register("customerName")}
                          />
                        </div>
                        {form.formState.errors.customerName && (
                          <p className="text-sm text-destructive">{form.formState.errors.customerName.message}</p>
                        )}
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="customerPhone">Mobile Number <span className="text-destructive">*</span></Label>
                        <Input
                          id="customerPhone"
                          type="tel"
                          placeholder="9876543210"
                          className={form.formState.errors.customerPhone ? "border-destructive" : ""}
                          {...form.register("customerPhone")}
                        />
                        <p className="text-xs text-muted-foreground">Use this number to view your bookings later.</p>
                        {form.formState.errors.customerPhone && (
                          <p className="text-sm text-destructive">{form.formState.errors.customerPhone.message}</p>
                        )}
                      </div>
                      <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="customerEmail">Email Address (Optional)</Label>
                        <Input
                          id="customerEmail"
                          type="email"
                          placeholder="you@example.com"
                          className={form.formState.errors.customerEmail ? "border-destructive" : ""}
                          {...form.register("customerEmail")}
                        />
                      </div>
                      <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="notes">Special Requirements / Notes (Optional)</Label>
                        <Textarea
                          id="notes"
                          placeholder="Any special instructions for the driver, luggage requirements, etc."
                          {...form.register("notes")}
                        />
                      </div>
                    </div>
                  </div>

                </form>
              </CardContent>
            </Card>
          </div>

          {/* Fare Estimate Panel */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="border-primary/20 shadow-md bg-card overflow-hidden">
                <div className="bg-secondary p-4 text-white">
                  <h3 className="font-serif font-bold text-xl flex items-center gap-2">
                    <IndianRupee className="h-5 w-5 text-primary" /> Fare Estimate
                  </h3>
                </div>
                <CardContent className="p-6 space-y-6">
                  {estimateFareMutation.isPending && (
                    <div className="py-8 flex flex-col items-center justify-center text-muted-foreground">
                      <Loader2 className="h-8 w-8 animate-spin mb-2 text-primary" />
                      <p>Calculating fare...</p>
                    </div>
                  )}

                  {!estimateFareMutation.isPending && !fareEstimate && (
                    <div className="py-8 text-center text-muted-foreground border border-dashed rounded-lg">
                      <p className="text-sm">Select a vehicle and enter trip details to see the fare estimate.</p>
                    </div>
                  )}

                  {!estimateFareMutation.isPending && fareEstimate && (
                    <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                      {selectedVehicle && (
                        <div className="pb-4 border-b border-border">
                          <p className="font-bold text-secondary">{selectedVehicle.name}</p>
                          <p className="text-sm text-muted-foreground">{selectedVehicle.capacity} Seats, {selectedVehicle.ac ? 'AC' : 'Non-AC'}</p>
                        </div>
                      )}

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Base Charge ({fareEstimate.breakdown.days} day{fareEstimate.breakdown.days > 1 ? "s" : ""})</span>
                          <span className="font-medium">{formatCurrency(fareEstimate.baseAmount)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span className="pl-2">↳ Includes {fareEstimate.breakdown.includedKm} km</span>
                          <Badge variant="outline" className="text-xs h-5 text-green-700 border-green-200">Included</Badge>
                        </div>
                        {fareEstimate.breakdown.extraKm > 0 && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Extra km ({fareEstimate.breakdown.extraKm} km @ {formatCurrency(fareEstimate.breakdown.pricePerKm)}/km)</span>
                            <span className="font-medium">+{formatCurrency(fareEstimate.distanceCharge)}</span>
                          </div>
                        )}
                        {fareEstimate.breakdown.extraKm === 0 && (
                          <div className="flex justify-between text-xs text-green-700">
                            <span>No extra km charges</span>
                            <span>—</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-border flex justify-between items-center">
                        <span className="font-bold text-lg text-secondary">Estimated Total</span>
                        <span className="font-bold text-2xl text-primary">{formatCurrency(fareEstimate.totalAmount)}</span>
                      </div>

                      <Alert className="bg-primary/5 border-primary/20">
                        <Info className="h-4 w-4 text-primary" />
                        <AlertDescription className="text-xs text-muted-foreground ml-2">
                          Final bill based on actual km driven. Tolls, parking & driver allowance extra.
                        </AlertDescription>
                      </Alert>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="bg-muted/30 p-4 border-t border-border">
                  <Button
                    type="submit"
                    form="booking-form"
                    className="w-full text-lg h-12 font-bold gap-2"
                    disabled={checkingOut || !fareEstimate}
                  >
                    {checkingOut ? (
                      <><Loader2 className="h-5 w-5 animate-spin" /> Redirecting to Payment…</>
                    ) : (
                      <><CreditCard className="h-5 w-5" /> Pay & Book</>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>

        </div>
      </div>

      <Footer />
    </div>
  );
}
