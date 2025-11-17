# Design Guidelines: Khatu Shyam Ji Mandir Spiritual Travel Platform

## Design Approach
**Reference-Based Strategy**: Drawing inspiration from MakeMyTrip's intuitive booking interface combined with Iskcon.org's spiritual authenticity. This dual-reference approach balances modern travel booking UX with traditional temple portal aesthetics.

**Color Palette** (User-Specified):
The user has provided a complete spiritual color system: Primary #FF6B35 (saffron), Secondary #8B4513 (temple brown), Accent #FFD700 (golden), Background #FFF8DC (cream), Text #2F4F4F (dark slate), Sacred #DC143C (deep red).

## Typography System

**Font Families**:
- Primary (English): Inter for UI elements, forms, and booking interfaces
- Supporting (English): Roboto for body text and content
- Sacred (Hindi/Devanagari): Noto Sans Devanagari or Poppins Devanagari for temple names, prayers, and Hindi content

**Hierarchy**:
- H1 (Hero/Temple Name): 3xl to 5xl, bold, mix of Devanagari + English
- H2 (Section Headers): 2xl to 3xl, semibold
- H3 (Card Titles): xl, semibold
- Body: base to lg, regular
- Captions (Timings/Details): sm, medium

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-4 to p-8
- Section spacing: py-12 to py-20 (mobile to desktop)
- Card gaps: gap-6 to gap-8
- Form fields: space-y-4

**Container Strategy**:
- Full-width hero and booking sections
- Content sections: max-w-7xl centered
- Forms and cards: max-w-md to max-w-2xl as appropriate

## Page Structure & Sections

### Hero Section (80vh)
**Large background image**: Khatu Shyam Ji temple facade at golden hour, devotees in prayer
- Overlay with semi-transparent gradient
- Centered content: Temple name in large Devanagari script with English subtitle
- Primary CTA: "Plan Your Darshan" with blurred background button
- Secondary info: Next major festival date + Quick contact (9649098116)

### Temple Information Dashboard (Multi-Column Grid)
**3-column desktop layout** (stacks to single column on mobile):
- Darshan Timings card with icon
- Today's Aarti Schedule card
- Upcoming Festivals card
Each card features lotus motif accent and sacred red borders

### Booking Hub Section
**Tabbed Interface** (MakeMyTrip-inspired):
- Tab 1: Bus Booking - Route selector, date picker, passenger count
- Tab 2: Hotel Booking - Location, check-in/out dates, rooms/guests
- Form layout: 2-column grid on desktop, single column mobile
- Large "Search Availability" CTA button

### Temple History & Significance (Full-width)
**2-column layout**: 
- Left: Rich text content with traditional Devanagari headers
- Right: Image gallery (temple architecture, deity images)
- Background: Subtle cream with decorative border pattern

### Visitor Guidelines & Prayer Resources (Card Grid)
**4-column grid** (responsive: 2 cols tablet, 1 col mobile):
- Dress code card
- Photography rules
- Prasad information
- Special darshan booking
Each with icon, title, and concise description

### Contact & Booking Support (Split Layout)
**Prominent display of 9649098116**:
- Left column: Large click-to-call phone number with WhatsApp integration
- Right column: Contact form (Name, Email, Message fields)
- Office hours and response time indicators
- Alternative contact methods (email, social media)

### Footer (Comprehensive)
**4-column layout**:
- Column 1: Temple quick links (History, Timings, Festivals)
- Column 2: Booking services (Bus, Hotels, Packages)
- Column 3: Devotee resources (Prayer times, Guidelines, FAQs)
- Column 4: Newsletter signup + Social media icons
- Bottom bar: Trust indicators, secure payment badges, copyright

## Component Library

**Cards**: Rounded-xl borders, shadow-md, lotus corner accents, hover lift effect (translate-y-1)

**Buttons**: 
- Primary: Solid saffron with golden accent on hover
- Secondary: Outlined with temple brown
- Buttons on images: Backdrop blur (backdrop-blur-md) with semi-transparent backgrounds

**Forms**: Clean inputs with subtle temple brown borders, golden focus states, generous padding (p-3)

**Navigation**: Sticky header with temple logo left, main links center, contact CTA right

## Decorative Elements

**Traditional Motifs**:
- Lotus flower dividers between sections
- Paisley pattern subtle backgrounds in cream sections
- Om symbol or temple silhouette watermarks
- Decorative borders on sacred content cards

**Icons**: Use Heroicons for UI elements, supplement with custom lotus, temple bell, and prayer icon SVGs

## Images

**Required Photography**:
1. **Hero**: Khatu Shyam Ji temple main entrance, golden hour lighting
2. **Temple Gallery**: Multiple views of temple architecture, deity darshan
3. **Devotee Experience**: Pilgrims in prayer, aarti ceremony (respectful, authentic)
4. **Travel Context**: Buses, nearby accommodations, local area
5. **Festival Highlights**: Major celebrations and special occasions

**Image Treatment**: Warm color grading, soft vignettes, respectful framing

## Critical UX Elements

- **Booking Flow Clarity**: Step indicators for multi-step booking (1. Select → 2. Details → 3. Payment → 4. Confirm)
- **Contact Visibility**: Phone number appears in header, hero, contact section, and footer
- **Mobile-First Booking**: Touch-friendly date pickers, easy form inputs
- **Trust Signals**: Secure payment badges, customer testimonials, verified hotel partner logos

This platform seamlessly merges spiritual reverence with modern travel convenience, creating a comprehensive devotee experience.