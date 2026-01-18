import { SiWhatsapp } from "react-icons/si";

export function FloatingWhatsApp() {
  const phoneNumber = "919649098116";
  const message = encodeURIComponent("Jai Shyam! I want to know about Khatu Shyam Ji Mandir visit.");
  
  return (
    <a
      href={`https://wa.me/${phoneNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 px-4 py-3 bg-green-500 text-white rounded-full shadow-lg hover-elevate active-elevate-2"
      style={{ 
        position: 'fixed',
        zIndex: 9999,
        bottom: '100px',
        right: '20px'
      }}
      aria-label="Contact us on WhatsApp"
      data-testid="button-floating-whatsapp"
    >
      <SiWhatsapp className="w-5 h-5" />
      <span className="text-sm font-medium hidden sm:inline">WhatsApp</span>
    </a>
  );
}
