import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { CONTACT_INFO } from "@/lib/constants";
import { Phone, MapPin, Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/fleet", label: "Our Fleet" },
    { href: "/contact", label: "Contact" },
    { href: "/bookings", label: "My Bookings" },
    { href: "/admin", label: "Admin" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        {/* Top bar with contact info */}
        <div className="hidden md:flex items-center justify-between py-2 text-sm text-muted-foreground border-b">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-primary" />
              {CONTACT_INFO.location}
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="h-4 w-4 text-primary" />
              <a href={`tel:${CONTACT_INFO.phones[0]}`} className="hover:text-primary transition-colors">
                {CONTACT_INFO.phones[0]}
              </a>
              <span className="text-border">|</span>
              <a href={`tel:${CONTACT_INFO.phones[1]}`} className="hover:text-primary transition-colors">
                {CONTACT_INFO.phones[1]}
              </a>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a 
              href={`https://wa.me/${CONTACT_INFO.whatsapp.replace('+', '')}`}
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 font-medium transition-colors"
            >
              WhatsApp Us
            </a>
          </div>
        </div>

        {/* Main navigation */}
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img src="/logo.jpg" alt="Suragiri Holiday" className="h-12 w-12 rounded-full object-cover" />
            <div className="leading-tight">
              <div className="font-serif text-lg font-bold text-secondary leading-none">Suragiri</div>
              <div className="font-sans text-sm font-medium text-primary leading-none">Holidays</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location === link.href ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/book">
              <Button className="font-semibold px-6">Book Now</Button>
            </Link>
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background px-4 py-4 space-y-4">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-medium ${
                  location === link.href ? "text-primary" : "text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t">
              <Link href="/book" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full font-semibold">Book Now</Button>
              </Link>
            </div>
            <div className="pt-4 flex flex-col gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Phone className="h-4 w-4" /> {CONTACT_INFO.phones[0]}
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {CONTACT_INFO.location}
              </span>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
