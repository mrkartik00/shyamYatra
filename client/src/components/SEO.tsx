import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  ogImage?: string;
  canonical?: string;
}

const DEFAULT_KEYWORDS = "Shyam Yatra, श्याम यात्रा, Khatu Shyam Yatra, खातू श्याम यात्रा, Khatu Shyam Ji Mandir, खातू श्याम जी मंदिर, Khatu Shyam Temple, Shyam Baba, श्याम बाबा, Khatu Shyam Dham, खातू श्याम धाम, Khatu Shyam Darshan, खातू श्याम दर्शन, Khatu Shyam Bus Booking, Khatu Shyam Hotel Booking, Khatu Shyam Car Rental, Khatu Shyam Aarti Time, Khatu Shyam Festival, Barbarika Temple, Sikar Temple, Rajasthan Pilgrimage, Khatu Naresh, Shri Shyam Baba Mandir, Khatu Shyam Online Booking, खातू श्याम बस बुकिंग, खातू श्याम होटल";

export function SEO({ 
  title, 
  description, 
  keywords = "",
  ogImage = "https://shrikhatushyamyatra.com/og-image.jpg",
  canonical
}: SEOProps) {
  const { data: seoMeta } = useQuery<{ title: string; description: string; keywords: string }>({
    queryKey: ["/api/seo/meta"],
    staleTime: 5 * 60 * 1000,
  });

  const aiKeywords = seoMeta?.keywords || "";
  const fullTitle = `${title} | Shri Khatu Shyam Yatra - श्री खातू श्याम यात्रा`;
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const url = canonical || `https://shrikhatushyamyatra.com${pathname}`;
  const allKeywords = [keywords, aiKeywords, DEFAULT_KEYWORDS].filter(Boolean).join(", ");

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "name": "Shri Khatu Shyam Yatra",
    "alternateName": ["श्री खातू श्याम यात्रा", "Khatu Shyam Ji Mandir"],
    "url": "https://shrikhatushyamyatra.com",
    "logo": "https://shrikhatushyamyatra.com/logo.png",
    "description": "Complete Shyam Yatra booking platform for Khatu Shyam Ji Temple devotees with bus, hotel booking & car rental services",
    "telephone": "+91-9649098116",
    "email": "info@khatushyamji.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Khatu Village",
      "addressLocality": "Khatu",
      "addressRegion": "Sikar, Rajasthan",
      "postalCode": "332602",
      "addressCountry": "IN"
    },
    "sameAs": [
      "https://wa.me/919649098116"
    ],
    "serviceType": ["Pilgrimage Travel", "Bus Booking", "Hotel Booking", "Car Rental"],
    "areaServed": {
      "@type": "Country",
      "name": "India"
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://shrikhatushyamyatra.com"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": title,
        "item": url
      }
    ]
  };

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={allKeywords} />
      <link rel="canonical" href={url} />
      
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Shri Khatu Shyam Yatra" />
      <meta property="og:locale" content="hi_IN" />
      
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      <script type="application/ld+json">
        {JSON.stringify(organizationSchema)}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(breadcrumbSchema)}
      </script>
    </Helmet>
  );
}
