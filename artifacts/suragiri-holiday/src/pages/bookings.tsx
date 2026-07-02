import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { 
  useListBookings, 
  getListBookingsQueryKey,
  useUpdateBooking
} from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/constants";
import { format } from "date-fns";
import { Calendar, MapPin, Car, IndianRupee, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

// MOCK: In a real app this would come from auth context
const MOCK_CUSTOMER_ID = "cust_123";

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
  // Pass no params to get all bookings for mock since we might not have seeded ones with this exact customerId
  const { data: bookings, isLoading } = useListBookings({}, {
    query: { queryKey: getListBookingsQueryKey({}) }
  });
  
  const { toast } = useToast();
  const updateBookingMutation = useUpdateBooking();

  const handleCancel = (id: number) => {
    updateBookingMutation.mutate({
      id,
      data: { status: 'cancelled' }
    }, {
      onSuccess: () => {
        toast({ title: "Booking Cancelled", description: "Your booking has been cancelled successfully." });
      }
    });
  };

  // Filter to show mock customer's bookings, or if none, just show some for demo purposes
  const myBookings = bookings?.filter(b => b.customerId === MOCK_CUSTOMER_ID) || [];
  // For demo, if empty, let's just show the first 3 from the DB so the page isn't empty
  const displayBookings = myBookings.length > 0 ? myBookings : (bookings?.slice(0, 3) || []);

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />
      
      <div className="bg-secondary py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-white mb-2">My Bookings</h1>
          <p className="text-white/80">Manage and view your trip history.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 flex-grow">
        {isLoading ? (
          <div className="space-y-6">
            {[1, 2].map(i => (
              <div key={i} className="bg-card rounded-xl p-6 border border-border">
                <Skeleton className="h-6 w-1/4 mb-4" />
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : displayBookings.length > 0 ? (
          <div className="space-y-6">
            {displayBookings.map(booking => (
              <div key={booking.id} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-border bg-muted/20">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Booking #{booking.id}</span>
                      <StatusBadge status={booking.status} />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-secondary">{booking.vehicleName || "Vehicle"}</h3>
                  </div>
                  <div className="mt-4 md:mt-0 text-left md:text-right">
                    <p className="text-sm text-muted-foreground">Estimated Fare</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(booking.totalAmount)}</p>
                  </div>
                </div>
                
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Pickup</p>
                    <p className="font-medium text-secondary">{booking.pickupLocation}</p>
                    <p className="text-sm">{format(new Date(booking.pickupDate), "MMM dd, yyyy")}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Drop</p>
                    <p className="font-medium text-secondary">{booking.dropLocation}</p>
                    <p className="text-sm">{format(new Date(booking.returnDate), "MMM dd, yyyy")}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground flex items-center gap-1"><Car className="h-3 w-3" /> Distance</p>
                    <p className="font-medium text-secondary">{booking.estimatedKm} km estimated</p>
                  </div>
                  <div className="flex flex-col justify-end gap-2">
                    {booking.status === 'pending' && (
                      <Button 
                        variant="outline" 
                        className="text-destructive border-destructive hover:bg-destructive hover:text-white"
                        onClick={() => handleCancel(booking.id)}
                        disabled={updateBookingMutation.isPending}
                      >
                        Cancel Booking
                      </Button>
                    )}
                    <Button variant="secondary" className="w-full">
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card border border-border rounded-xl">
            <Calendar className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-secondary mb-2">No bookings found</h3>
            <p className="text-muted-foreground mb-6">You haven't made any bookings yet.</p>
            <Link href="/fleet">
              <Button>Browse Vehicles</Button>
            </Link>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
