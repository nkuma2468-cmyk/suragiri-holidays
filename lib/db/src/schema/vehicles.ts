import { pgTable, serial, text, integer, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vehiclesTable = pgTable("vehicles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("tempo_traveller"),
  capacity: integer("capacity").notNull(),
  ac: boolean("ac").notNull().default(true),
  pricePerKm: numeric("price_per_km", { precision: 10, scale: 2 }).notNull(),
  basePrice: numeric("base_price", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("available"),
  photos: text("photos").array().notNull().default([]),
  description: text("description"),
  features: text("features").array().notNull().default([]),
  registrationNumber: text("registration_number"),
  year: integer("year"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertVehicleSchema = createInsertSchema(vehiclesTable).omit({ id: true, createdAt: true });
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehiclesTable.$inferSelect;
