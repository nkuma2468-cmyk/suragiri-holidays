import { Router } from "express";
import { db } from "@workspace/db";
import { vehiclesTable, bookingsTable } from "@workspace/db";
import { CheckAvailabilityBody } from "@workspace/api-zod";

const router = Router();

function datesOverlap(
  start1: string, end1: string,
  start2: string, end2: string
): boolean {
  return start1 < end2 && end1 > start2;
}

router.post("/", async (req, res) => {
  try {
    const body = CheckAvailabilityBody.parse(req.body);
    let vehicles = await db.select().from(vehiclesTable);

    if (body.type) {
      vehicles = vehicles.filter((v) => v.type === body.type);
    }
    if (body.capacity) {
      vehicles = vehicles.filter((v) => v.capacity >= body.capacity!);
    }

    const activeBookings = await db.select().from(bookingsTable);

    const results = vehicles.map((v) => {
      if (v.status === "maintenance") {
        return { vehicleId: v.id, available: false };
      }
      const hasConflict = activeBookings.some(
        (b) =>
          b.vehicleId === v.id &&
          !["cancelled", "completed"].includes(b.status) &&
          datesOverlap(body.pickupDate, body.returnDate, b.pickupDate, b.returnDate)
      );
      return { vehicleId: v.id, available: !hasConflict };
    });

    res.json(results);
  } catch (err) {
    req.log.error({ err }, "Failed to check availability");
    res.status(400).json({ error: "Failed to check availability" });
  }
});

export default router;
