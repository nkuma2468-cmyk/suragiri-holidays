import { useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import {
  useGetAnalyticsSummary,
  getGetAnalyticsSummaryQueryKey,
  useGetRevenueAnalytics,
  getGetRevenueAnalyticsQueryKey,
  useListBookings,
  getListBookingsQueryKey,
  useListVehicles,
  getListVehiclesQueryKey,
  useListDrivers,
  getListDriversQueryKey,
  useUpdateBooking,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/constants";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { IndianRupee, Calendar, Car, Users, MapPin, Phone, CheckCircle2, XCircle, PlayCircle, Clock, Flag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

type BookingStatus = "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  in_progress: "bg-purple-100 text-purple-800 border-purple-200",
  completed: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

function StatusBadge({ status }: { status: string }) {
  const s = status as BookingStatus;
  return (
    <Badge variant="outline" className={`capitalize text-xs ${STATUS_STYLES[s] ?? ""}`}>
      {STATUS_LABELS[s] ?? status.replace("_", " ")}
    </Badge>
  );
}

const STATUS_ACTIONS: Record<BookingStatus, { label: string; next: BookingStatus; icon: React.ElementType; className: string }[]> = {
  pending: [
    { label: "Confirm", next: "confirmed", icon: CheckCircle2, className: "text-blue-700 border-blue-200 hover:bg-blue-50" },
    { label: "Cancel", next: "cancelled", icon: XCircle, className: "text-red-700 border-red-200 hover:bg-red-50" },
  ],
  confirmed: [
    { label: "Start Trip", next: "in_progress", icon: PlayCircle, className: "text-purple-700 border-purple-200 hover:bg-purple-50" },
    { label: "Cancel", next: "cancelled", icon: XCircle, className: "text-red-700 border-red-200 hover:bg-red-50" },
  ],
  in_progress: [
    { label: "Complete", next: "completed", icon: Flag, className: "text-green-700 border-green-200 hover:bg-green-50" },
  ],
  completed: [],
  cancelled: [],
};

function BookingRow({ booking, drivers }: { booking: any; drivers: any[] | undefined }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const updateMutation = useUpdateBooking();
  const [updating, setUpdating] = useState<string | null>(null);

  const handleStatus = (next: BookingStatus) => {
    setUpdating(next);
    updateMutation.mutate(
      { id: booking.id, data: { status: next } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey({}) });
          queryClient.invalidateQueries({ queryKey: getGetAnalyticsSummaryQueryKey() });
          toast({ title: `Booking #${booking.id} → ${STATUS_LABELS[next]}` });
        },
        onError: () => toast({ title: "Update failed", variant: "destructive" }),
        onSettled: () => setUpdating(null),
      }
    );
  };

  const handleDriver = (driverId: string) => {
    setUpdating("driver");
    updateMutation.mutate(
      { id: booking.id, data: { driverId: parseInt(driverId) } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBookingsQueryKey({}) });
          toast({ title: `Driver assigned to booking #${booking.id}` });
        },
        onError: () => toast({ title: "Failed to assign driver", variant: "destructive" }),
        onSettled: () => setUpdating(null),
      }
    );
  };

  const actions = STATUS_ACTIONS[booking.status as BookingStatus] ?? [];
  const isDone = booking.status === "completed" || booking.status === "cancelled";

  return (
    <TableRow className="align-top">
      <TableCell className="font-mono text-sm font-bold text-muted-foreground pt-4">#{booking.id}</TableCell>

      <TableCell className="pt-4">
        <div className="font-semibold text-secondary">{booking.customerName}</div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
          <Phone className="h-3 w-3" />
          <a href={`tel:${booking.customerPhone}`} className="hover:text-primary">{booking.customerPhone}</a>
        </div>
      </TableCell>

      <TableCell className="pt-4">
        <div className="text-sm font-medium">{booking.vehicleName || "—"}</div>
        <div className="flex items-start gap-1 text-xs text-muted-foreground mt-1">
          <MapPin className="h-3 w-3 mt-0.5 shrink-0" />
          <span>{booking.pickupLocation} → {booking.dropLocation}</span>
        </div>
      </TableCell>

      <TableCell className="pt-4 text-sm whitespace-nowrap">
        <div>{format(new Date(booking.pickupDate), "dd MMM yy")}</div>
        <div className="text-muted-foreground text-xs">to {format(new Date(booking.returnDate), "dd MMM yy")}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{booking.estimatedKm} km</div>
      </TableCell>

      <TableCell className="pt-4 font-semibold text-primary whitespace-nowrap">
        {formatCurrency(booking.totalAmount)}
      </TableCell>

      <TableCell className="pt-4">
        <StatusBadge status={booking.status} />
      </TableCell>

      <TableCell className="pt-3 space-y-2 min-w-[180px]">
        {!isDone && (
          <>
            {/* Assign Driver */}
            <Select
              value={booking.driverId ? String(booking.driverId) : ""}
              onValueChange={handleDriver}
              disabled={updating === "driver"}
            >
              <SelectTrigger className="h-8 text-xs w-full">
                <SelectValue placeholder={booking.driverName ?? "Assign driver…"} />
              </SelectTrigger>
              <SelectContent>
                {drivers?.map(d => (
                  <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Status action buttons */}
            <div className="flex flex-wrap gap-1.5">
              {actions.map(action => (
                <Button
                  key={action.next}
                  variant="outline"
                  size="sm"
                  className={`h-7 text-xs gap-1 ${action.className}`}
                  onClick={() => handleStatus(action.next)}
                  disabled={updating !== null}
                >
                  <action.icon className="h-3 w-3" />
                  {updating === action.next ? "…" : action.label}
                </Button>
              ))}
            </div>
          </>
        )}

        {isDone && (
          <span className="text-xs text-muted-foreground italic">No further actions</span>
        )}
      </TableCell>
    </TableRow>
  );
}

export default function Admin() {
  const [activeTab, setActiveTab] = useState("overview");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: analytics, isLoading: analyticsLoading } = useGetAnalyticsSummary({
    query: { queryKey: getGetAnalyticsSummaryQueryKey() },
  });

  const { data: revenueData, isLoading: revenueLoading } = useGetRevenueAnalytics({}, {
    query: { queryKey: getGetRevenueAnalyticsQueryKey({}) },
  });

  const { data: bookings, isLoading: bookingsLoading } = useListBookings({}, {
    query: { queryKey: getListBookingsQueryKey({}), enabled: activeTab === "bookings" || activeTab === "overview" },
  });

  const { data: vehicles, isLoading: vehiclesLoading } = useListVehicles({}, {
    query: { queryKey: getListVehiclesQueryKey({}), enabled: activeTab === "fleet" },
  });

  const { data: drivers, isLoading: driversLoading } = useListDrivers({
    query: { queryKey: getListDriversQueryKey(), enabled: activeTab === "bookings" || activeTab === "drivers" },
  });

  const filteredBookings = bookings?.filter(b =>
    statusFilter === "all" ? true : b.status === statusFilter
  );

  const countByStatus = (s: string) => bookings?.filter(b => b.status === s).length ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />

      <div className="bg-secondary text-white py-8 border-b border-border/10">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-1">Admin Dashboard</h1>
            <p className="text-white/70 text-sm">Manage your fleet, drivers, and bookings</p>
          </div>
          <Badge className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/30">System Online</Badge>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 flex-grow">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-card border border-border p-1 w-full justify-start h-auto overflow-x-auto flex-nowrap shrink-0">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Overview</TabsTrigger>
            <TabsTrigger value="bookings" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              All Bookings
              {countByStatus("pending") > 0 && (
                <span className="ml-2 bg-yellow-500 text-white text-xs rounded-full px-1.5 py-0.5">{countByStatus("pending")}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="fleet" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Fleet</TabsTrigger>
            <TabsTrigger value="drivers" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Drivers</TabsTrigger>
          </TabsList>

          {/* OVERVIEW TAB */}
          <TabsContent value="overview" className="space-y-8 animate-in fade-in-50 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
                  <IndianRupee className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? <Skeleton className="h-8 w-24" /> : (
                    <div className="text-2xl font-bold">{formatCurrency(analytics?.totalRevenue || 0)}</div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">From confirmed bookings</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Bookings</CardTitle>
                  <Calendar className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? <Skeleton className="h-8 w-16" /> : (
                    <div className="text-2xl font-bold">{analytics?.activeBookings || 0}</div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {countByStatus("pending")} pending · {countByStatus("confirmed")} confirmed
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Fleet</CardTitle>
                  <Car className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? <Skeleton className="h-8 w-16" /> : (
                    <div className="text-2xl font-bold">{analytics?.availableVehicles || 0} <span className="text-sm text-muted-foreground font-normal">/ {analytics?.totalVehicles || 0}</span></div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">Vehicles available</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Drivers</CardTitle>
                  <Users className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? <Skeleton className="h-8 w-16" /> : (
                    <div className="text-2xl font-bold">{analytics?.totalDrivers || 0}</div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">Total registered</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Revenue Analytics</CardTitle>
                  <CardDescription>Monthly revenue overview</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    {revenueLoading ? (
                      <Skeleton className="w-full h-full rounded-lg" />
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueData || []}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                          <XAxis dataKey="period" axisLine={false} tickLine={false} />
                          <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                          <Tooltip formatter={(v: number) => [formatCurrency(v), "Revenue"]} cursor={{ fill: "rgba(0,0,0,0.05)" }} />
                          <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Bookings</CardTitle>
                  <CardDescription>Latest customer requests</CardDescription>
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? (
                    <div className="space-y-4">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
                  ) : (
                    <div className="space-y-4">
                      {analytics?.recentBookings.slice(0, 5).map(booking => (
                        <div key={booking.id} className="flex justify-between items-center border-b border-border pb-4 last:border-0 last:pb-0">
                          <div>
                            <p className="font-medium text-sm">{booking.customerName}</p>
                            <p className="text-xs text-muted-foreground">{booking.vehicleName}</p>
                          </div>
                          <StatusBadge status={booking.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* BOOKINGS TAB */}
          <TabsContent value="bookings" className="animate-in fade-in-50 duration-500 space-y-4">

            {/* Status filter strip */}
            <div className="flex flex-wrap gap-2">
              {[
                { value: "all", label: "All", count: bookings?.length ?? 0 },
                { value: "pending", label: "Pending", count: countByStatus("pending") },
                { value: "confirmed", label: "Confirmed", count: countByStatus("confirmed") },
                { value: "in_progress", label: "In Progress", count: countByStatus("in_progress") },
                { value: "completed", label: "Completed", count: countByStatus("completed") },
                { value: "cancelled", label: "Cancelled", count: countByStatus("cancelled") },
              ].map(f => (
                <button
                  key={f.value}
                  onClick={() => setStatusFilter(f.value)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    statusFilter === f.value
                      ? "bg-primary text-white border-primary"
                      : "bg-card text-muted-foreground border-border hover:border-primary hover:text-primary"
                  }`}
                >
                  {f.label}
                  <span className="ml-1.5 text-xs opacity-70">({f.count})</span>
                </button>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>
                  {statusFilter === "all" ? "All Bookings" : STATUS_LABELS[statusFilter as BookingStatus]}
                </CardTitle>
                <CardDescription>
                  {filteredBookings?.length ?? 0} booking{filteredBookings?.length !== 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Vehicle / Route</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="min-w-[200px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookingsLoading ? (
                      [1, 2, 3].map(i => (
                        <TableRow key={i}>
                          <TableCell colSpan={7} className="py-4"><Skeleton className="h-10 w-full" /></TableCell>
                        </TableRow>
                      ))
                    ) : filteredBookings?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-16 text-muted-foreground">
                          No {statusFilter !== "all" ? statusFilter.replace("_", " ") : ""} bookings found.
                        </TableCell>
                      </TableRow>
                    ) : filteredBookings?.map(booking => (
                      <BookingRow key={booking.id} booking={booking} drivers={drivers} />
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* FLEET TAB */}
          <TabsContent value="fleet" className="animate-in fade-in-50 duration-500">
            <Card>
              <CardHeader>
                <CardTitle>Fleet Management</CardTitle>
                <CardDescription>All registered vehicles</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Capacity</TableHead>
                      <TableHead>Base/Day</TableHead>
                      <TableHead>Rate/km</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vehiclesLoading ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-10"><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                    ) : vehicles?.map(vehicle => (
                      <TableRow key={vehicle.id}>
                        <TableCell className="font-medium">{vehicle.name}</TableCell>
                        <TableCell>{vehicle.capacity} Seats · {vehicle.ac ? "AC" : "Non-AC"}</TableCell>
                        <TableCell>{formatCurrency(vehicle.basePrice)}</TableCell>
                        <TableCell>{formatCurrency(vehicle.pricePerKm)}/km</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={vehicle.status === "available" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                            {vehicle.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* DRIVERS TAB */}
          <TabsContent value="drivers" className="animate-in fade-in-50 duration-500">
            <Card>
              <CardHeader>
                <CardTitle>Driver Directory</CardTitle>
                <CardDescription>All registered drivers</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>License</TableHead>
                      <TableHead>Experience</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {driversLoading ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-10"><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                    ) : drivers?.map(driver => (
                      <TableRow key={driver.id}>
                        <TableCell className="font-medium">{driver.name}</TableCell>
                        <TableCell>
                          <a href={`tel:${driver.phone}`} className="hover:text-primary">{driver.phone}</a>
                        </TableCell>
                        <TableCell>{driver.licenseNumber}</TableCell>
                        <TableCell>{driver.experience} yrs</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{driver.status.replace("_", " ")}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
