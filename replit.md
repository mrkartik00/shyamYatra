# Khatu Shyam Ji Mandir - Spiritual Travel Platform

## Overview

This is a full-stack spiritual travel booking platform branded as **"Khatu Shyam Ji Mandir" (खातू श्याम जी मंदिर)** for devotees of Khatu Shyam Ji Temple. The application features a **basuri (flute) logo** representing Lord Krishna's divine instrument, symbolizing the spiritual journey. The platform enables devotees to plan their pilgrimage by providing comprehensive services including temple information (darshan timings, aarti schedules, festivals), bus ticket bookings, and hotel accommodations near the temple. The platform combines modern travel booking functionality with spiritual authenticity, drawing design inspiration from MakeMyTrip's user interface and Iskcon.org's spiritual aesthetic.

**NAP Consistency (Name, Address, Phone):**
- **Business Name:** Khatu Shyam Ji Mandir (consistent across entire website and Google Business Profile)
- **Phone:** +91 9649098116 (displayed in footer, hero section, contact sections, and schema markup)
- **Address:** Khatu, Sikar, Rajasthan (consistent across all pages and structured data)
- All pages use Schema.org structured data with consistent NAP information for SEO and local search optimization

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing instead of React Router

**UI Component System**
- Shadcn UI component library (New York style variant) with Radix UI primitives for accessible, unstyled components
- Tailwind CSS for utility-first styling with custom design tokens
- Class Variance Authority (CVA) for component variant management
- Custom spiritual color palette: Primary saffron (#FF6B35), temple brown (#8B4513), golden accents (#FFD700), cream backgrounds (#FFF8DC)

**Typography Strategy**
- Multi-script support: Inter for English UI, Noto Sans Devanagari for Hindi/sacred text
- Google Fonts integration for web font loading
- Font hierarchy configured for temple names, section headers, and body content

**State Management**
- TanStack Query (React Query) for server state management, caching, and API synchronization
- React Context API for authentication state (AuthContext)
- Local component state with React hooks

**Authentication Flow**
- Supabase integration for authentication services
- Multi-provider support: Google OAuth and phone OTP authentication
- **Phone OTP UX Enhancement**: Login page displays locked +91 prefix, user enters 10 digits only
- Phone number validation: Strips non-numeric characters, limits to 10 digits, formats to E.164 (+91XXXXXXXXXX)
- Session persistence with automatic token refresh
- Server-side JWT verification via Supabase admin client
- Admin role checking via Supabase app_metadata (server-controlled, prevents privilege escalation)
- All API requests include Authorization Bearer token from frontend

**SEO Implementation**
- React Helmet Async for dynamic page-level SEO meta tags
- Comprehensive HTML meta tags: title, description, keywords, canonical URLs
- Open Graph (OG) tags for social media sharing (Facebook, WhatsApp)
- Twitter Card tags for Twitter sharing optimization
- Schema.org structured data (JSON-LD) for HinduTemple entity
- Multilingual support: lang="hi" with Hindi and English keywords
- robots.txt file with admin and API routes disallowed
- XML sitemap (sitemap.xml) with priority and changefreq settings
- Mobile-optimized meta tags (theme-color, apple-mobile-web-app)
- Reusable SEO component for all pages with consistent metadata
- Page-specific meta descriptions for Home, Buses, Hotels, and Login pages
- Canonical URLs to prevent duplicate content issues

### Backend Architecture

**Server Framework**
- Express.js for HTTP server and API routing
- TypeScript for type safety across backend code
- Custom middleware for request logging and JSON parsing with raw body preservation

**API Design Pattern**
- RESTful API endpoints organized by resource:
  - `/api/buses` - Bus search, listings (public)
  - `/api/hotels` - Hotel search, listings (public)
  - `/api/bus-bookings` - Bus reservation management (authenticated, user-scoped)
  - `/api/hotel-bookings` - Hotel reservation management (authenticated, user-scoped)
  - `/api/temple-info` - Temple information by category (public)
  - `/api/festivals` - Festival listings (public)
  - `/api/darshan-timings` - Darshan schedule information (public)
  - `/api/aarti-schedules` - Aarti timing information (public)
  - `/api/chat` - AI chatbot endpoint with Google Gemini (public, rate-limited)
  - `/api/admin/*` - All admin CRUD operations (authenticated + admin-only)

**AI Chatbot Integration**
- Google Gemini 2.5-flash model for natural language Q&A about temple information
- Rate limiting: 5 requests per minute per IP address (in-memory Map-based)
- Input validation: Zod schema with 500 character maximum
- **Security Features:**
  - Topic validation: Only temple-related questions allowed
  - Prompt injection prevention: Detects and blocks malicious patterns
  - Input sanitization: Removes HTML tags and special characters
  - Output filtering: Prevents system information leakage
  - Response length limiting: Max 800 characters
  - Keyword-based topic filtering with allowed/forbidden patterns
- Temple-specific knowledge base with strict scope limitation
- Simplified response handling using Gemini blueprint pattern
- Environment variable required: `GOOGLE_API_KEY` (get from https://aistudio.google.com/apikey)

**Google Business Profile Review Agent**
- Automated review reply system for Google Maps reviews
- Integration with Google My Business API v4
- AI-powered reply generation using Gemini for spiritual, professional responses
- Admin-only access (requires authentication)
- API Endpoints:
  - `GET /api/admin/google-reviews` - List all reviews
  - `GET /api/admin/google-reviews/:reviewId` - Get single review
  - `POST /api/admin/google-reviews/:reviewId/generate-reply` - Preview AI reply
  - `POST /api/admin/google-reviews/:reviewId/reply` - Post custom reply
  - `POST /api/admin/google-reviews/:reviewId/auto-reply` - Auto-reply with AI
  - `DELETE /api/admin/google-reviews/:reviewId/reply` - Delete reply
  - `POST /api/admin/google-reviews/batch-auto-reply` - Batch auto-reply all unreplied reviews
- Environment variables required:
  - `GOOGLE_OAUTH_CLIENT_ID` - OAuth client ID from Google Cloud Console
  - `GOOGLE_OAUTH_CLIENT_SECRET` - OAuth client secret
  - `GOOGLE_OAUTH_REFRESH_TOKEN` - OAuth refresh token (requires manual authorization)
  - `GOOGLE_BUSINESS_ACCOUNT_ID` - Google Business Profile account ID
  - `GOOGLE_BUSINESS_LOCATION_ID` - Business location ID
- AI Reply Features:
  - Starts with "Jai Shri Shyam!" greeting
  - Positive reviews: Gratitude + invitation to revisit
  - Negative reviews: Apology + commitment to improve
  - Includes contact number for concerns
  - 50-150 words optimal length

**Data Validation**
- Zod schemas for runtime type validation on all API inputs
- Drizzle-Zod integration for automatic schema generation from database models
- Separate insert and update schemas for different operation contexts

**Development Environment**
- Vite middleware integration for seamless development with HMR
- Conditional Replit plugin loading for deployment platform features
- Environment-aware serving (development vs. production builds)

### Database Architecture

**ORM & Schema Management**
- Drizzle ORM for type-safe database queries and migrations
- PostgreSQL as the primary relational database (via Neon serverless driver)
- Schema-first development with TypeScript inference

**Data Models**
- **Buses**: Operator details, routes (from/to cities), schedules, pricing, seat availability, amenities, ratings
- **Hotels**: Property information, location, distance from temple, room types, pricing, amenities, availability
- **Bus Bookings**: userId (server-set), passenger details, seat selection, booking references, payment status
- **Hotel Bookings**: userId (server-set), guest information, room selection, check-in/out dates, booking status
- **Temple Info**: Categorized content (darshan timings, rules, history, facilities)
- **Festivals**: Upcoming events with dates, descriptions, and special arrangements
- **Aarti Schedule**: 5 daily aartis (Mangala, Shringar, Bhog, Sandhya, Shayan) with seasonal timings - separate winter (शीतकालीन) and summer (ग्रीष्मकालीन) schedules
- **Darshan Timings**: Daily schedule information

**Storage Layer**
- Abstract storage interface (IStorage) for potential future database swaps
- CRUD operations encapsulated in storage service
- Support for search queries (date-based bus/hotel availability)

### Design System

**Spiritual Theming**
- Custom CSS variables for light/dark mode support
- Elevation system with hover and active states for interactive elements
- Border treatments and shadow primitives (shadow-2xs, shadow-xs)
- Custom border colors for spiritual aesthetic (sacred red, golden accents)

**Responsive Layout**
- Mobile-first approach with Tailwind breakpoints
- Consistent spacing system (2, 4, 6, 8, 12, 16 units)
- Container strategy: full-width heroes, max-w-7xl content, constrained forms
- Hero section at 65vh with background images and gradient overlays

**Component Patterns**
- Card-based layouts for information display
- Badge components for status indicators
- Accessible form controls with proper labeling
- Toast notifications for user feedback
- Sidebar navigation for admin interface
- **Floating Buttons**: Always visible with position fixed (z-9999)
  - **AI Chatbot**: Saffron orange button at bottom 20px, right 20px (64px size)
  - **WhatsApp**: Green button at bottom 90px, right 20px (64px size)
- **Chatbot Dialog UI**: 
  - Mobile: Full-screen dialog with touch-optimized spacing and larger input area (min-h-80px)
  - Desktop: 500px width x 600px height fixed size
  - Auto-scroll to new messages with smooth animation
  - Auto-focus textarea on dialog open
  - Character counter (500 max) and loading states on send button
  - Responsive padding and font sizes (text-base for better mobile readability)
  - Message bubbles with max-width constraints (85% mobile, 80% desktop)
- **Navigation**: wouter Link integration with Radix UI asChild pattern for accessible routing

### Admin Interface

**Access Control**
- Role-based access restricted to admin email: **ajaysamota500@gmail.com**
- Frontend: Email-based admin check in AuthContext for UI visibility
- Backend: Supabase app_metadata.isAdmin flag for secure API authorization
- Protected routes with loading states and access denied screens
- Sidebar navigation for administrative sections
- Admin panel accessible only via direct URL: /admin (no public links)

**Admin Capabilities**
- Dashboard overview of bookings and system status
- CRUD interfaces for buses and hotels
- Temple information content management
- Booking management and oversight

## External Dependencies

**Authentication & User Management**
- Supabase: Provides OAuth (Google) and phone OTP authentication, session management
- Environment variables required: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`

**AI & Natural Language Processing**
- Google Gemini API: Powers the AI chatbot for temple information Q&A
- Model: gemini-2.5-flash for fast, accurate responses
- @google/genai SDK for API integration (using blueprint:javascript_gemini pattern)
- Environment variable required: `GOOGLE_API_KEY` (get from https://aistudio.google.com/apikey)

**Database Infrastructure**
- Neon Serverless PostgreSQL: Cloud-hosted database with serverless drivers
- Environment variable required: `DATABASE_URL`
- Drizzle Kit for migrations (stored in `/migrations` directory)

**UI Component Libraries**
- Radix UI: 20+ primitive components (accordion, dialog, dropdown, select, etc.)
- Embla Carousel: For image carousels
- React Day Picker: Calendar component for date selection
- CMDK: Command menu component
- Vaul: Drawer component for mobile interfaces

**Developer Tools**
- Replit-specific plugins for development banner and cartographer (conditional loading)
- Runtime error modal overlay for development

**Asset Management**
- Static images stored in `attached_assets/generated_images/` directory
- Vite alias configuration for `@assets` path resolution
- Temple photos, hotel images, bus images, and festival imagery

**Fonts & Icons**
- Google Fonts: Inter, Noto Sans Devanagari, Roboto
- Lucide React: Icon library for UI elements
- React Icons: Additional icon support (Google logo)

**Build & Development**
- ESBuild: Server bundle compilation for production
- TSX: TypeScript execution for development server
- PostCSS with Autoprefixer: CSS processing pipeline