import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, vehiclesTable, driversTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListBookingsQueryParams,
  CreateBookingBody,
  UpdateBookingBody,
  GetBookingParams,
  UpdateBookingParams,
} from "@workspace/api-zod";

const router = Router();

async function serializeBooking(b: typeof bookingsTable.$inferSelect) {
  let vehicleName: string | null = null;
  let driverName: string | null = null;

  if (b.vehicleId) {
    const [v] = await db.select().from(vehiclesTable).where(eq(vehiclesTable.id, b.vehicleId));
    vehicleName = v?.name ?? null;
  }
  if (b.driverId) {
    const [d] = await db.select().from(driversTable).where(eq(driversTable.id, b.driverId));
    driverName = d?.name ?? null;
  }

  return {
    id: b.id,
    vehicleId: b.vehicleId,
    vehicleName,
    driverId: b.driverId ?? null,
    driverName,
    customerId: b.customerId,
    customerName: b.customerName,
    customerPhone: b.customerPhone,
    customerEmail: b.customerEmail ?? null,
    pickupLocation: b.pickupLocation,
    dropLocation: b.dropLocation,
    pickupDate: b.pickupDate,
    returnDate: b.returnDate,
    estimatedKm: Number(b.estimatedKm),
    totalAmount: Number(b.totalAmount),
    status: b.status,
    notes: b.notes ?? null,
    createdAt: b.createdAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  try {
    const params = ListBookingsQueryParams.safeParse(req.query);
    let bookings = await db.select().from(bookingsTable);

    if (params.success && params.data.status) {
      bookings = bookings.filter((b) => b.status === params.data.status);
    }
    if (params.success && params.data.customerId) {
      bookings = bookings.filter((b) => b.customerId === params.data.customerId);
    }
    if (params.success && params.data.vehicleId) {
      const vid = Number(params.data.vehicleId);
      bookings = bookings.filter((b) => b.vehicleId === vid);
    }

    const serialized = await Promise.all(bookings.map(serializeBooking));
    res.json(serialized);
  } catch (err) {
    req.log.error({ err }, "Failed to list bookings");
    res.status(500).json({ error: "Failed to list bookings" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateBookingBody.parse(req.body);
    const [booking] = await db
      .insert(bookingsTable)
      .values({
        vehicleId: body.vehicleId,
        customerId: body.customerId,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        customerEmail: body.customerEmail,
        pickupLocation: body.pickupLocation,
        dropLocation: body.dropLocation,
        pickupDate: body.pickupDate,
        returnDate: body.returnDate,
        estimatedKm: String(body.estimatedKm),
        totalAmount: String(body.totalAmount),
        status: "pending",
        notes: body.notes,
      })
      .returning();
    const serialized = await serializeBooking(booking);
    res.status(201).json(serialized);
  } catch (err) {
    req.log.error({ err }, "Failed to create booking");
    res.status(400).json({ error: "Failed to create booking" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = GetBookingParams.parse({ id: Number(req.params.id) });
    const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id));
    if (!booking) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(await serializeBooking(booking));
  } catch (err) {
    req.log.error({ err }, "Failed to get booking");
    res.status(500).json({ error: "Failed to get booking" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = UpdateBookingParams.parse({ id: Number(req.params.id) });
    const body = UpdateBookingBody.parse(req.body);
    const updateData: Record<string, unknown> = {};
    if (body.status !== undefined) updateData.status = body.status;
    if (body.driverId !== undefined) updateData.driverId = body.driverId;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.totalAmount !== undefined) updateData.totalAmount = String(body.totalAmount);

    const [booking] = await db
      .update(bookingsTable)
      .set(updateData)
      .where(eq(bookingsTable.id, id))
      .returning();
    if (!booking) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(await serializeBooking(booking));
  } catch (err) {
    req.log.error({ err }, "Failed to update booking");
    res.status(400).json({ error: "Failed to update booking" });
  }
});

export default router;
