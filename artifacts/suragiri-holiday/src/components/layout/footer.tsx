import { Link } from "wouter";
import { CONTACT_INFO } from "@/lib/constants";
import { Phone, MapPin, Mail, ChevronRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground border-t">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src="/logo.jpg" alt="Suragiri Holiday" className="h-14 w-14 rounded-full object-cover ring-2 ring-primary/30" />
              <div>
                <div className="font-serif text-xl font-bold">Suragiri</div>
                <div className="font-sans text-sm font-medium text-primary">Holiday</div>
              </div>
            </div>
            <p className="text-secondary-foreground/70 text-sm leading-relaxed max-w-sm">
              Your dependable transport partner across coastal Karnataka. Specializing in well-maintained tempo travellers for families, pilgrimages, and corporate trips.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { href: "/", label: "Home" },
                { href: "/fleet", label: "Our Fleet" },
                { href: "/book", label: "Book a Vehicle" },
                { href: "/contact", label: "Contact Us" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-secondary-foreground/70 hover:text-primary transition-colors flex items-center gap-1 text-sm">
                    <ChevronRight className="h-3 w-3" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Our Fleet</h3>
            <ul className="space-y-2 text-sm text-secondary-foreground/70">
              <li className="flex items-center gap-1"><ChevronRight className="h-3 w-3" /> AC Tempo Travellers</li>
              <li className="flex items-center gap-1"><ChevronRight className="h-3 w-3" /> Non-AC Tempo Travellers</li>
              <li className="flex items-center gap-1"><ChevronRight className="h-3 w-3" /> Mini Buses</li>
              <li className="flex items-center gap-1"><ChevronRight className="h-3 w-3" /> Luxury Coaches</li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Contact Us</h3>
            <ul className="space-y-3 text-sm text-secondary-foreground/70">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span>{CONTACT_INFO.location}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div className="flex flex-col space-y-1">
                  {CONTACT_INFO.phones.map(phone => (
                    <a key={phone} href={`tel:${phone}`} className="hover:text-primary transition-colors">{phone}</a>
                  ))}
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <a href={`mailto:${CONTACT_INFO.email}`} className="hover:text-primary transition-colors">{CONTACT_INFO.email}</a>
              </li>
            </ul>
          </div>

        </div>

        <div className="border-t border-secondary-foreground/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-secondary-foreground/50">
          <p>&copy; {new Date().getFullYear()} Suragiri Holiday. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <Link href="/admin" className="hover:text-primary transition-colors">Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
