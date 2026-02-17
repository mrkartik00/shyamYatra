# Khatu Shyam Ji Mandir - Spiritual Travel Platform

## Overview

Khatu Shyam Ji Mandir is a full-stack spiritual travel booking platform for devotees of the Khatu Shyam Ji Temple. It helps users plan pilgrimages by offering comprehensive temple information (darshan, aarti, festivals), bus ticket bookings, and hotel accommodations near the temple. The platform combines modern travel booking functionality with a spiritual aesthetic, aiming to be a key resource for pilgrims.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend

- **Frameworks**: React 18+ with TypeScript, Vite for bundling.
- **Routing**: Wouter for lightweight client-side routing.
- **UI**: Shadcn UI (New York style) with Radix UI primitives, Tailwind CSS for styling, Class Variance Authority (CVA) for component variants.
- **Theming**: Custom spiritual color palette (saffron, temple brown, golden, cream), multi-script typography (Inter, Noto Sans Devanagari).
- **State Management**: TanStack Query for server state, React Context API for authentication.
- **Authentication**: Supabase integration for Google OAuth and phone OTP, server-side JWT verification, admin role checking via Supabase app_metadata.
- **SEO**: React Helmet Async for dynamic meta tags, Open Graph and Twitter Card tags, Schema.org JSON-LD for HinduTemple entity, multilingual support, sitemap, and robots.txt.
- **Component Patterns**: Card-based layouts, badge components, accessible form controls, toast notifications, sidebar navigation for admin, floating buttons for AI Chatbot and WhatsApp, responsive chatbot dialog UI.

### Backend

- **Framework**: Express.js with TypeScript.
- **API Design**: RESTful APIs for buses, hotels, bookings, temple info, festivals, darshan/aarti schedules, AI chatbot, and admin operations.
- **AI Chatbot**: Google Gemini 2.5-flash for temple-related Q&A with rate limiting, input validation (Zod), prompt injection prevention, and output filtering.
- **Google Business Profile Review Agent**: Integrates with Google My Business API v4, using Gemini for AI-powered replies to reviews (admin-only access).
- **WhatsApp Business Auto-Reply Agent**: Uses Meta WhatsApp Cloud API and Google Gemini for automated customer service, providing temple and travel information (admin dashboard for control).
- **Data Validation**: Zod schemas for runtime API input validation, Drizzle-Zod integration.

### Database

- **ORM**: Drizzle ORM for type-safe queries and migrations.
- **Database**: PostgreSQL (via Neon serverless driver).
- **Data Models**: Buses, Hotels, Bus Bookings, Hotel Bookings, Temple Info, Festivals, Aarti Schedule (seasonal), Darshan Timings, Partner Registrations, SEO Keywords, SEO Agent Log, Daily Photos, Site Settings.

### Admin Interface

- **Access Control**: Role-based access restricted to `ajaysamota500@gmail.com` via Supabase `app_metadata.isAdmin` flag.
- **Capabilities**: Dashboard, CRUD for buses and hotels, temple content management, booking oversight, partner registration management (approve/reject/delete), SEO keyword agent.
- **SEO Agent**: Gemini AI-powered keyword research agent that automatically discovers top-ranking keywords for Khatu Shyam searches, updates meta tags, and tracks trending keywords. Admin can trigger research from `/admin/seo-agent`. Keywords stored in PostgreSQL and dynamically loaded into SEO component.
  - Auto-schedule: Runs every 24 hours automatically when enabled (toggle in admin)
  - Competitor analysis: AI analyzes competitor keyword gaps
  - Page-specific SEO: Generates unique meta tags for each page (buses, hotels, cars, darshan, aarti, festivals)
  - SEO Score: 0-100 score with breakdown across 7 metrics
  - Ranking Tips: AI generates 5 actionable tips to improve Google ranking
  - Schema.org: HinduTemple, TravelAgency, BreadcrumbList, FAQPage structured data
  - Dynamic sitemap.xml and robots.txt
- **Partner Registration System**: Hotel and bus operators can register their businesses with GST number, GPS location, and optional video verification URL. Admins can review, approve, or reject submissions.

## External Dependencies

- **Authentication**: Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
- **AI**: Google Gemini API (`GOOGLE_API_KEY`).
- **Database**: Neon Serverless PostgreSQL (`DATABASE_URL`).
- **UI Libraries**: Radix UI, Shadcn UI, Embla Carousel, React Day Picker, CMDK, Vaul, Lucide React, React Icons.
- **Fonts**: Google Fonts (Inter, Noto Sans Devanagari, Roboto).
- **Development Tools**: Vite, ESBuild, TSX, PostCSS with Autoprefixer.
- **Asset Management**: Static images in `attached_assets/generated_images/`.
- **Messaging Platforms**: Meta WhatsApp Cloud API.
- **Google Services**: Google My Business API v4.