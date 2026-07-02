import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useListVehicles, getListVehiclesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/constants";
import { Users, Wind, Filter, Search, Tag, Settings, Check } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Fleet() {
  const [filterType, setFilterType] = useState<string>("all");
  const [filterAc, setFilterAc] = useState<string>("all");

  const { data: vehicles, isLoading, isError } = useListVehicles(
    { 
      type: filterType === "all" ? undefined : filterType,
      ac: filterAc === "all" ? undefined : filterAc,
    },
    {
      query: {
        queryKey: getListVehiclesQueryKey({ 
          type: filterType === "all" ? undefined : filterType,
          ac: filterAc === "all" ? undefined : filterAc,
        })
      }
    }
  );

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />
      
      {/* Header */}
      <div className="bg-secondary py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-6">Our Fleet</h1>
          <p className="text-white/80 max-w-2xl text-lg">
            Browse our collection of well-maintained Tempo Travellers and Buses. Each vehicle is thoroughly inspected before every journey.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 flex-grow flex flex-col md:flex-row gap-8">
        
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 shrink-0 space-y-6">
          <div className="bg-card border border-border rounded-xl p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-6 text-secondary">
              <Filter className="h-5 w-5" />
              <h2 className="font-bold text-lg">Filters</h2>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">Vehicle Type</h3>
                <div className="flex flex-col gap-2">
                  <Button 
                    variant={filterType === "all" ? "default" : "outline"} 
                    size="sm" 
                    className="justify-start"
                    onClick={() => setFilterType("all")}
                  >
                    All Vehicles
                  </Button>
                  <Button 
                    variant={filterType === "tempo_traveller" ? "default" : "outline"} 
                    size="sm" 
                    className="justify-start"
                    onClick={() => setFilterType("tempo_traveller")}
                  >
                    Tempo Traveller
                  </Button>
                  <Button 
                    variant={filterType === "bus" ? "default" : "outline"} 
                    size="sm" 
                    className="justify-start"
                    onClick={() => setFilterType("bus")}
                  >
                    Bus
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">AC/Non-AC</h3>
                <div className="flex flex-col gap-2">
                  <Button 
                    variant={filterAc === "all" ? "default" : "outline"} 
                    size="sm" 
                    className="justify-start"
                    onClick={() => setFilterAc("all")}
                  >
                    Any
                  </Button>
                  <Button 
                    variant={filterAc === "true" ? "default" : "outline"} 
                    size="sm" 
                    className="justify-start"
                    onClick={() => setFilterAc("true")}
                  >
                    AC Only
                  </Button>
                  <Button 
                    variant={filterAc === "false" ? "default" : "outline"} 
                    size="sm" 
                    className="justify-start"
                    onClick={() => setFilterAc("false")}
                  >
                    Non-AC Only
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Fleet Grid */}
        <main className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-card rounded-xl border border-border p-4 flex flex-col sm:flex-row gap-4">
                  <Skeleton className="w-full sm:w-48 h-48 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-4 py-2">
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-16 rounded-full" />
                      <Skeleton className="h-6 w-16 rounded-full" />
                    </div>
                    <Skeleton className="h-10 w-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="bg-destructive/10 text-destructive p-8 rounded-xl text-center border border-destructive/20">
              <p>Failed to load vehicles. Please try again later.</p>
            </div>
          ) : vehicles && vehicles.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {vehicles.map((vehicle) => (
                <Card key={vehicle.id} className="overflow-hidden flex flex-col group border-border hover:border-primary/50 transition-colors shadow-sm hover:shadow-md">
                  <div className="h-56 relative bg-muted overflow-hidden shrink-0">
                    <img 
                      src={vehicle.photos && vehicle.photos.length > 0 ? vehicle.photos[0] : (vehicle.type === 'bus' ? '/luxury-bus.png' : '/tempo-traveller.png')} 
                      alt={vehicle.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4 flex gap-2">
                      {vehicle.ac && (
                        <Badge variant="secondary" className="bg-white/90 text-secondary hover:bg-white border-0 backdrop-blur-sm shadow-sm flex items-center gap-1">
                          <Wind className="h-3 w-3" /> AC
                        </Badge>
                      )}
                      <Badge variant="secondary" className="bg-white/90 text-secondary hover:bg-white border-0 backdrop-blur-sm shadow-sm flex items-center gap-1">
                        <Users className="h-3 w-3" /> {vehicle.capacity} Seats
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex flex-col flex-grow p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <CardTitle className="text-2xl font-bold font-serif mb-1">{vehicle.name}</CardTitle>
                        <CardDescription className="capitalize flex items-center gap-1">
                          <Tag className="h-3 w-3" /> 
                          {vehicle.type.replace('_', ' ')}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-bold text-primary">{formatCurrency(vehicle.pricePerKm)}</span>
                        <span className="text-muted-foreground text-sm block">/ km</span>
                      </div>
                    </div>
                    
                    <p className="text-muted-foreground text-sm line-clamp-2 mb-6 flex-grow">
                      {vehicle.description || "A comfortable and well-maintained vehicle perfect for your group travel needs."}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {vehicle.features?.slice(0, 3).map((feature, idx) => (
                        <span key={idx} className="inline-flex items-center text-xs font-medium bg-muted text-muted-foreground px-2 py-1 rounded-md">
                          <Check className="h-3 w-3 mr-1 text-primary" />
                          {feature}
                        </span>
                      ))}
                      {(vehicle.features?.length || 0) > 3 && (
                        <span className="inline-flex items-center text-xs font-medium bg-muted text-muted-foreground px-2 py-1 rounded-md">
                          +{(vehicle.features?.length || 0) - 3} more
                        </span>
                      )}
                    </div>
                    
                    <Link href={`/book?vehicleId=${vehicle.id}`}>
                      <Button className="w-full font-semibold group-hover:bg-primary/90 transition-colors">
                        Book Now
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="bg-card border border-border p-12 rounded-xl text-center flex flex-col items-center justify-center min-h-[400px]">
              <Search className="h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-bold text-secondary mb-2">No vehicles found</h3>
              <p className="text-muted-foreground">We couldn't find any vehicles matching your current filters.</p>
              <Button variant="outline" className="mt-6" onClick={() => {setFilterType("all"); setFilterAc("all");}}>
                Clear Filters
              </Button>
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
