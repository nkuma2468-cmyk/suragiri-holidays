import { useState, useEffect, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format, differenceInDays } from "date-fns";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Car, MapPin, Calendar, User, IndianRupee, Loader2, Info } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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

export default function Book() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const preselectedVehicleId = searchParams.get("vehicleId");
  const { toast } = useToast();

  const [fareEstimate, setFareEstimate] = useState<any>(null);

  const { data: vehicles, isLoading: vehiclesLoading } = useListVehicles({}, {
    query: { queryKey: getListVehiclesQueryKey({}) }
  });

  const estimateFareMutation = useEstimateFare();
  const createBookingMutation = useCreateBooking();

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      vehicleId: preselectedVehicleId || "",
      pickupLocation: "",
      dropLocation: "",
      pickupDate: format(new Date(Date.now() + 86400000), "yyyy-MM-dd"), // Tomorrow
      returnDate: format(new Date(Date.now() + 86400000 * 2), "yyyy-MM-dd"), // Day after
      estimatedKm: 150,
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      notes: "",
    },
  });

  const { watch, setValue, trigger } = form;
  const watchedFields = watch();
  
  const selectedVehicle = vehicles?.find(v => v.id.toString() === watchedFields.vehicleId);

  // Debounced fare estimation
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);
  
  useEffect(() => {
    const { vehicleId, pickupLocation, dropLocation, pickupDate, returnDate, estimatedKm } = watchedFields;
    
    if (vehicleId && pickupDate && returnDate && estimatedKm > 0) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      
      debounceRef.current = setTimeout(() => {
        estimateFareMutation.mutate({
          data: {
            vehicleId: parseInt(vehicleId),
            pickupLocation: pickupLocation || "TBD",
            dropLocation: dropLocation || "TBD",
            pickupDate,
            returnDate,
            estimatedKm: Number(estimatedKm),
          }
        }, {
          onSuccess: (data) => {
            setFareEstimate(data);
          }
        });
      }, 500);
    }
  }, [
    watchedFields.vehicleId, 
    watchedFields.pickupDate, 
    watchedFields.returnDate, 
    watchedFields.estimatedKm
  ]);

  const onSubmit = async (data: BookingFormValues) => {
    if (!fareEstimate) {
      toast({
        title: "Waiting for fare estimate",
        description: "Please wait a moment while we calculate your fare.",
        variant: "destructive"
      });
      return;
    }

    createBookingMutation.mutate({
      data: {
        vehicleId: parseInt(data.vehicleId),
        // Hardcode a customer ID for mock
        customerId: "cust_" + Math.random().toString(36).substr(2, 9),
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail,
        pickupLocation: data.pickupLocation,
        dropLocation: data.dropLocation,
        pickupDate: data.pickupDate,
        returnDate: data.returnDate,
        estimatedKm: Number(data.estimatedKm),
        totalAmount: fareEstimate.totalAmount,
        notes: data.notes
      }
    }, {
      onSuccess: () => {
        toast({
          title: "Booking Successful",
          description: "Your vehicle has been booked. We will contact you shortly.",
        });
        setLocation("/bookings");
      },
      onError: (err) => {
        toast({
          title: "Booking Failed",
          description: "There was an error processing your booking.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />
      
      <div className="bg-secondary py-12 md:py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-white mb-4">Book Your Vehicle</h1>
          <p className="text-white/80 max-w-2xl mx-auto">
            Fill in the details below to get an instant fare estimate and confirm your booking.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2">
            <Card className="border-border shadow-md">
              <CardHeader className="bg-muted/50 border-b border-border pb-6">
                <CardTitle className="text-2xl font-serif flex items-center gap-2 text-secondary">
                  <Car className="h-6 w-6 text-primary" /> Journey Details
                </CardTitle>
                <CardDescription>Select a vehicle and enter your trip requirements.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form id="booking-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  
                  {/* Vehicle Selection */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <span className="bg-primary text-primary-foreground h-6 w-6 rounded-full flex items-center justify-center text-sm">1</span> 
                      Select Vehicle
                    </h3>
                    <div className="grid gap-2">
                      <Label htmlFor="vehicleId">Vehicle Type <span className="text-destructive">*</span></Label>
                      <Select 
                        value={watchedFields.vehicleId} 
                        onValueChange={(val) => {
                          setValue("vehicleId", val);
                          trigger("vehicleId");
                        }}
                      >
                        <SelectTrigger className={form.formState.errors.vehicleId ? "border-destructive" : ""}>
                          <SelectValue placeholder={vehiclesLoading ? "Loading vehicles..." : "Select a vehicle..."} />
                        </SelectTrigger>
                        <SelectContent>
                          {vehicles?.map(v => (
                            <SelectItem key={v.id} value={v.id.toString()}>
                              {v.name} ({v.capacity} Seats{v.ac ? ", AC" : ", Non-AC"}) - {formatCurrency(v.pricePerKm)}/km
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.vehicleId && (
                        <p className="text-sm text-destructive">{form.formState.errors.vehicleId.message}</p>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Trip Details */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <span className="bg-primary text-primary-foreground h-6 w-6 rounded-full flex items-center justify-center text-sm">2</span> 
                      Trip Schedule
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="grid gap-2">
                        <Label htmlFor="pickupLocation">Pickup Location <span className="text-destructive">*</span></Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input 
                            id="pickupLocation" 
                            placeholder="Enter pickup city/address" 
                            className={`pl-9 ${form.formState.errors.pickupLocation ? "border-destructive" : ""}`}
                            {...form.register("pickupLocation")} 
                          />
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
                        <Label htmlFor="estimatedKm">Estimated Total Kilometers (Round Trip) <span className="text-destructive">*</span></Label>
                        <div className="relative">
                          <span className="absolute right-4 top-2 text-muted-foreground">km</span>
                          <Input 
                            id="estimatedKm" 
                            type="number"
                            min="10"
                            className={form.formState.errors.estimatedKm ? "border-destructive" : ""}
                            {...form.register("estimatedKm")} 
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">Estimate your total travel distance. Final billing will be based on actual reading.</p>
                        {form.formState.errors.estimatedKm && (
                          <p className="text-sm text-destructive">{form.formState.errors.estimatedKm.message}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Personal Details */}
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
                            placeholder="John Doe" 
                            className={`pl-9 ${form.formState.errors.customerName ? "border-destructive" : ""}`}
                            {...form.register("customerName")} 
                          />
                        </div>
                        {form.formState.errors.customerName && (
                          <p className="text-sm text-destructive">{form.formState.errors.customerName.message}</p>
                        )}
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="customerPhone">Phone Number <span className="text-destructive">*</span></Label>
                        <Input 
                          id="customerPhone" 
                          placeholder="9876543210" 
                          className={form.formState.errors.customerPhone ? "border-destructive" : ""}
                          {...form.register("customerPhone")} 
                        />
                        {form.formState.errors.customerPhone && (
                          <p className="text-sm text-destructive">{form.formState.errors.customerPhone.message}</p>
                        )}
                      </div>
                      <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="customerEmail">Email Address (Optional)</Label>
                        <Input 
                          id="customerEmail" 
                          type="email"
                          placeholder="john@example.com" 
                          className={form.formState.errors.customerEmail ? "border-destructive" : ""}
                          {...form.register("customerEmail")} 
                        />
                        {form.formState.errors.customerEmail && (
                          <p className="text-sm text-destructive">{form.formState.errors.customerEmail.message}</p>
                        )}
                      </div>
                      <div className="grid gap-2 md:col-span-2">
                        <Label htmlFor="notes">Special Requirements / Notes (Optional)</Label>
                        <Textarea 
                          id="notes" 
                          placeholder="Any specific instructions for the driver..." 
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
                      <p className="text-sm">Select a vehicle and dates to see the estimated fare.</p>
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
                          <span className="text-muted-foreground">Base Charge ({fareEstimate.breakdown.days} days)</span>
                          <span className="font-medium">{formatCurrency(fareEstimate.baseAmount)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Distance ({fareEstimate.breakdown.km} km @ {formatCurrency(fareEstimate.breakdown.pricePerKm)}/km)</span>
                          <span className="font-medium">{formatCurrency(fareEstimate.distanceCharge)}</span>
                        </div>
                        {fareEstimate.peakSurcharge > 0 && (
                          <div className="flex justify-between text-orange-600">
                            <span>Peak Season Surcharge</span>
                            <span className="font-medium">+{formatCurrency(fareEstimate.peakSurcharge)}</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-border flex justify-between items-center">
                        <span className="font-bold text-lg text-secondary">Estimated Total</span>
                        <span className="font-bold text-2xl text-primary">{formatCurrency(fareEstimate.totalAmount)}</span>
                      </div>

                      <Alert className="bg-primary/5 border-primary/20 text-xs">
                        <Info className="h-4 w-4 text-primary" />
                        <AlertDescription className="text-muted-foreground ml-2">
                          Final bill will be calculated based on actual kilometers driven and days taken. Tolls & parking extra.
                        </AlertDescription>
                      </Alert>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="bg-muted/30 p-4 border-t border-border">
                  <Button 
                    type="submit" 
                    form="booking-form" 
                    className="w-full text-lg h-12 font-bold"
                    disabled={createBookingMutation.isPending || !fareEstimate}
                  >
                    {createBookingMutation.isPending ? (
                      <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
                    ) : (
                      "Confirm Booking"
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
