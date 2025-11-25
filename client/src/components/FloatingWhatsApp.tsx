import { SiWhatsapp } from "react-icons/si";

export function FloatingWhatsApp() {
  const phoneNumber = "919649098116";
  const message = encodeURIComponent("Jai Shyam! I want to know about Khatu Shyam Ji Mandir visit.");
  
  return (
    <a
      href={`https://wa.me/${phoneNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center w-16 h-16 bg-green-500 text-white rounded-full shadow-2xl hover:shadow-xl hover:bg-green-600 active:scale-95 transition-all"
      style={{ 
        position: 'fixed',
        zIndex: 9999,
        bottom: '90px',
        right: '20px'
      }}
      aria-label="Contact us on WhatsApp"
      data-testid="button-floating-whatsapp"
    >
      <SiWhatsapp className="w-8 h-8" />
    </a>
  );
}
