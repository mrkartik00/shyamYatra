import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Chat Message Schema (for API validation, not stored in DB)
export const chatMessageSchema = z.object({
  message: z.string().min(1, "Message cannot be empty").max(500, "Message too long (max 500 characters)"),
  context: z.string().optional(),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

// Bus Routes and Schedules
export const buses = pgTable("buses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  operatorName: text("operator_name").notNull(),
  busType: text("bus_type").notNull(),
  fromCity: text("from_city").notNull(),
  toCity: text("to_city").notNull(),
  departureTime: text("departure_time").notNull(),
  arrivalTime: text("arrival_time").notNull(),
  duration: text("duration").notNull(),
  fare: integer("fare").notNull(),
  totalSeats: integer("total_seats").notNull(),
  availableSeats: integer("available_seats").notNull(),
  amenities: text("amenities").array().notNull(),
  rating: integer("rating").notNull(),
  images: text("images").array().notNull().default(sql`'{}'::text[]`),
});

export const insertBusSchema = createInsertSchema(buses).omit({ id: true });
export type InsertBus = z.infer<typeof insertBusSchema>;
export type Bus = typeof buses.$inferSelect;

export const updateBusSchema = insertBusSchema.partial();
export type UpdateBus = z.infer<typeof updateBusSchema>;

// Hotels
export const hotels = pgTable("hotels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  location: text("location").notNull(),
  distanceFromTemple: text("distance_from_temple").notNull(),
  rating: integer("rating").notNull(),
  pricePerNight: integer("price_per_night").notNull(),
  roomTypes: text("room_types").array().notNull(),
  amenities: text("amenities").array().notNull(),
  images: text("images").array().notNull(),
  description: text("description").notNull(),
  totalRooms: integer("total_rooms").notNull(),
  availableRooms: integer("available_rooms").notNull(),
});

export const insertHotelSchema = createInsertSchema(hotels).omit({ id: true });
export type InsertHotel = z.infer<typeof insertHotelSchema>;
export type Hotel = typeof hotels.$inferSelect;

export const updateHotelSchema = insertHotelSchema.partial();
export type UpdateHotel = z.infer<typeof updateHotelSchema>;

// Bus Bookings
export const busBookings = pgTable("bus_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  busId: varchar("bus_id").notNull(),
  passengerName: text("passenger_name").notNull(),
  passengerEmail: text("passenger_email").notNull(),
  passengerPhone: text("passenger_phone").notNull(),
  numberOfSeats: integer("number_of_seats").notNull(),
  totalAmount: integer("total_amount").notNull(),
  travelDate: text("travel_date").notNull(),
  bookingDate: timestamp("booking_date").notNull().defaultNow(),
  status: text("status").notNull().default("pending"), // pending, confirmed, rejected
  paymentStatus: text("payment_status").notNull().default("pending"), // pending, paid, verified, failed
  utrNumber: text("utr_number"), // UPI Transaction Reference
  paymentScreenshot: text("payment_screenshot"), // Screenshot of payment confirmation
  bookingReference: text("booking_reference").notNull(),
});

export const insertBusBookingSchema = createInsertSchema(busBookings).omit({ 
  id: true, 
  userId: true,
  bookingDate: true,
  bookingReference: true 
});
export type InsertBusBooking = z.infer<typeof insertBusBookingSchema>;

// Server-side type with userId injected (not from client)
export type ServerBusBookingInput = InsertBusBooking & { userId: string };
export type BusBooking = typeof busBookings.$inferSelect;

// Hotel Bookings
export const hotelBookings = pgTable("hotel_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  hotelId: varchar("hotel_id").notNull(),
  guestName: text("guest_name").notNull(),
  guestEmail: text("guest_email").notNull(),
  guestPhone: text("guest_phone").notNull(),
  roomType: text("room_type").notNull(),
  numberOfRooms: integer("number_of_rooms").notNull(),
  checkInDate: text("check_in_date").notNull(),
  checkOutDate: text("check_out_date").notNull(),
  numberOfNights: integer("number_of_nights").notNull(),
  totalAmount: integer("total_amount").notNull(),
  bookingDate: timestamp("booking_date").notNull().defaultNow(),
  status: text("status").notNull().default("pending"), // pending, confirmed, rejected
  paymentStatus: text("payment_status").notNull().default("pending"), // pending, paid, verified, failed
  utrNumber: text("utr_number"), // UPI Transaction Reference
  paymentScreenshot: text("payment_screenshot"), // Screenshot of payment confirmation
  bookingReference: text("booking_reference").notNull(),
});

export const insertHotelBookingSchema = createInsertSchema(hotelBookings).omit({ 
  id: true, 
  userId: true,
  bookingDate: true,
  bookingReference: true 
});
export type InsertHotelBooking = z.infer<typeof insertHotelBookingSchema>;

// Server-side type with userId injected (not from client)
export type ServerHotelBookingInput = InsertHotelBooking & { userId: string };
export type HotelBooking = typeof hotelBookings.$inferSelect;

// Cars (Car Rentals)
export const cars = pgTable("cars", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  operatorName: text("operator_name").notNull(),
  carModel: text("car_model").notNull(),
  carType: text("car_type").notNull(), // sedan, suv, hatchback, tempo traveller
  seatingCapacity: integer("seating_capacity").notNull(),
  pricePerKm: integer("price_per_km").notNull(),
  baseFare: integer("base_fare").notNull(), // base fare for minimum distance
  acType: text("ac_type").notNull(), // AC, Non-AC
  fuelType: text("fuel_type").notNull(), // Petrol, Diesel, CNG
  driverIncluded: boolean("driver_included").notNull().default(true),
  features: text("features").array().notNull(),
  images: text("images").array().notNull().default(sql`'{}'::text[]`),
  rating: integer("rating").notNull().default(4),
  isAvailable: boolean("is_available").notNull().default(true),
});

export const insertCarSchema = createInsertSchema(cars).omit({ id: true });
export type InsertCar = z.infer<typeof insertCarSchema>;
export type Car = typeof cars.$inferSelect;

export const updateCarSchema = insertCarSchema.partial();
export type UpdateCar = z.infer<typeof updateCarSchema>;

// Car Bookings
export const carBookings = pgTable("car_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  carId: varchar("car_id").notNull(),
  passengerName: text("passenger_name").notNull(),
  passengerEmail: text("passenger_email").notNull(),
  passengerPhone: text("passenger_phone").notNull(),
  pickupLocation: text("pickup_location").notNull(),
  dropLocation: text("drop_location").notNull(),
  pickupDate: text("pickup_date").notNull(),
  pickupTime: text("pickup_time").notNull(),
  tripType: text("trip_type").notNull(), // one-way, round-trip
  returnDate: text("return_date"), // for round-trip
  estimatedKm: integer("estimated_km").notNull(),
  totalAmount: integer("total_amount").notNull(),
  bookingDate: timestamp("booking_date").notNull().defaultNow(),
  status: text("status").notNull().default("pending"), // pending, confirmed, rejected
  paymentStatus: text("payment_status").notNull().default("pending"), // pending, paid, verified, failed
  utrNumber: text("utr_number"), // UPI Transaction Reference
  paymentScreenshot: text("payment_screenshot"), // Screenshot of payment confirmation
  bookingReference: text("booking_reference").notNull(),
});

export const insertCarBookingSchema = createInsertSchema(carBookings).omit({ 
  id: true, 
  userId: true,
  bookingDate: true,
  bookingReference: true 
});
export type InsertCarBooking = z.infer<typeof insertCarBookingSchema>;

// Server-side type with userId injected (not from client)
export type ServerCarBookingInput = InsertCarBooking & { userId: string };
export type CarBooking = typeof carBookings.$inferSelect;

// Temple Information
export const templeInfo = pgTable("temple_info", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  order: integer("order").notNull(),
});

export const insertTempleInfoSchema = createInsertSchema(templeInfo).omit({ id: true });
export type InsertTempleInfo = z.infer<typeof insertTempleInfoSchema>;
export type TempleInfo = typeof templeInfo.$inferSelect;

export const updateTempleInfoSchema = insertTempleInfoSchema.partial();
export type UpdateTempleInfo = z.infer<typeof updateTempleInfoSchema>;

// Festivals
export const festivals = pgTable("festivals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  date: text("date").notNull(),
  description: text("description").notNull(),
  significance: text("significance").notNull(),
  isUpcoming: boolean("is_upcoming").notNull().default(true),
});

export const insertFestivalSchema = createInsertSchema(festivals).omit({ id: true });
export type InsertFestival = z.infer<typeof insertFestivalSchema>;
export type Festival = typeof festivals.$inferSelect;

export const updateFestivalSchema = insertFestivalSchema.partial();
export type UpdateFestival = z.infer<typeof updateFestivalSchema>;

// Darshan Timings
export const darshanTimings = pgTable("darshan_timings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  day: text("day").notNull(),
  morningOpen: text("morning_open").notNull(),
  morningClose: text("morning_close").notNull(),
  eveningOpen: text("evening_open").notNull(),
  eveningClose: text("evening_close").notNull(),
  specialNotes: text("special_notes"),
});

export const insertDarshanTimingSchema = createInsertSchema(darshanTimings).omit({ id: true });
export type InsertDarshanTiming = z.infer<typeof insertDarshanTimingSchema>;
export type DarshanTiming = typeof darshanTimings.$inferSelect;

export const updateDarshanTimingSchema = insertDarshanTimingSchema.partial();
export type UpdateDarshanTiming = z.infer<typeof updateDarshanTimingSchema>;

// Aarti Schedule
export const aartiSchedule = pgTable("aarti_schedule", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  winterTime: text("winter_time").notNull(),
  summerTime: text("summer_time").notNull(),
  description: text("description").notNull(),
  order: integer("order").notNull(),
});

export const insertAartiScheduleSchema = createInsertSchema(aartiSchedule).omit({ id: true });
export type InsertAartiSchedule = z.infer<typeof insertAartiScheduleSchema>;
export type AartiSchedule = typeof aartiSchedule.$inferSelect;

export const updateAartiScheduleSchema = insertAartiScheduleSchema.partial();
export type UpdateAartiSchedule = z.infer<typeof updateAartiScheduleSchema>;

// Partner Registration (Hotels, Buses & Cars) - Stored in Supabase
export const partnerRegistrations = pgTable("partner_registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(), // Supabase auth user ID
  businessType: text("business_type").notNull(), // 'hotel', 'bus', or 'car_rental'
  businessName: text("business_name").notNull(),
  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone").notNull(),
  ownerEmail: text("owner_email"),
  gstNumber: text("gst_number"),
  businessAddress: text("business_address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  pincode: text("pincode").notNull(),
  latitude: text("latitude").notNull(),
  longitude: text("longitude").notNull(),
  videoUrl: text("video_url"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  adminNotes: text("admin_notes"),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export const insertPartnerRegistrationSchema = createInsertSchema(partnerRegistrations).omit({ 
  id: true, 
  userId: true, // Injected from auth context, not from client
  status: true,
  adminNotes: true,
  submittedAt: true,
  reviewedAt: true 
});
export type InsertPartnerRegistration = z.infer<typeof insertPartnerRegistrationSchema>;

// Server-side type with userId injected (not from client)
export type ServerPartnerRegistrationInput = InsertPartnerRegistration & { userId: string };
export type PartnerRegistration = typeof partnerRegistrations.$inferSelect;

export const updatePartnerRegistrationSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]),
  adminNotes: z.string().optional(),
});
export type UpdatePartnerRegistration = z.infer<typeof updatePartnerRegistrationSchema>;

// Daily Photos Gallery (Admin uploads daily Shyam Baba photos)
export const dailyPhotos = pgTable("daily_photos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  imageUrl: text("image_url").notNull(),
  caption: text("caption"),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
  isActive: boolean("is_active").notNull().default(true),
  order: integer("order").notNull().default(0),
});

export const insertDailyPhotoSchema = createInsertSchema(dailyPhotos).omit({ id: true, uploadedAt: true });
export type InsertDailyPhoto = z.infer<typeof insertDailyPhotoSchema>;
export type DailyPhoto = typeof dailyPhotos.$inferSelect;

export const updateDailyPhotoSchema = insertDailyPhotoSchema.partial();
export type UpdateDailyPhoto = z.infer<typeof updateDailyPhotoSchema>;

// SEO Keywords (AI-discovered keywords for Google ranking)
export const seoKeywords = pgTable("seo_keywords", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  keyword: text("keyword").notNull(),
  keywordHindi: text("keyword_hindi"),
  searchVolume: text("search_volume").notNull().default("medium"),
  category: text("category").notNull().default("general"),
  priority: integer("priority").notNull().default(5),
  isActive: boolean("is_active").notNull().default(true),
  source: text("source").notNull().default("gemini"),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const insertSeoKeywordSchema = createInsertSchema(seoKeywords).omit({ id: true, lastUpdated: true });
export type InsertSeoKeyword = z.infer<typeof insertSeoKeywordSchema>;
export type SeoKeyword = typeof seoKeywords.$inferSelect;

// SEO Agent Log (tracks when agent ran and what it updated)
export const seoAgentLog = pgTable("seo_agent_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  action: text("action").notNull(),
  keywordsFound: integer("keywords_found").notNull().default(0),
  metaUpdated: boolean("meta_updated").notNull().default(false),
  details: text("details"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSeoAgentLogSchema = createInsertSchema(seoAgentLog).omit({ id: true, createdAt: true });
export type InsertSeoAgentLog = z.infer<typeof insertSeoAgentLogSchema>;
export type SeoAgentLog = typeof seoAgentLog.$inferSelect;

// Parking Areas
export const parkingAreas = pgTable("parking_areas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  nameHi: text("name_hi").notNull(),
  route: text("route").notNull(),
  routeHi: text("route_hi").notNull(),
  status: text("status").notNull().default("active"),
  spotsLeft: integer("spots_left").notNull().default(0),
  qrImageUrl: text("qr_image_url"),
  mapUrl: text("map_url").notNull(),
  bgColor: text("bg_color").notNull().default("yellow"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertParkingAreaSchema = createInsertSchema(parkingAreas).omit({ id: true });
export type InsertParkingArea = z.infer<typeof insertParkingAreaSchema>;
export type ParkingArea = typeof parkingAreas.$inferSelect;

export const updateParkingAreaSchema = insertParkingAreaSchema.partial();
export type UpdateParkingArea = z.infer<typeof updateParkingAreaSchema>;

// Site Settings (for UPI QR code, UPI ID, etc.)
export const siteSettings = pgTable("site_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertSiteSettingSchema = createInsertSchema(siteSettings).omit({ id: true, updatedAt: true });
export type InsertSiteSetting = z.infer<typeof insertSiteSettingSchema>;
export type SiteSetting = typeof siteSettings.$inferSelect;
