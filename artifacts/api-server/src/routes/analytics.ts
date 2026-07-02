import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, vehiclesTable, driversTable } from "@workspace/db";
import { GetRevenueAnalyticsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/summary", async (req, res) => {
  try {
    const bookings = await db.select().from(bookingsTable);
    const vehicles = await db.select().from(vehiclesTable);
    const drivers = await db.select().from(driversTable);

    const totalRevenue = bookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + Number(b.totalAmount), 0);

    const activeBookings = bookings.filter((b) =>
      ["pending", "confirmed", "in_progress"].includes(b.status)
    ).length;

    const availableVehicles = vehicles.filter((v) => v.status === "available").length;

    const recentBookings = bookings
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5);

    const statusMap: Record<string, number> = {};
    for (const b of bookings) {
      statusMap[b.status] = (statusMap[b.status] ?? 0) + 1;
    }
    const bookingsByStatus = Object.entries(statusMap).map(([status, count]) => ({ status, count }));

    const serializedRecent = recentBookings.map((b) => ({
      id: b.id,
      vehicleId: b.vehicleId,
      vehicleName: null,
      driverId: b.driverId ?? null,
      driverName: null,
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
    }));

    res.json({
      totalBookings: bookings.length,
      activeBookings,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalVehicles: vehicles.length,
      availableVehicles,
      totalDrivers: drivers.length,
      recentBookings: serializedRecent,
      bookingsByStatus,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get analytics summary");
    res.status(500).json({ error: "Failed to get analytics summary" });
  }
});

router.get("/revenue", async (req, res) => {
  try {
    const params = GetRevenueAnalyticsQueryParams.safeParse(req.query);
    const bookings = await db.select().from(bookingsTable);

    const revenueByMonth: Record<string, { revenue: number; bookings: number }> = {};

    for (const b of bookings) {
      if (b.status === "cancelled") continue;
      const date = new Date(b.createdAt);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!revenueByMonth[key]) {
        revenueByMonth[key] = { revenue: 0, bookings: 0 };
      }
      revenueByMonth[key].revenue += Number(b.totalAmount);
      revenueByMonth[key].bookings += 1;
    }

    const result = Object.entries(revenueByMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([period, data]) => ({
        period,
        revenue: Math.round(data.revenue * 100) / 100,
        bookings: data.bookings,
      }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to get revenue analytics");
    res.status(500).json({ error: "Failed to get revenue analytics" });
  }
});

export default router;
