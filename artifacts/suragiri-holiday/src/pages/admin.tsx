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
  getListDriversQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/constants";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { IndianRupee, Calendar, Car, Users, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default function Admin() {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: analytics, isLoading: analyticsLoading } = useGetAnalyticsSummary({
    query: { queryKey: getGetAnalyticsSummaryQueryKey() }
  });

  const { data: revenueData, isLoading: revenueLoading } = useGetRevenueAnalytics({}, {
    query: { queryKey: getGetRevenueAnalyticsQueryKey({}) }
  });

  const { data: bookings, isLoading: bookingsLoading } = useListBookings({}, {
    query: { queryKey: getListBookingsQueryKey({}), enabled: activeTab === 'bookings' }
  });

  const { data: vehicles, isLoading: vehiclesLoading } = useListVehicles({}, {
    query: { queryKey: getListVehiclesQueryKey({}), enabled: activeTab === 'fleet' }
  });

  const { data: drivers, isLoading: driversLoading } = useListDrivers({
    query: { queryKey: getListDriversQueryKey(), enabled: activeTab === 'drivers' }
  });

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />
      
      <div className="bg-secondary text-white py-8 border-b border-border/10">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-1">Admin Dashboard</h1>
            <p className="text-white/70 text-sm">Manage your fleet, drivers, and bookings</p>
          </div>
          <Badge className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/30">
            System Online
          </Badge>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 flex-grow">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-card border border-border p-1 w-full justify-start h-auto overflow-x-auto flex-nowrap shrink-0">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Overview</TabsTrigger>
            <TabsTrigger value="fleet" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Fleet Management</TabsTrigger>
            <TabsTrigger value="drivers" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Drivers</TabsTrigger>
            <TabsTrigger value="bookings" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">All Bookings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8 animate-in fade-in-50 duration-500">
            {/* KPI Cards */}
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
                  <p className="text-xs text-muted-foreground mt-1">+12% from last month</p>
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
                  <p className="text-xs text-muted-foreground mt-1">Out of {analytics?.totalBookings || 0} total</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Fleet Status</CardTitle>
                  <Car className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  {analyticsLoading ? <Skeleton className="h-8 w-16" /> : (
                    <div className="text-2xl font-bold">{analytics?.availableVehicles || 0} <span className="text-sm text-muted-foreground font-normal">/ {analytics?.totalVehicles || 0}</span></div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">Vehicles currently available</p>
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
                  <p className="text-xs text-muted-foreground mt-1">Total registered drivers</p>
                </CardContent>
              </Card>
            </div>

            {/* Charts & Lists */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Revenue Analytics</CardTitle>
                  <CardDescription>Monthly revenue overview</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    {revenueLoading ? (
                      <div className="w-full h-full flex items-center justify-center">
                        <Skeleton className="w-full h-full rounded-lg" />
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueData || []}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                          <XAxis dataKey="period" axisLine={false} tickLine={false} />
                          <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                          <Tooltip 
                            formatter={(value: number) => [formatCurrency(value), "Revenue"]}
                            cursor={{fill: 'rgba(0,0,0,0.05)'}}
                          />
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
                    <div className="space-y-4">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {analytics?.recentBookings.slice(0, 5).map(booking => (
                        <div key={booking.id} className="flex justify-between items-center border-b border-border pb-4 last:border-0 last:pb-0">
                          <div>
                            <p className="font-medium text-sm">{booking.customerName}</p>
                            <p className="text-xs text-muted-foreground">{booking.vehicleName}</p>
                          </div>
                          <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'} className="text-xs capitalize">
                            {booking.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="fleet" className="animate-in fade-in-50 duration-500">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Fleet Management</CardTitle>
                  <CardDescription>Manage your vehicles</CardDescription>
                </div>
                <Button>Add Vehicle</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Capacity</TableHead>
                      <TableHead>Price/km</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vehiclesLoading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-10"><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                    ) : vehicles?.map(vehicle => (
                      <TableRow key={vehicle.id}>
                        <TableCell className="font-medium">{vehicle.name}</TableCell>
                        <TableCell className="capitalize">{vehicle.type.replace('_', ' ')}</TableCell>
                        <TableCell>{vehicle.capacity} Seats {vehicle.ac && '(AC)'}</TableCell>
                        <TableCell>{formatCurrency(vehicle.pricePerKm)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={vehicle.status === 'available' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                            {vehicle.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm">Edit</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="drivers" className="animate-in fade-in-50 duration-500">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Driver Directory</CardTitle>
                  <CardDescription>Manage your team of drivers</CardDescription>
                </div>
                <Button>Add Driver</Button>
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
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {driversLoading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-10"><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                    ) : drivers?.map(driver => (
                      <TableRow key={driver.id}>
                        <TableCell className="font-medium">{driver.name}</TableCell>
                        <TableCell>{driver.phone}</TableCell>
                        <TableCell>{driver.licenseNumber}</TableCell>
                        <TableCell>{driver.experience} years</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {driver.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm">Edit</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings" className="animate-in fade-in-50 duration-500">
            <Card>
              <CardHeader>
                <CardTitle>All Bookings</CardTitle>
                <CardDescription>Complete history of all trip bookings</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Dates</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookingsLoading ? (
                      <TableRow><TableCell colSpan={7} className="text-center py-10"><Skeleton className="h-6 w-full" /></TableCell></TableRow>
                    ) : bookings?.map(booking => (
                      <TableRow key={booking.id}>
                        <TableCell>#{booking.id}</TableCell>
                        <TableCell>
                          <div className="font-medium">{booking.customerName}</div>
                          <div className="text-xs text-muted-foreground">{booking.customerPhone}</div>
                        </TableCell>
                        <TableCell>{booking.vehicleName}</TableCell>
                        <TableCell className="text-sm">
                          <div>{format(new Date(booking.pickupDate), "MMM dd")} -</div>
                          <div>{format(new Date(booking.returnDate), "MMM dd")}</div>
                        </TableCell>
                        <TableCell>{formatCurrency(booking.totalAmount)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {booking.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm">Manage</Button>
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
