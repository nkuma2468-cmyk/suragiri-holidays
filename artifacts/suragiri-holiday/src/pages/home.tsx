import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { MapPin, Phone, ArrowRight, ShieldCheck, Clock, Users, Star } from "lucide-react";
import { CONTACT_INFO } from "@/lib/constants";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center">
        <div 
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{ backgroundImage: `url('/hero-bg.png')` }}
        />
        <div className="absolute inset-0 bg-secondary/80 z-0 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-secondary to-transparent z-0" />
        
        <div className="container relative z-10 px-4 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-primary/20 text-primary border border-primary/30 text-sm font-medium mb-6">
            Coastal Karnataka's Trusted Transport Partner
          </span>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-white mb-6 max-w-4xl mx-auto leading-tight">
            Journey with <span className="text-primary italic">Confidence</span> Across the Coast
          </h1>
          <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10">
            Premium tempo travellers for families, pilgrimages, and corporate teams. Well-maintained vehicles driven by locals who know every road.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/book">
              <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 font-semibold">
                Book a Vehicle
              </Button>
            </Link>
            <Link href="/fleet">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 bg-transparent text-white hover:bg-white/10 hover:text-white border-white/30">
                Explore Our Fleet
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-secondary mb-4">Why Choose Suragiri Holiday?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">We don't just rent vehicles; we ensure your journey is as memorable as your destination.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card p-8 rounded-2xl border border-card-border hover:shadow-lg transition-all text-center">
              <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-secondary mb-3">Immaculate Fleet</h3>
              <p className="text-muted-foreground">Every vehicle undergoes rigorous maintenance and deep cleaning before your journey begins.</p>
            </div>
            
            <div className="bg-card p-8 rounded-2xl border border-card-border hover:shadow-lg transition-all text-center">
              <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-secondary mb-3">Expert Local Drivers</h3>
              <p className="text-muted-foreground">Our drivers are courteous, experienced professionals who know the coastal routes inside out.</p>
            </div>
            
            <div className="bg-card p-8 rounded-2xl border border-card-border hover:shadow-lg transition-all text-center">
              <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-secondary mb-3">Punctual Service</h3>
              <p className="text-muted-foreground">We value your time. Our vehicles arrive before the scheduled pickup time, every single time.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Fleet Preview */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-secondary mb-4">Vehicles for Every Group</h2>
              <p className="text-muted-foreground max-w-xl">From intimate family trips to large corporate retreats, our fleet is ready to accommodate you.</p>
            </div>
            <Link href="/fleet">
              <Button variant="ghost" className="group">
                View All Vehicles <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="group rounded-2xl overflow-hidden relative cursor-pointer block h-[400px]">
              <Link href="/fleet">
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url('/tempo-traveller.png')` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/90 via-secondary/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-8">
                  <h3 className="text-2xl font-bold text-white mb-2">AC Tempo Travellers</h3>
                  <p className="text-white/80 mb-4">12 to 17 seaters • Chilled comfort on every road</p>
                  <span className="inline-flex items-center text-primary font-medium">Explore <ArrowRight className="ml-1 h-4 w-4" /></span>
                </div>
              </Link>
            </div>
            
            <div className="group rounded-2xl overflow-hidden relative cursor-pointer block h-[400px]">
              <Link href="/fleet">
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{ backgroundImage: `url('/tempo-traveller.png')` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/90 via-secondary/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-8">
                  <h3 className="text-2xl font-bold text-white mb-2">Non-AC Tempo Travellers</h3>
                  <p className="text-white/80 mb-4">12 to 17 seaters • Budget-friendly group travel</p>
                  <span className="inline-flex items-center text-primary font-medium">Explore <ArrowRight className="ml-1 h-4 w-4" /></span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-secondary text-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">Journeys We've Powered</h2>
            <p className="text-white/70 max-w-2xl mx-auto">Hear from our clients who have travelled across Karnataka with us.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Rahul Shetty", role: "Family Trip", text: "Booked an AC Tempo Traveller for a trip to Dharmasthala. The vehicle was spotlessly clean and the driver was extremely polite and drove safely." },
              { name: "Priya D'Souza", role: "Corporate Event", text: "Suragiri Holiday handled our entire office retreat transport. Two tempo travellers, perfectly coordinated. Highly recommend their services for corporate needs." },
              { name: "Anand Bhat", role: "Pilgrimage Group", text: "Very comfortable journey. The tempo traveller was in great condition, AC worked perfectly, and they stuck to the schedule without any delays." }
            ].map((testimonial, i) => (
              <div key={i} className="bg-white/5 p-8 rounded-2xl border border-white/10 backdrop-blur-sm">
                <div className="flex gap-1 text-primary mb-6">
                  {[...Array(5)].map((_, j) => <Star key={j} className="h-5 w-5 fill-current" />)}
                </div>
                <p className="text-white/90 mb-6 leading-relaxed">"{testimonial.text}"</p>
                <div>
                  <h4 className="font-bold text-white">{testimonial.name}</h4>
                  <p className="text-primary text-sm">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="bg-card border border-card-border rounded-3xl overflow-hidden shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="p-10 md:p-16 flex flex-col justify-center">
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-secondary mb-6">Ready to start your journey?</h2>
                <p className="text-muted-foreground mb-8 text-lg">
                  Contact us today to discuss your travel requirements. We provide instant quotes and easy booking options.
                </p>
                
                <div className="space-y-6 mb-10">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                      <Phone className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">Call Us Now</p>
                      <a href={`tel:${CONTACT_INFO.phones[0]}`} className="text-xl font-bold text-secondary hover:text-primary transition-colors">
                        {CONTACT_INFO.phones[0]}
                      </a>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">Our Office</p>
                      <p className="text-lg font-bold text-secondary">
                        {CONTACT_INFO.location}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/contact">
                    <Button size="lg" className="w-full sm:w-auto h-12 px-8 font-semibold">
                      Contact Us
                    </Button>
                  </Link>
                  <a href={`https://wa.me/${CONTACT_INFO.whatsapp.replace('+', '')}`} target="_blank" rel="noopener noreferrer">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8 border-primary text-primary hover:bg-primary/5">
                      WhatsApp Message
                    </Button>
                  </a>
                </div>
              </div>
              
              <div className="h-[400px] lg:h-auto min-h-[400px] w-full">
                <iframe 
                  src={CONTACT_INFO.mapEmbedUrl}
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Suragiri Holiday Location"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
