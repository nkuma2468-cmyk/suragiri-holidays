import { useSearch } from "wouter";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, MessageCircle, Calendar, MapPin, Car, IndianRupee } from "lucide-react";
import { Link } from "wouter";

export default function BookingConfirmed() {
  const search = useSearch();
  const params = new URLSearchParams(search);

  const name = params.get("name") || "";
  const phone = params.get("phone") || "";
  const vehicle = params.get("vehicle") || "Tempo Traveller";
  const pickup = params.get("pickup") || "";
  const drop = params.get("drop") || "";
  const pickupDate = params.get("pickupDate") || "";
  const returnDate = params.get("returnDate") || "";
  const total = params.get("total") || "";
  const bookingId = params.get("bookingId") || "";

  const waMessage = encodeURIComponent(
    `✅ Booking Confirmed – Suragiri Holiday\n\n` +
    `Dear ${name},\n` +
    `Your booking has been confirmed!\n\n` +
    `🚐 Vehicle: ${vehicle}\n` +
    `📍 Pickup: ${pickup}\n` +
    `📍 Drop: ${drop}\n` +
    `📅 Travel: ${pickupDate}${returnDate && returnDate !== pickupDate ? ` – ${returnDate}` : ""}\n` +
    `💰 Estimated Fare: ₹${Number(total).toLocaleString("en-IN")}\n\n` +
    `We will contact you to finalise the trip details.\n\n` +
    `📞 9845365082 | 8105160620\n` +
    `Thank you for choosing Suragiri Holiday! 🙏`
  );

  const cleanPhone = phone.replace(/\D/g, "");
  const waLink = `https://wa.me/91${cleanPhone}?text=${waMessage}`;

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />

      <div className="flex-grow container mx-auto px-4 py-16 flex items-start justify-center">
        <div className="w-full max-w-lg space-y-6">

          {/* Success header */}
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
            </div>
            <h1 className="text-3xl font-serif font-bold text-secondary">Booking Confirmed!</h1>
            <p className="text-muted-foreground">
              Thank you, {name}. We'll reach out to finalise your trip.
            </p>
            {bookingId && (
              <p className="text-sm text-muted-foreground">Booking ID: #{bookingId}</p>
            )}
          </div>

          {/* Booking details */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-secondary">Trip Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Car className="h-4 w-4 text-primary shrink-0" />
                <span>{vehicle}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>{pickup} → {drop}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-primary shrink-0" />
                <span>{pickupDate}{returnDate && returnDate !== pickupDate ? ` – ${returnDate}` : ""}</span>
              </div>
              {total && (
                <div className="flex items-center gap-3 font-semibold text-base border-t pt-3 mt-3">
                  <IndianRupee className="h-4 w-4 text-primary shrink-0" />
                  <span>Estimated Fare: ₹{Number(total).toLocaleString("en-IN")}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* WhatsApp button */}
          {phone && (
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="block">
              <Button className="w-full h-12 text-base font-semibold bg-green-600 hover:bg-green-700 gap-2">
                <MessageCircle className="h-5 w-5" />
                Send WhatsApp Confirmation to Customer
              </Button>
            </a>
          )}
          <p className="text-xs text-center text-muted-foreground -mt-2">
            Opens WhatsApp with a pre-filled message to {phone}
          </p>

          <div className="flex gap-3">
            <Link href="/bookings" className="flex-1">
              <Button variant="outline" className="w-full">View My Bookings</Button>
            </Link>
            <Link href="/book" className="flex-1">
              <Button variant="outline" className="w-full">Book Another</Button>
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
