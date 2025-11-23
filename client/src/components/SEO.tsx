import { Helmet } from "react-helmet-async";

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  ogImage?: string;
  canonical?: string;
}

export function SEO({ 
  title, 
  description, 
  keywords = "Khatu Shyam Ji Mandir, खातू श्याम जी मंदिर, Khatu Shyam Temple, Shyam Baba Temple, Darshan Timings, Temple Aarti, Bus Booking, Hotel Booking Khatu, Rajasthan Temple, Sikar Temple, Hindu Pilgrimage",
  ogImage = "https://shrikhatushyamyatra.com/og-image.jpg",
  canonical
}: SEOProps) {
  const fullTitle = `${title} | Khatu Shyam Ji Mandir`;
  const url = canonical || `https://shrikhatushyamyatra.com${window.location.pathname}`;

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "name": "Khatu Shyam Ji Mandir",
    "alternateName": "खातू श्याम जी मंदिर",
    "url": "https://shrikhatushyamyatra.com",
    "logo": "https://shrikhatushyamyatra.com/logo.png",
    "description": "Complete spiritual travel platform for Khatu Shyam Ji Temple devotees with bus and hotel booking services",
    "telephone": "+91-9649098116",
    "email": "info@khatushyamji.com",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Khatu",
      "addressRegion": "Sikar, Rajasthan",
      "addressCountry": "IN"
    },
    "sameAs": [
      "https://wa.me/919649098116"
    ],
    "serviceType": "Pilgrimage Travel Services",
    "areaServed": {
      "@type": "Place",
      "name": "India"
    }
  };

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <link rel="canonical" href={url} />
      
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:type" content="website" />
      
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      <script type="application/ld+json">
        {JSON.stringify(organizationSchema)}
      </script>
    </Helmet>
  );
}
