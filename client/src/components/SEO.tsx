import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  ogImage?: string;
  canonical?: string;
  pagePath?: string;
}

const DEFAULT_KEYWORDS = "Shyam Yatra, श्याम यात्रा, Khatu Shyam Yatra, खातू श्याम यात्रा, Khatu Shyam Ji Mandir, खातू श्याम जी मंदिर, Khatu Shyam Temple, Shyam Baba, श्याम बाबा, Khatu Shyam Dham, खातू श्याम धाम, Khatu Shyam Darshan, खातू श्याम दर्शन, Khatu Shyam Bus Booking, Khatu Shyam Hotel Booking, Khatu Shyam Car Rental, Khatu Shyam Aarti Time, Khatu Shyam Festival, Barbarika Temple, Sikar Temple, Rajasthan Pilgrimage, Khatu Naresh, Shri Shyam Baba Mandir, Khatu Shyam Online Booking, खातू श्याम बस बुकिंग, खातू श्याम होटल";

export function SEO({ 
  title, 
  description, 
  keywords = "",
  ogImage = "https://shrikhatushyamyatra.com/og-image.jpg",
  canonical,
  pagePath
}: SEOProps) {
  const { data: seoMeta } = useQuery<{ title: string; description: string; keywords: string }>({
    queryKey: ["/api/seo/meta"],
    staleTime: 5 * 60 * 1000,
  });

  const pageKey = pagePath?.replace(/^\//, '') || '';
  const { data: pageSeo } = useQuery<{ title: string | null; description: string | null; keywords: string | null; h1: string | null }>({
    queryKey: ["/api/seo/page", pageKey],
    enabled: !!pageKey,
    staleTime: 10 * 60 * 1000,
  });

  const aiKeywords = seoMeta?.keywords || "";
  const pageKeywords = pageSeo?.keywords || "";
  
  const effectiveTitle = pageSeo?.title || title;
  const effectiveDesc = pageSeo?.description || description;
  
  const fullTitle = `${effectiveTitle} | Shri Khatu Shyam Yatra - श्री खातू श्याम यात्रा`;
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const url = canonical || `https://shrikhatushyamyatra.com${pathname}`;
  const allKeywords = [keywords, pageKeywords, aiKeywords, DEFAULT_KEYWORDS].filter(Boolean).join(", ");

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "name": "Shri Khatu Shyam Yatra",
    "alternateName": ["श्री खातू श्याम यात्रा", "Khatu Shyam Ji Mandir", "Shyam Yatra"],
    "url": "https://shrikhatushyamyatra.com",
    "logo": "https://shrikhatushyamyatra.com/logo.png",
    "description": effectiveDesc,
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
    "serviceType": ["Pilgrimage Travel", "Bus Booking", "Hotel Booking", "Car Rental", "Temple Darshan"],
    "areaServed": {
      "@type": "Country",
      "name": "India"
    },
    "priceRange": "INR",
    "paymentAccepted": "UPI, Cash, Online Payment"
  };

  const templeSchema = {
    "@context": "https://schema.org",
    "@type": "HinduTemple",
    "name": "Khatu Shyam Ji Mandir",
    "alternateName": ["खातू श्याम जी मंदिर", "Shyam Baba Temple", "Barbarika Temple"],
    "url": "https://shrikhatushyamyatra.com",
    "image": ogImage,
    "description": "Khatu Shyam Ji Temple (Barbarika Temple) in Khatu, Sikar, Rajasthan. One of the most sacred Hindu temples dedicated to Shyam Baba.",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Khatu Village",
      "addressLocality": "Khatu, Sikar",
      "addressRegion": "Rajasthan",
      "postalCode": "332602",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "27.4234",
      "longitude": "75.0356"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "05:30",
        "closes": "21:00"
      }
    ],
    "isAccessibleForFree": true,
    "publicAccess": true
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
        "name": effectiveTitle,
        "item": url
      }
    ]
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Khatu Shyam Ji Temple darshan timings kya hain?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Khatu Shyam Ji Temple subah 5:30 baje se raat 9:00 baje tak khula rehta hai. Summer mein timing thodi alag ho sakti hai."
        }
      },
      {
        "@type": "Question",
        "name": "Jaipur se Khatu Shyam kaise jaayein?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Jaipur se Khatu Shyam Ji Temple ki doori lagbhag 80 km hai. Aap bus, car ya taxi se ja sakte hain. Online booking shrikhatushyamyatra.com par available hai."
        }
      },
      {
        "@type": "Question",
        "name": "Khatu Shyam ke paas hotel booking kaise karein?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Khatu Shyam temple ke paas hotels online book kar sakte hain shrikhatushyamyatra.com par. Budget se luxury tak sabhi options available hain."
        }
      }
    ]
  };

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={effectiveDesc} />
      <meta name="keywords" content={allKeywords} />
      <link rel="canonical" href={url} />
      
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={effectiveDesc} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Shri Khatu Shyam Yatra" />
      <meta property="og:locale" content="hi_IN" />
      
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={effectiveDesc} />
      <meta name="twitter:image" content={ogImage} />

      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <meta name="googlebot" content="index, follow" />
      <meta name="google" content="notranslate" />
      <meta name="geo.region" content="IN-RJ" />
      <meta name="geo.placename" content="Khatu, Sikar, Rajasthan" />
      <meta name="geo.position" content="27.4234;75.0356" />
      <meta name="ICBM" content="27.4234, 75.0356" />

      <meta name="language" content="Hindi, English" />
      <meta httpEquiv="content-language" content="hi-IN, en-IN" />

      <script type="application/ld+json">
        {JSON.stringify(organizationSchema)}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(templeSchema)}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(breadcrumbSchema)}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(faqSchema)}
      </script>
    </Helmet>
  );
}
