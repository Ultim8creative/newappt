import { MessageCircle } from "lucide-react";
import "./FloatingWhatsApp.css";

const WHATSAPP_NUMBER = "2348138552507";
const DEFAULT_MESSAGE = "Hello Print9ja, I would like to make an enquiry about your printing services.";

export default function FloatingWhatsApp() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <a
      className="p9x-whatsapp-float"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Print9ja on WhatsApp"
      title="Chat with Print9ja on WhatsApp"
    >
      <MessageCircle size={23} strokeWidth={2.4} aria-hidden="true" />
      <span>WhatsApp</span>
    </a>
  );
}
