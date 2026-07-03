import { Router } from "express";
import { getUncachableStripeClient } from "../stripeClient";
import { db } from "@workspace/db";
import { bookingsTable } from "@workspace/db";

const router = Router();

const BASE_URL = `https://${process.env.REPLIT_DOMAINS?.split(",")[0] ?? "localhost"}`;

router.post("/create-checkout", async (req, res) => {
  try {
    const {
      vehicleId, customerId, customerName, customerPhone,
      customerEmail, pickupLocation, dropLocation,
      pickupDate, returnDate, estimatedKm, totalAmount, notes,
      vehicleName,
    } = req.body;

    if (!vehicleId || !totalAmount || !customerName || !customerPhone) {
      res.status(400).json({ error: "Missing required booking fields" });
      return;
    }

    const bookingMeta = JSON.stringify({
      vehicleId, customerId, customerName, customerPhone,
      customerEmail: customerEmail || "",
      pickupLocation, dropLocation, pickupDate, returnDate,
      estimatedKm: Number(estimatedKm), notes: notes || "",
    });

    const stripe = await getUncachableStripeClient();

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            unit_amount: Math.round(Number(totalAmount) * 100),
            product_data: {
              name: `Vehicle Rental — ${vehicleName || "Tempo Traveller"}`,
              description: `${pickupLocation} → ${dropLocation} | ${pickupDate} to ${returnDate} | ~${estimatedKm} km round trip`,
            },
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${BASE_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/book`,
      customer_email: customerEmail || undefined,
      metadata: { bookingData: bookingMeta },
    });

    res.json({ url: session.url });
  } catch (err: any) {
    req.log.error({ err }, "Failed to create Stripe checkout session");
    res.status(500).json({ error: err.message || "Failed to create checkout" });
  }
});

router.get("/confirm-booking", async (req, res) => {
  try {
    const { session_id } = req.query;
    if (!session_id || typeof session_id !== "string") {
      res.status(400).json({ error: "session_id required" });
      return;
    }

    const stripe = await getUncachableStripeClient();
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status !== "paid") {
      res.status(402).json({ error: "Payment not completed" });
      return;
    }

    const existingBookings = await db
      .select()
      .from(bookingsTable);

    const alreadyCreated = existingBookings.find(
      (b) => b.notes?.includes(session_id)
    );

    if (alreadyCreated) {
      res.json({ booking: { id: alreadyCreated.id, status: alreadyCreated.status } });
      return;
    }

    const meta = session.metadata?.bookingData;
    if (!meta) {
      res.status(400).json({ error: "Booking data missing from session" });
      return;
    }

    const data = JSON.parse(meta);

    const [booking] = await db
      .insert(bookingsTable)
      .values({
        vehicleId: Number(data.vehicleId),
        customerId: data.customerId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || null,
        pickupLocation: data.pickupLocation,
        dropLocation: data.dropLocation,
        pickupDate: data.pickupDate,
        returnDate: data.returnDate,
        estimatedKm: String(data.estimatedKm),
        totalAmount: String(session.amount_total ? session.amount_total / 100 : data.totalAmount),
        status: "confirmed",
        notes: `Paid via Stripe | Session: ${session_id}${data.notes ? " | " + data.notes : ""}`,
      })
      .returning();

    res.json({ booking: { id: booking.id, status: booking.status } });
  } catch (err: any) {
    req.log.error({ err }, "Failed to confirm booking after payment");
    res.status(500).json({ error: err.message || "Failed to confirm booking" });
  }
});

export default router;
