import { useEffect, useState } from "react";
import { useSearch, useLocation } from "wouter";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function PaymentSuccess() {
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(searchString);
  const sessionId = params.get("session_id");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setError("No payment session found.");
      return;
    }

    fetch(`/api/stripe/confirm-booking?session_id=${sessionId}`)
      .then(r => r.json())
      .then(data => {
        if (data.booking?.id) {
          setBookingId(data.booking.id);
          setStatus("success");
        } else {
          setStatus("error");
          setError(data.error || "Could not confirm booking.");
        }
      })
      .catch(() => {
        setStatus("error");
        setError("Network error. Please contact us at 9845365082.");
      });
  }, [sessionId]);

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />
      <div className="flex-grow flex items-center justify-center py-20 px-4">
        <div className="text-center max-w-md w-full">
          {status === "loading" && (
            <>
              <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto mb-6" />
              <h2 className="text-2xl font-serif font-bold text-secondary mb-2">Confirming your booking…</h2>
              <p className="text-muted-foreground">Please wait, we are verifying your payment.</p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="h-12 w-12 text-green-600" />
              </div>
              <h2 className="text-3xl font-serif font-bold text-secondary mb-3">Booking Confirmed!</h2>
              <p className="text-muted-foreground mb-2">
                Your payment was successful. Booking <strong>#{bookingId}</strong> is confirmed.
              </p>
              <p className="text-muted-foreground mb-8">
                Our team will call you shortly to confirm the trip details. For any questions, call{" "}
                <a href="tel:9845365082" className="text-primary font-medium">9845365082</a>.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/bookings">
                  <Button className="w-full sm:w-auto">View My Bookings</Button>
                </Link>
                <Link href="/">
                  <Button variant="outline" className="w-full sm:w-auto">Back to Home</Button>
                </Link>
              </div>
            </>
          )}

          {status === "error" && (
            <>
              <div className="h-20 w-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
                <XCircle className="h-12 w-12 text-red-500" />
              </div>
              <h2 className="text-3xl font-serif font-bold text-secondary mb-3">Something went wrong</h2>
              <p className="text-muted-foreground mb-8">{error}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/book">
                  <Button className="w-full sm:w-auto">Try Again</Button>
                </Link>
                <a href="tel:9845365082">
                  <Button variant="outline" className="w-full sm:w-auto">Call Us</Button>
                </a>
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
