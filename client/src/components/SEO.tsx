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
  keywords = "Khatu Shyam Yatra, खातू श्याम यात्रा, Khatu Shyam Ji Mandir, Shyam Baba Temple, Darshan Timings, Temple Aarti, Bus Booking, Hotel Booking Khatu, Rajasthan Temple, Sikar Temple, Hindu Pilgrimage",
  ogImage = "https://shrikhatushyamyatra.com/og-image.jpg",
  canonical
}: SEOProps) {
  const fullTitle = `${title} | Khatu Shyam Yatra`;
  const url = canonical || `https://shrikhatushyamyatra.com${window.location.pathname}`;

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
    </Helmet>
  );
}
