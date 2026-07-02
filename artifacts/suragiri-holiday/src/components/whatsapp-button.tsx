import { CONTACT_INFO } from "@/lib/constants";
import { MessageCircle } from "lucide-react";

export function WhatsAppButton() {
  const phone = CONTACT_INFO.whatsapp.replace(/\D/g, "");
  const message = encodeURIComponent("Hi, I'd like to enquire about booking a tempo traveller with Suragiri Holiday.");
  const href = `https://wa.me/${phone}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 group"
    >
      <span className="flex items-center justify-center h-14 w-14">
        <MessageCircle className="h-7 w-7 fill-current" />
      </span>
      <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-in-out whitespace-nowrap pr-0 group-hover:pr-4 text-sm font-semibold">
        Chat with us
      </span>
    </a>
  );
}
