import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CONTACT_INFO } from "@/lib/constants";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Contact() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Page Header */}
      <div className="bg-secondary text-white py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">Contact Us</h1>
          <p className="text-white/80 max-w-2xl mx-auto text-lg">
            Have a question or want to book a vehicle? Our team is here to help you plan the perfect journey.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <section className="py-16 md:py-24 flex-grow bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
            
            {/* Contact Details */}
            <div>
              <h2 className="text-3xl font-serif font-bold text-secondary mb-8">Get in Touch</h2>
              
              <div className="space-y-8">
                <div className="flex gap-4">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <Phone className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-secondary mb-2">Phone</h3>
                    <p className="text-muted-foreground mb-4">We're available to take your calls from 7 AM to 9 PM daily.</p>
                    <div className="flex flex-col gap-2">
                      {CONTACT_INFO.phones.map(phone => (
                        <a key={phone} href={`tel:${phone}`} className="text-lg font-medium hover:text-primary transition-colors block">
                          {phone}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-secondary mb-2">Email</h3>
                    <p className="text-muted-foreground mb-2">Drop us an email and we'll get back to you within 24 hours.</p>
                    <a href={`mailto:${CONTACT_INFO.email}`} className="text-lg font-medium hover:text-primary transition-colors">
                      {CONTACT_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-secondary mb-2">Office Location</h3>
                    <p className="text-lg text-muted-foreground">
                      {CONTACT_INFO.location}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <Clock className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-secondary mb-2">Business Hours</h3>
                    <ul className="text-muted-foreground space-y-1">
                      <li>Monday - Sunday: 7:00 AM - 9:00 PM</li>
                      <li>24/7 support available for ongoing trips.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-12 p-8 bg-card border border-card-border rounded-2xl">
                <h3 className="font-bold text-xl text-secondary mb-4">Prefer WhatsApp?</h3>
                <p className="text-muted-foreground mb-6">Send us your itinerary and we'll share a quick quote.</p>
                <a href={`https://wa.me/${CONTACT_INFO.whatsapp.replace('+', '')}`} target="_blank" rel="noopener noreferrer" className="block w-full">
                  <Button className="w-full h-12 text-base font-semibold bg-[#25D366] hover:bg-[#128C7E] text-white">
                    Chat on WhatsApp
                  </Button>
                </a>
              </div>
            </div>

            {/* Map */}
            <div className="h-full min-h-[500px] rounded-3xl overflow-hidden shadow-lg border border-border">
              <iframe 
                src={CONTACT_INFO.mapEmbedUrl}
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                title="Suragiri Holiday Location Map"
                className="w-full h-full object-cover grayscale-[20%] contrast-[1.1] opacity-90 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
