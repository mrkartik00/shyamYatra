import { SiWhatsapp } from "react-icons/si";

export function FloatingWhatsApp() {
  const phoneNumber = "919649098116";
  const message = encodeURIComponent("Jai Shyam! I want to know about Khatu Shyam Ji Mandir visit.");
  
  return (
    <a
      href={`https://wa.me/${phoneNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed right-4 sm:right-6 flex items-center justify-center w-16 h-16 sm:w-16 sm:h-16 bg-green-500 text-white rounded-full shadow-2xl hover:shadow-xl hover:bg-green-600 active:scale-95 transition-all"
      style={{ 
        zIndex: 9999,
        bottom: '90px'
      }}
      aria-label="Contact us on WhatsApp"
      data-testid="button-floating-whatsapp"
    >
      <SiWhatsapp className="w-8 h-8" />
    </a>
  );
}
