import { useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { 
  useListBookings, 
  getListBookingsQueryKey,
  useUpdateBooking
} from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/constants";
import { format } from "date-fns";
import { Calendar, MapPin, Car, Phone, Search, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

const StatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case 'pending':
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200"><Clock className="mr-1 h-3 w-3" /> Pending</Badge>;
    case 'confirmed':
      return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200"><CheckCircle2 className="mr-1 h-3 w-3" /> Confirmed</Badge>;
    case 'in_progress':
      return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200"><Car className="mr-1 h-3 w-3" /> In Progress</Badge>;
    case 'completed':
      return <Badge variant="outline" className="bg-gray-100 text-gray-800 border-gray-200"><CheckCircle2 className="mr-1 h-3 w-3" /> Completed</Badge>;
    case 'cancelled':
      return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-200"><XCircle className="mr-1 h-3 w-3" /> Cancelled</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};

export default function Bookings() {
  const [phoneInput, setPhoneInput] = useState("");
  const [searchedPhone, setSearchedPhone] = useState("");
  const { toast } = useToast();
  const updateBookingMutation = useUpdateBooking();

  const customerId = searchedPhone ? "phone_" + searchedPhone.replace(/\D/g, "") : undefined;

  const { data: bookings, isLoading } = useListBookings(
    customerId ? { customerId } : {},
    { query: { queryKey: getListBookingsQueryKey(customerId ? { customerId } : {}), enabled: !!customerId } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneInput.replace(/\D/g, "").length < 10) {
      toast({ title: "Invalid number", description: "Please enter a valid 10-digit mobile number.", variant: "destructive" });
      return;
    }
    setSearchedPhone(phoneInput);
  };

  const handleCancel = (id: number) => {
    updateBookingMutation.mutate({ id, data: { status: "cancelled" } }, {
      onSuccess: () => toast({ title: "Booking Cancelled", description: "Your booking has been cancelled." }),
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />

      <div className="bg-secondary py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-white mb-2">My Bookings</h1>
          <p className="text-white/80">Enter your mobile number to view your bookings.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 flex-grow">

        {/* Phone lookup form */}
        <form onSubmit={handleSearch} className="bg-card border border-border rounded-xl p-6 mb-8 flex flex-col sm:flex-row gap-4 items-end shadow-sm max-w-xl">
          <div className="flex-1 space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2 font-medium">
              <Phone className="h-4 w-4 text-primary" /> Mobile Number
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter your registered mobile number"
              value={phoneInput}
              onChange={e => setPhoneInput(e.target.value)}
              className="text-base"
            />
          </div>
          <Button type="submit" className="shrink-0 gap-2">
            <Search className="h-4 w-4" /> Find Bookings
          </Button>
        </form>

        {/* Results */}
        {!searchedPhone ? (
          <div className="text-center py-16 bg-card border border-border rounded-xl">
            <Phone className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-secondary mb-2">Enter your mobile number</h3>
            <p className="text-muted-foreground">Use the same number you gave when booking.</p>
          </div>
        ) : isLoading ? (
          <div className="space-y-6">
            {[1, 2].map(i => (
              <div key={i} className="bg-card rounded-xl p-6 border border-border">
                <Skeleton className="h-6 w-1/4 mb-4" />
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : bookings && bookings.length > 0 ? (
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">{bookings.length} booking{bookings.length !== 1 ? "s" : ""} found for {searchedPhone}</p>
            {bookings.map(booking => (
              <div key={booking.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-border bg-muted/20">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Booking #{booking.id}</span>
                      <StatusBadge status={booking.status} />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-secondary">{booking.vehicleName || "Tempo Traveller"}</h3>
                  </div>
                  <div className="mt-4 md:mt-0 text-left md:text-right">
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(booking.totalAmount)}</p>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Pickup</p>
                    <p className="font-medium text-secondary">{booking.pickupLocation}</p>
                    <p className="text-sm text-muted-foreground">{format(new Date(booking.pickupDate), "MMM dd, yyyy")}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Drop</p>
                    <p className="font-medium text-secondary">{booking.dropLocation}</p>
                    <p className="text-sm text-muted-foreground">{format(new Date(booking.returnDate), "MMM dd, yyyy")}</p>
                  </div>
                  <div className="flex flex-col justify-end gap-2">
                    {booking.status === "pending" && (
                      <Button
                        variant="outline"
                        className="text-destructive border-destructive hover:bg-destructive hover:text-white"
                        onClick={() => handleCancel(booking.id)}
                        disabled={updateBookingMutation.isPending}
                      >
                        Cancel Booking
                      </Button>
                    )}
                    {booking.driverName && (
                      <p className="text-sm text-muted-foreground">Driver: <span className="font-medium text-secondary">{booking.driverName}</span></p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card border border-border rounded-xl">
            <Calendar className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-secondary mb-2">No bookings found</h3>
            <p className="text-muted-foreground mb-6">No bookings found for {searchedPhone}. Try a different number.</p>
            <Link href="/book">
              <Button>Book a Vehicle</Button>
            </Link>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
