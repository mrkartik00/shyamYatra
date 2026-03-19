import type { Express, RequestHandler } from "express";
import { createServer, type Server } from "http";
import rateLimit from "express-rate-limit";
import { storage } from "./storage";
import { requireAuth, requireAdmin, type AuthRequest } from "./middleware/auth";
import { 
  insertBusBookingSchema, 
  insertHotelBookingSchema,
  insertCarBookingSchema,
  insertBusSchema,
  updateBusSchema,
  insertHotelSchema,
  updateHotelSchema,
  insertCarSchema,
  updateCarSchema,
  insertTempleInfoSchema,
  updateTempleInfoSchema,
  insertFestivalSchema,
  updateFestivalSchema,
  insertDarshanTimingSchema,
  updateDarshanTimingSchema,
  insertAartiScheduleSchema,
  updateAartiScheduleSchema,
  chatMessageSchema,
  insertPartnerRegistrationSchema,
  updatePartnerRegistrationSchema,
  insertDailyPhotoSchema,
  updateDailyPhotoSchema,
  insertParkingAreaSchema,
  updateParkingAreaSchema,
} from "@shared/schema";
import { generateChatResponse } from "./lib/chatService";
import { googleBusinessService } from "./lib/googleBusinessService";
import { whatsappService } from "./lib/whatsappService";
import { fetchFestivalsFromGemini } from "./lib/festivalService";
import { runSeoAgent, getKeywordsForMeta, getPageSeo, getSeoScore, startAutoSchedule, stopAutoSchedule, getAutoScheduleStatus } from "./lib/seoAgentService";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";

// Google OAuth configuration for Business Profile API
const GOOGLE_OAUTH_SCOPES = [
  'https://www.googleapis.com/auth/business.manage'
];

import crypto from 'crypto';
const oauthStateStore = new Map<string, number>();

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function registerRoutes(app: Express): Promise<Server> {
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { error: "Too many requests, please try again later" },
    standardHeaders: true,
    legacyHeaders: false,
  });

  const bookingLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { error: "Too many booking requests, please try again later" },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use("/api/", apiLimiter as any);
  app.use("/api/bus-bookings", bookingLimiter as any);
  app.use("/api/hotel-bookings", bookingLimiter as any);
  app.use("/api/car-bookings", bookingLimiter as any);

  // Register Object Storage routes for file uploads
  registerObjectStorageRoutes(app);

  // Restore SEO auto-schedule from settings on startup
  (async () => {
    try {
      const autoEnabled = await storage.getSetting("seo_auto_schedule");
      if (autoEnabled === "true") {
        const intervalStr = await storage.getSetting("seo_auto_interval");
        const hours = parseInt(intervalStr || "24", 10);
        startAutoSchedule(hours);
        console.log(`[SEO Agent] Restored auto-schedule: every ${hours} hours`);
      }
    } catch {}
  })();

  // Bus Routes
  app.get("/api/buses", async (req, res) => {
    try {
      const { from, to, date } = req.query;
      
      if (from && to && date) {
        const buses = await storage.searchBuses(
          from as string, 
          to as string, 
          date as string
        );
        return res.json(buses);
      }
      
      const buses = await storage.getAllBuses();
      res.json(buses);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching buses: " + error.message });
    }
  });

  app.get("/api/buses/:id", async (req, res) => {
    try {
      const bus = await storage.getBusById(req.params.id);
      if (!bus) {
        return res.status(404).json({ message: "Bus not found" });
      }
      res.json(bus);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching bus: " + error.message });
    }
  });

  // Hotel Routes
  app.get("/api/hotels", async (req, res) => {
    try {
      const { checkIn, checkOut } = req.query;
      
      if (checkIn && checkOut) {
        const hotels = await storage.searchHotels(
          checkIn as string, 
          checkOut as string
        );
        return res.json(hotels);
      }
      
      const hotels = await storage.getAllHotels();
      res.json(hotels);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching hotels: " + error.message });
    }
  });

  app.get("/api/hotels/:id", async (req, res) => {
    try {
      const hotel = await storage.getHotelById(req.params.id);
      if (!hotel) {
        return res.status(404).json({ message: "Hotel not found" });
      }
      res.json(hotel);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching hotel: " + error.message });
    }
  });

  // Bus Booking Routes
  app.post("/api/bus-bookings", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertBusBookingSchema.parse(req.body);
      const booking = await storage.createBusBooking({
        ...validatedData,
        userId: req.user!.id
      });
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating bus booking: " + error.message });
    }
  });

  app.get("/api/bus-bookings", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const bookings = await storage.getBusBookingsByUserId(req.user!.id);
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching bus bookings: " + error.message });
    }
  });

  app.get("/api/bus-bookings/:id", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const booking = await storage.getBusBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      if (booking.userId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }
      res.json(booking);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching booking: " + error.message });
    }
  });

  // Hotel Booking Routes
  app.post("/api/hotel-bookings", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertHotelBookingSchema.parse(req.body);
      const booking = await storage.createHotelBooking({
        ...validatedData,
        userId: req.user!.id
      });
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating hotel booking: " + error.message });
    }
  });

  app.get("/api/hotel-bookings", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const bookings = req.user!.isAdmin 
        ? await storage.getAllHotelBookings()
        : await storage.getHotelBookingsByUserId(req.user!.id);
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching hotel bookings: " + error.message });
    }
  });

  app.get("/api/hotel-bookings/:id", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const booking = await storage.getHotelBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      if (booking.userId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }
      res.json(booking);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching booking: " + error.message });
    }
  });

  // Helper function to validate payment screenshot URL
  const validateScreenshotUrl = (url: string | undefined): boolean => {
    if (!url) return true;
    if (!url.startsWith('/objects/')) {
      return false;
    }
    const decoded = decodeURIComponent(url);
    if (decoded.includes('..') || decoded.includes('//') || decoded.includes('\0')) {
      return false;
    }
    return true;
  };

  // Protected endpoint for payment screenshot upload (requires authentication)
  const objectStorageService = new ObjectStorageService();
  
  app.post("/api/payment-screenshot/request-url", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const { name, size, contentType, bookingId, bookingType } = req.body;

      if (!name) {
        return res.status(400).json({ error: "Missing required field: name" });
      }

      // Validate file type (images only)
      if (!contentType || !contentType.startsWith('image/')) {
        return res.status(400).json({ error: "Only image files are allowed" });
      }

      // Validate file size (max 5MB)
      if (size && size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "File size must be under 5MB" });
      }

      // Verify the user owns the booking they're uploading for
      if (bookingId && bookingType) {
        const booking = bookingType === 'bus' 
          ? await storage.getBusBookingById(bookingId)
          : await storage.getHotelBookingById(bookingId);
        
        if (!booking) {
          return res.status(404).json({ error: "Booking not found" });
        }
        
        if (booking.userId !== req.user!.id) {
          return res.status(403).json({ error: "Not authorized to upload for this booking" });
        }
      }

      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);

      res.json({
        uploadURL,
        objectPath,
        metadata: { name, size, contentType },
      });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });

  // Payment Routes - Bus Booking UTR submission
  app.post("/api/bus-bookings/:id/payment", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const { utrNumber, paymentScreenshot } = req.body;
      
      if (!utrNumber || utrNumber.length < 10) {
        return res.status(400).json({ message: "Valid UTR number is required (min 10 digits)" });
      }

      // Validate screenshot URL if provided
      if (!validateScreenshotUrl(paymentScreenshot)) {
        return res.status(400).json({ message: "Invalid payment screenshot URL" });
      }

      const booking = await storage.getBusBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      if (booking.userId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Check if UTR is already used
      const isUsed = await storage.isUTRUsed(utrNumber);
      if (isUsed) {
        return res.status(400).json({ message: "This UTR number has already been used for another booking" });
      }

      const updated = await storage.updateBusBookingPayment(req.params.id, utrNumber, paymentScreenshot);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: "Error submitting payment: " + error.message });
    }
  });

  // Payment Routes - Hotel Booking UTR submission
  app.post("/api/hotel-bookings/:id/payment", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const { utrNumber, paymentScreenshot } = req.body;
      
      if (!utrNumber || utrNumber.length < 10) {
        return res.status(400).json({ message: "Valid UTR number is required (min 10 digits)" });
      }

      // Validate screenshot URL if provided
      if (!validateScreenshotUrl(paymentScreenshot)) {
        return res.status(400).json({ message: "Invalid payment screenshot URL" });
      }

      const booking = await storage.getHotelBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      if (booking.userId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Check if UTR is already used
      const isUsed = await storage.isUTRUsed(utrNumber);
      if (isUsed) {
        return res.status(400).json({ message: "This UTR number has already been used for another booking" });
      }

      const updated = await storage.updateHotelBookingPayment(req.params.id, utrNumber, paymentScreenshot);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: "Error submitting payment: " + error.message });
    }
  });

  // Admin - Confirm/Reject Bus Booking
  app.patch("/api/bus-bookings/:id/status", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const { status, paymentStatus } = req.body;
      const updated = await storage.updateBusBookingStatus(req.params.id, status, paymentStatus);
      if (!updated) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: "Error updating booking: " + error.message });
    }
  });

  // Admin - Confirm/Reject Hotel Booking
  app.patch("/api/hotel-bookings/:id/status", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const { status, paymentStatus } = req.body;
      const updated = await storage.updateHotelBookingStatus(req.params.id, status, paymentStatus);
      if (!updated) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: "Error updating booking: " + error.message });
    }
  });

  // Cars
  app.get("/api/cars", async (req, res) => {
    try {
      const cars = await storage.getAvailableCars();
      res.json(cars);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching cars: " + error.message });
    }
  });

  app.get("/api/cars/:id", async (req, res) => {
    try {
      const car = await storage.getCarById(req.params.id);
      if (!car) {
        return res.status(404).json({ message: "Car not found" });
      }
      res.json(car);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching car: " + error.message });
    }
  });

  // Car Bookings
  app.post("/api/car-bookings", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertCarBookingSchema.parse(req.body);
      const booking = await storage.createCarBooking({
        ...validatedData,
        userId: req.user!.id
      });
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating car booking: " + error.message });
    }
  });

  app.get("/api/car-bookings", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const bookings = req.user!.isAdmin 
        ? await storage.getAllCarBookings()
        : await storage.getCarBookingsByUserId(req.user!.id);
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching car bookings: " + error.message });
    }
  });

  app.get("/api/car-bookings/:id", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const booking = await storage.getCarBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      if (booking.userId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }
      res.json(booking);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching booking: " + error.message });
    }
  });

  app.post("/api/car-bookings/:id/payment", requireAuth as any, async (req: AuthRequest, res) => {
    try {
      const { utrNumber, paymentScreenshot } = req.body;
      
      if (!utrNumber || utrNumber.length < 10) {
        return res.status(400).json({ message: "Valid UTR number is required (min 10 digits)" });
      }

      if (!validateScreenshotUrl(paymentScreenshot)) {
        return res.status(400).json({ message: "Invalid payment screenshot URL" });
      }

      const booking = await storage.getCarBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      if (booking.userId !== req.user!.id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const isUsed = await storage.isUTRUsed(utrNumber);
      if (isUsed) {
        return res.status(400).json({ message: "This UTR number has already been used for another booking" });
      }

      const updated = await storage.updateCarBookingPayment(req.params.id, utrNumber, paymentScreenshot);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: "Error submitting payment: " + error.message });
    }
  });

  // Admin - Confirm/Reject Car Booking
  app.patch("/api/car-bookings/:id/status", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const { status, paymentStatus } = req.body;
      const updated = await storage.updateCarBookingStatus(req.params.id, status, paymentStatus);
      if (!updated) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: "Error updating booking: " + error.message });
    }
  });

  // Admin - Get all bookings (pending for verification)
  app.get("/api/admin/pending-bookings", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const busBookings = await storage.getAllBusBookings();
      const hotelBookings = await storage.getAllHotelBookings();
      const carBookings = await storage.getAllCarBookings();
      
      const pendingBus = busBookings.filter(b => b.status === "pending" || b.paymentStatus === "paid");
      const pendingHotel = hotelBookings.filter(b => b.status === "pending" || b.paymentStatus === "paid");
      const pendingCar = carBookings.filter(b => b.status === "pending" || b.paymentStatus === "paid");
      
      res.json({ busBookings: pendingBus, hotelBookings: pendingHotel, carBookings: pendingCar });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching pending bookings: " + error.message });
    }
  });

  // Site Settings Routes (Public - for payment page)
  app.get("/api/settings/payment", async (req, res) => {
    try {
      const upiId = await storage.getSetting("upi_id") || "ajaysamota500@oksbi";
      const upiQrCode = await storage.getSetting("upi_qr_code") || null;
      res.json({ upiId, upiQrCode });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching payment settings: " + error.message });
    }
  });

  // Admin - Update Payment Settings
  app.post("/api/admin/settings/payment", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const { upiId, upiQrCode } = req.body;
      
      if (upiId) {
        await storage.setSetting("upi_id", upiId);
      }
      if (upiQrCode) {
        await storage.setSetting("upi_qr_code", upiQrCode);
      }
      
      res.json({ success: true, message: "Payment settings updated" });
    } catch (error: any) {
      res.status(500).json({ message: "Error updating payment settings: " + error.message });
    }
  });

  // Temple Information Routes
  app.get("/api/temple-info", async (req, res) => {
    try {
      const { category } = req.query;
      
      if (category) {
        const info = await storage.getTempleInfoByCategory(category as string);
        return res.json(info);
      }
      
      const info = await storage.getAllTempleInfo();
      res.json(info);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching temple info: " + error.message });
    }
  });

  // Festival Routes
  app.get("/api/festivals", async (req, res) => {
    try {
      const { upcoming } = req.query;
      
      if (upcoming === 'true') {
        const festivals = await storage.getUpcomingFestivals();
        return res.json(festivals);
      }
      
      const festivals = await storage.getAllFestivals();
      res.json(festivals);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching festivals: " + error.message });
    }
  });

  // Darshan Timings Routes
  app.get("/api/darshan-timings", async (req, res) => {
    try {
      const timings = await storage.getAllDarshanTimings();
      res.json(timings);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching darshan timings: " + error.message });
    }
  });

  // Aarti Schedule Routes
  app.get("/api/aarti-schedule", async (req, res) => {
    try {
      const schedule = await storage.getAllAartiSchedule();
      res.json(schedule);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching aarti schedule: " + error.message });
    }
  });

  // Parking Areas (Public)
  app.get("/api/parking", async (req, res) => {
    try {
      const areas = await storage.getAllParkingAreas();
      res.json(areas);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching parking areas: " + error.message });
    }
  });

  // Daily Photos Routes (Public - Active photos only)
  app.get("/api/daily-photos", async (req, res) => {
    try {
      const photos = await storage.getActiveDailyPhotos();
      res.json(photos);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching daily photos: " + error.message });
    }
  });

  // ============================================
  // ADMIN ROUTES
  // ============================================

  // Admin - Bus Management
  app.post("/api/admin/buses", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertBusSchema.parse(req.body);
      const bus = await storage.createBus(validatedData);
      res.status(201).json(bus);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating bus: " + error.message });
    }
  });

  app.put("/api/admin/buses/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateBusSchema.parse(req.body);
      const bus = await storage.updateBus(req.params.id, validatedData);
      if (!bus) {
        return res.status(404).json({ message: "Bus not found" });
      }
      res.json(bus);
    } catch (error: any) {
      res.status(400).json({ message: "Error updating bus: " + error.message });
    }
  });

  app.delete("/api/admin/buses/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteBus(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Bus not found" });
      }
      res.json({ message: "Bus deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting bus: " + error.message });
    }
  });

  // Admin - Hotel Management
  app.post("/api/admin/hotels", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertHotelSchema.parse(req.body);
      const hotel = await storage.createHotel(validatedData);
      res.status(201).json(hotel);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating hotel: " + error.message });
    }
  });

  app.put("/api/admin/hotels/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateHotelSchema.parse(req.body);
      const hotel = await storage.updateHotel(req.params.id, validatedData);
      if (!hotel) {
        return res.status(404).json({ message: "Hotel not found" });
      }
      res.json(hotel);
    } catch (error: any) {
      res.status(400).json({ message: "Error updating hotel: " + error.message });
    }
  });

  app.delete("/api/admin/hotels/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteHotel(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Hotel not found" });
      }
      res.json({ message: "Hotel deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting hotel: " + error.message });
    }
  });

  // Admin - Car Management
  app.get("/api/admin/cars", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const cars = await storage.getAllCars();
      res.json(cars);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching cars: " + error.message });
    }
  });

  app.post("/api/admin/cars", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertCarSchema.parse(req.body);
      const car = await storage.createCar(validatedData);
      res.status(201).json(car);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating car: " + error.message });
    }
  });

  app.put("/api/admin/cars/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateCarSchema.parse(req.body);
      const car = await storage.updateCar(req.params.id, validatedData);
      if (!car) {
        return res.status(404).json({ message: "Car not found" });
      }
      res.json(car);
    } catch (error: any) {
      res.status(400).json({ message: "Error updating car: " + error.message });
    }
  });

  app.delete("/api/admin/cars/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteCar(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Car not found" });
      }
      res.json({ message: "Car deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting car: " + error.message });
    }
  });

  // Admin - Temple Info Management
  app.post("/api/admin/temple-info", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertTempleInfoSchema.parse(req.body);
      const info = await storage.createTempleInfo(validatedData);
      res.status(201).json(info);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating temple info: " + error.message });
    }
  });

  app.put("/api/admin/temple-info/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateTempleInfoSchema.parse(req.body);
      const info = await storage.updateTempleInfo(req.params.id, validatedData);
      if (!info) {
        return res.status(404).json({ message: "Temple info not found" });
      }
      res.json(info);
    } catch (error: any) {
      res.status(400).json({ message: "Error updating temple info: " + error.message });
    }
  });

  app.delete("/api/admin/temple-info/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteTempleInfo(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Temple info not found" });
      }
      res.json({ message: "Temple info deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting temple info: " + error.message });
    }
  });

  // Admin - Festival Management
  app.post("/api/admin/festivals", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertFestivalSchema.parse(req.body);
      const festival = await storage.createFestival(validatedData);
      res.status(201).json(festival);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating festival: " + error.message });
    }
  });

  app.put("/api/admin/festivals/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateFestivalSchema.parse(req.body);
      const festival = await storage.updateFestival(req.params.id, validatedData);
      if (!festival) {
        return res.status(404).json({ message: "Festival not found" });
      }
      res.json(festival);
    } catch (error: any) {
      res.status(400).json({ message: "Error updating festival: " + error.message });
    }
  });

  app.delete("/api/admin/festivals/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteFestival(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Festival not found" });
      }
      res.json({ message: "Festival deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting festival: " + error.message });
    }
  });

  // Admin - Sync Festivals from Gemini AI
  app.post("/api/admin/festivals/sync-gemini", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      // Fetch festivals from Gemini
      const geminiData = await fetchFestivalsFromGemini();
      
      if (!geminiData || geminiData.length === 0) {
        return res.status(400).json({ message: "No festivals data received from AI" });
      }

      // Clear existing festivals and add new ones
      const existingFestivals = await storage.getAllFestivals();
      for (const festival of existingFestivals) {
        await storage.deleteFestival(festival.id);
      }

      // Add new festivals from Gemini
      const addedFestivals = [];
      for (const festivalData of geminiData) {
        const festival = await storage.createFestival({
          name: festivalData.name,
          date: festivalData.date,
          description: festivalData.description,
          significance: festivalData.significance,
          isUpcoming: festivalData.isUpcoming
        });
        addedFestivals.push(festival);
      }

      res.json({ 
        message: `Successfully synced ${addedFestivals.length} festivals from AI`,
        festivals: addedFestivals
      });
    } catch (error: any) {
      console.error("Error syncing festivals from Gemini:", error);
      res.status(500).json({ message: "Error syncing festivals: " + error.message });
    }
  });

  // Admin - Darshan Timing Management
  app.post("/api/admin/darshan-timings", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertDarshanTimingSchema.parse(req.body);
      const timing = await storage.createDarshanTiming(validatedData);
      res.status(201).json(timing);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating darshan timing: " + error.message });
    }
  });

  app.put("/api/admin/darshan-timings/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateDarshanTimingSchema.parse(req.body);
      const timing = await storage.updateDarshanTiming(req.params.id, validatedData);
      if (!timing) {
        return res.status(404).json({ message: "Darshan timing not found" });
      }
      res.json(timing);
    } catch (error: any) {
      res.status(400).json({ message: "Error updating darshan timing: " + error.message });
    }
  });

  app.delete("/api/admin/darshan-timings/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteDarshanTiming(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Darshan timing not found" });
      }
      res.json({ message: "Darshan timing deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting darshan timing: " + error.message });
    }
  });

  // Admin - Aarti Schedule Management
  app.post("/api/admin/aarti-schedule", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertAartiScheduleSchema.parse(req.body);
      const schedule = await storage.createAartiSchedule(validatedData);
      res.status(201).json(schedule);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating aarti schedule: " + error.message });
    }
  });

  app.put("/api/admin/aarti-schedule/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateAartiScheduleSchema.parse(req.body);
      const schedule = await storage.updateAartiSchedule(req.params.id, validatedData);
      if (!schedule) {
        return res.status(404).json({ message: "Aarti schedule not found" });
      }
      res.json(schedule);
    } catch (error: any) {
      res.status(400).json({ message: "Error updating aarti schedule: " + error.message });
    }
  });

  app.delete("/api/admin/aarti-schedule/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteAartiSchedule(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Aarti schedule not found" });
      }
      res.json({ message: "Aarti schedule deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting aarti schedule: " + error.message });
    }
  });

  // Admin - Parking Areas Management
  app.get("/api/admin/parking", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const areas = await storage.getAllParkingAreas();
      res.json(areas);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching parking areas: " + error.message });
    }
  });

  app.post("/api/admin/parking", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertParkingAreaSchema.parse(req.body);
      const area = await storage.createParkingArea(validatedData);
      res.status(201).json(area);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating parking area: " + error.message });
    }
  });

  app.put("/api/admin/parking/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateParkingAreaSchema.parse(req.body);
      const area = await storage.updateParkingArea(req.params.id, validatedData);
      if (!area) {
        return res.status(404).json({ message: "Parking area not found" });
      }
      res.json(area);
    } catch (error: any) {
      res.status(400).json({ message: "Error updating parking area: " + error.message });
    }
  });

  app.delete("/api/admin/parking/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const success = await storage.deleteParkingArea(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Parking area not found" });
      }
      res.json({ message: "Parking area deleted" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting parking area: " + error.message });
    }
  });

  // Admin - Daily Photos Management
  app.get("/api/admin/daily-photos", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const photos = await storage.getAllDailyPhotos();
      res.json(photos);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching daily photos: " + error.message });
    }
  });

  app.post("/api/admin/daily-photos", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = insertDailyPhotoSchema.parse(req.body);
      const photo = await storage.createDailyPhoto(validatedData);
      res.status(201).json(photo);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating daily photo: " + error.message });
    }
  });

  app.put("/api/admin/daily-photos/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateDailyPhotoSchema.parse(req.body);
      const photo = await storage.updateDailyPhoto(req.params.id, validatedData);
      if (!photo) {
        return res.status(404).json({ message: "Daily photo not found" });
      }
      res.json(photo);
    } catch (error: any) {
      res.status(400).json({ message: "Error updating daily photo: " + error.message });
    }
  });

  app.delete("/api/admin/daily-photos/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteDailyPhoto(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Daily photo not found" });
      }
      res.json({ message: "Daily photo deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting daily photo: " + error.message });
    }
  });

  // Admin - All Bookings View
  app.get("/api/admin/all-bookings", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const [busBookings, hotelBookings] = await Promise.all([
        storage.getAllBusBookings(),
        storage.getAllHotelBookings()
      ]);
      res.json({
        busBookings,
        hotelBookings
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching all bookings: " + error.message });
    }
  });

  // Chatbot Endpoint - Public with rate limiting
  // Simple in-memory rate limiting (5 requests per minute per IP)
  const chatRateLimiter = new Map<string, { count: number; resetTime: number }>();
  
  setInterval(() => {
    const now = Date.now();
    Array.from(chatRateLimiter.entries()).forEach(([key, val]) => {
      if (now > val.resetTime) chatRateLimiter.delete(key);
    });
    Array.from(oauthStateStore.entries()).forEach(([key, expiry]) => {
      if (now > expiry) oauthStateStore.delete(key);
    });
  }, 5 * 60 * 1000);
  
  app.post("/api/chat", async (req, res) => {
    try {
      // Rate limiting check
      const clientIp = req.ip || 'unknown';
      const now = Date.now();
      const rateLimit = chatRateLimiter.get(clientIp);
      
      if (rateLimit) {
        if (now < rateLimit.resetTime) {
          if (rateLimit.count >= 5) {
            return res.status(429).json({ 
              message: "Too many requests. Please wait a minute before trying again." 
            });
          }
          rateLimit.count++;
        } else {
          chatRateLimiter.set(clientIp, { count: 1, resetTime: now + 60000 });
        }
      } else {
        chatRateLimiter.set(clientIp, { count: 1, resetTime: now + 60000 });
      }

      // Validate input
      const validatedData = chatMessageSchema.parse(req.body);
      
      // Generate response using Gemini
      const response = await generateChatResponse(
        validatedData.message,
        validatedData.context
      );
      
      res.json({ response });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid request: " + error.message });
      }
      res.status(500).json({ 
        message: error.message || "Failed to process your message. Please try again." 
      });
    }
  });

  // ============================================
  // Google OAuth Routes for Business Profile API
  // ============================================

  // Get OAuth authorization URL
  app.get("/api/admin/google-oauth/authorize", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
      const redirectUri = `${req.protocol}://${req.get('host')}/api/admin/google-oauth/callback`;
      
      if (!clientId) {
        return res.status(500).json({ message: "GOOGLE_OAUTH_CLIENT_ID not configured" });
      }

      const state = crypto.randomBytes(32).toString('hex');
      oauthStateStore.set(state, Date.now() + 10 * 60 * 1000);

      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${encodeURIComponent(clientId)}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}` +
        `&response_type=code` +
        `&scope=${encodeURIComponent(GOOGLE_OAUTH_SCOPES.join(' '))}` +
        `&access_type=offline` +
        `&prompt=consent` +
        `&state=${encodeURIComponent(state)}`;

      res.json({ authUrl, redirectUri });
    } catch (error: any) {
      console.error('Error generating auth URL:', error.message);
      res.status(500).json({ message: "Failed to generate authorization URL" });
    }
  });

  // OAuth callback - exchange code for tokens
  app.get("/api/admin/google-oauth/callback", async (req, res) => {
    try {
      const { code, error, state } = req.query;

      const stateStr = String(state || '');
      const stateExpiry = oauthStateStore.get(stateStr);
      if (!stateExpiry || Date.now() > stateExpiry) {
        oauthStateStore.delete(stateStr);
        return res.status(403).send(`
          <html>
            <head><title>Invalid Request</title></head>
            <body style="font-family: Arial; padding: 40px; text-align: center;">
              <h1 style="color: #dc2626;">Invalid or Expired Request</h1>
              <p>This OAuth request is invalid or has expired. Please try again from the admin panel.</p>
              <a href="/admin">Go back to Admin Panel</a>
            </body>
          </html>
        `);
      }
      oauthStateStore.delete(stateStr);
      
      if (error) {
        return res.send(`
          <html>
            <head><title>Authorization Failed</title></head>
            <body style="font-family: Arial; padding: 40px; text-align: center;">
              <h1 style="color: #dc2626;">Authorization Failed</h1>
              <p>Error: ${escapeHtml(String(error))}</p>
              <a href="/admin">Go back to Admin Panel</a>
            </body>
          </html>
        `);
      }

      if (!code) {
        return res.status(400).send('No authorization code received');
      }

      const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
      const redirectUri = `${req.protocol}://${req.get('host')}/api/admin/google-oauth/callback`;

      // Exchange code for tokens
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code: code as string,
          client_id: clientId!,
          client_secret: clientSecret!,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code'
        })
      });

      const tokens = await tokenResponse.json();

      if (tokens.error) {
        return res.send(`
          <html>
            <head><title>Token Error</title></head>
            <body style="font-family: Arial; padding: 40px; text-align: center;">
              <h1 style="color: #dc2626;">Token Exchange Failed</h1>
              <p>Error: ${escapeHtml(String(tokens.error_description || tokens.error))}</p>
              <a href="/admin">Go back to Admin Panel</a>
            </body>
          </html>
        `);
      }

      // Success - show the refresh token to copy
      res.send(`
        <html>
          <head>
            <title>Authorization Successful</title>
            <style>
              body { font-family: Arial; padding: 40px; max-width: 800px; margin: 0 auto; }
              .success { color: #16a34a; }
              .token-box { 
                background: #f3f4f6; 
                padding: 15px; 
                border-radius: 8px; 
                word-break: break-all;
                margin: 20px 0;
              }
              .copy-btn {
                background: #FF6B35;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                margin-top: 10px;
              }
              .copy-btn:hover { background: #e55a2b; }
            </style>
          </head>
          <body>
            <h1 class="success">✅ Authorization Successful!</h1>
            <p>Copy this <strong>Refresh Token</strong> and add it as a secret in Replit:</p>
            
            <div class="token-box">
              <strong>GOOGLE_OAUTH_REFRESH_TOKEN:</strong><br><br>
              <code id="token">${escapeHtml(String(tokens.refresh_token || 'No refresh token received - you may need to revoke access and try again'))}</code>
            </div>
            
            <button class="copy-btn" onclick="copyToken()">Copy Token</button>
            
            <h3>Next Steps:</h3>
            <ol>
              <li>Copy the token above</li>
              <li>Go to Replit Secrets</li>
              <li>Add new secret: <code>GOOGLE_OAUTH_REFRESH_TOKEN</code></li>
              <li>Paste the token as the value</li>
              <li>Restart the application</li>
            </ol>
            
            <p><a href="/admin">Go back to Admin Panel</a></p>
            
            <script>
              function copyToken() {
                const token = document.getElementById('token').textContent;
                navigator.clipboard.writeText(token);
                alert('Token copied!');
              }
            </script>
          </body>
        </html>
      `);
    } catch (error: any) {
      console.error('OAuth callback error:', error);
      res.status(500).send(`
        <html>
          <head><title>Error</title></head>
          <body style="font-family: Arial; padding: 40px; text-align: center;">
            <h1 style="color: #dc2626;">Something went wrong</h1>
            <p>${escapeHtml(String(error.message))}</p>
            <a href="/admin">Go back to Admin Panel</a>
          </body>
        </html>
      `);
    }
  });

  // Check OAuth status
  app.get("/api/admin/google-oauth/status", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    const hasRefreshToken = !!process.env.GOOGLE_OAUTH_REFRESH_TOKEN;
    const hasClientId = !!process.env.GOOGLE_OAUTH_CLIENT_ID;
    const hasClientSecret = !!process.env.GOOGLE_OAUTH_CLIENT_SECRET;
    const hasAccountId = !!process.env.GOOGLE_BUSINESS_ACCOUNT_ID;
    const hasLocationId = !!process.env.GOOGLE_BUSINESS_LOCATION_ID;

    res.json({
      configured: hasRefreshToken && hasClientId && hasClientSecret && hasAccountId && hasLocationId,
      details: {
        clientId: hasClientId,
        clientSecret: hasClientSecret,
        refreshToken: hasRefreshToken,
        accountId: hasAccountId,
        locationId: hasLocationId
      }
    });
  });

  // ============================================
  // Google Business Profile Review Routes (Admin Only)
  // ============================================

  // Get all reviews from Google Business Profile
  app.get("/api/admin/google-reviews", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const pageToken = req.query.pageToken as string | undefined;
      const reviews = await googleBusinessService.listReviews(pageToken);
      res.json(reviews);
    } catch (error: any) {
      console.error('Error fetching Google reviews:', error.message);
      res.status(502).json({ 
        message: "Failed to fetch reviews: " + error.message 
      });
    }
  });

  // Get a single review by ID
  app.get("/api/admin/google-reviews/:reviewId", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const review = await googleBusinessService.getReview(req.params.reviewId);
      res.json(review);
    } catch (error: any) {
      console.error('Error fetching review:', error.message);
      res.status(502).json({ 
        message: "Failed to fetch review: " + error.message 
      });
    }
  });

  // Generate AI reply for a review (preview without posting)
  app.post("/api/admin/google-reviews/:reviewId/generate-reply", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const review = await googleBusinessService.getReview(req.params.reviewId);
      const aiReply = await googleBusinessService.generateAIReply(review);
      res.json({ 
        reviewId: req.params.reviewId,
        suggestedReply: aiReply 
      });
    } catch (error: any) {
      console.error('Error generating AI reply:', error.message);
      res.status(502).json({ 
        message: "Failed to generate reply: " + error.message 
      });
    }
  });

  // Post a reply to a review (manual or custom reply)
  app.post("/api/admin/google-reviews/:reviewId/reply", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const { comment } = req.body;
      
      if (!comment || typeof comment !== 'string' || comment.trim().length === 0) {
        return res.status(400).json({ message: "Reply comment is required" });
      }

      if (comment.length > 4096) {
        return res.status(400).json({ message: "Reply comment too long (max 4096 characters)" });
      }

      const result = await googleBusinessService.replyToReview(req.params.reviewId, comment.trim());
      res.json({ 
        success: true,
        message: "Reply posted successfully",
        result 
      });
    } catch (error: any) {
      console.error('Error posting reply:', error.message);
      res.status(502).json({ 
        message: "Failed to post reply: " + error.message 
      });
    }
  });

  // Auto-reply with AI to a specific review
  app.post("/api/admin/google-reviews/:reviewId/auto-reply", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const review = await googleBusinessService.getReview(req.params.reviewId);
      
      if (review.reviewReply) {
        return res.status(400).json({ 
          message: "This review already has a reply. Delete existing reply first." 
        });
      }

      const aiReply = await googleBusinessService.generateAIReply(review);
      const result = await googleBusinessService.replyToReview(req.params.reviewId, aiReply);
      
      res.json({ 
        success: true,
        message: "AI reply posted successfully",
        reply: aiReply,
        result 
      });
    } catch (error: any) {
      console.error('Error auto-replying:', error.message);
      res.status(502).json({ 
        message: "Failed to auto-reply: " + error.message 
      });
    }
  });

  // Delete a reply from a review
  app.delete("/api/admin/google-reviews/:reviewId/reply", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      await googleBusinessService.deleteReply(req.params.reviewId);
      res.json({ 
        success: true,
        message: "Reply deleted successfully" 
      });
    } catch (error: any) {
      console.error('Error deleting reply:', error.message);
      res.status(502).json({ 
        message: "Failed to delete reply: " + error.message 
      });
    }
  });

  // Auto-reply to all unreplied reviews (batch operation)
  app.post("/api/admin/google-reviews/batch-auto-reply", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const results = await googleBusinessService.autoReplyToUnrepliedReviews();
      res.json({
        success: true,
        message: `Processed ${results.success + results.failed + results.skipped} reviews`,
        summary: {
          replied: results.success,
          failed: results.failed,
          skipped: results.skipped
        },
        details: results.details
      });
    } catch (error: any) {
      console.error('Error in batch auto-reply:', error.message);
      res.status(502).json({ 
        message: "Failed to process batch replies: " + error.message 
      });
    }
  });

  // ============================================
  // WhatsApp Business API Routes
  // ============================================

  // WhatsApp Webhook Verification (GET)
  app.get("/api/webhook/whatsapp", (req, res) => {
    const mode = req.query['hub.mode'] as string;
    const token = req.query['hub.verify_token'] as string;
    const challenge = req.query['hub.challenge'] as string;

    const result = whatsappService.verifyWebhook(mode, token, challenge);
    
    if (result) {
      res.status(200).send(result);
    } else {
      res.status(403).send('Verification failed');
    }
  });

  // WhatsApp Webhook Handler (POST) - receives messages
  app.post("/api/webhook/whatsapp", async (req, res) => {
    try {
      await whatsappService.processWebhook(req.body);
      res.status(200).send('OK');
    } catch (error: any) {
      console.error('WhatsApp webhook error:', error.message);
      res.status(200).send('OK');
    }
  });

  // ============================================
  // WhatsApp Admin Routes
  // ============================================

  // Get WhatsApp agent status
  app.get("/api/admin/whatsapp/status", requireAuth as RequestHandler, requireAdmin as RequestHandler, (req, res) => {
    const stats = whatsappService.getStats();
    const config = whatsappService.getConfig();
    
    res.json({
      ...stats,
      webhookUrl: `${req.protocol}://${req.get('host')}/api/webhook/whatsapp`,
      verifyTokenConfigured: !!(config.verifyToken),
    });
  });

  // Toggle WhatsApp auto-reply
  app.post("/api/admin/whatsapp/toggle", requireAuth as RequestHandler, requireAdmin as RequestHandler, (req, res) => {
    const { enabled } = req.body;
    
    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ message: "enabled must be a boolean" });
    }

    whatsappService.setEnabled(enabled);
    
    res.json({
      success: true,
      message: `WhatsApp auto-reply ${enabled ? 'enabled' : 'disabled'}`,
      isEnabled: whatsappService.getEnabled(),
    });
  });

  // Get message log
  app.get("/api/admin/whatsapp/messages", requireAuth as RequestHandler, requireAdmin as RequestHandler, (req, res) => {
    const messages = whatsappService.getMessageLog();
    res.json({ messages });
  });

  // Clear message log
  app.delete("/api/admin/whatsapp/messages", requireAuth as RequestHandler, requireAdmin as RequestHandler, (req, res) => {
    whatsappService.clearMessageLog();
    res.json({ success: true, message: "Message log cleared" });
  });

  // Send test message
  app.post("/api/admin/whatsapp/test", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const { phoneNumber, message } = req.body;
      
      if (!phoneNumber || !message) {
        return res.status(400).json({ message: "phoneNumber and message are required" });
      }

      const result = await whatsappService.sendTestMessage(phoneNumber, message);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ============================================
  // Partner Registration Routes (Requires Auth - Supabase)
  // ============================================

  // Submit partner registration (Requires authentication)
  app.post("/api/partner-registrations", requireAuth as RequestHandler, async (req, res) => {
    try {
      const authReq = req as AuthRequest;
      if (!authReq.user?.id) {
        return res.status(401).json({ message: "User ID not found in auth token" });
      }

      const validatedData = insertPartnerRegistrationSchema.parse(req.body);
      
      const registration = await storage.createPartnerRegistration({
        ...validatedData,
        userId: authReq.user.id,
      });
      
      res.status(201).json({
        success: true,
        message: "Registration submitted successfully. We will review and contact you soon.",
        registration,
      });
    } catch (error: any) {
      console.error("Partner registration error:", error);
      res.status(400).json({ message: "Error submitting registration: " + error.message });
    }
  });

  // Get user's own partner registrations
  app.get("/api/partner-registrations/my", requireAuth as RequestHandler, async (req, res) => {
    try {
      const authReq = req as AuthRequest;
      if (!authReq.user?.id) {
        return res.status(401).json({ message: "User ID not found in auth token" });
      }

      const registrations = await storage.getPartnerRegistrationsByUserId(authReq.user.id);
      res.json(registrations);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching your registrations: " + error.message });
    }
  });

  // ============================================
  // Partner Registration Admin Routes
  // ============================================

  // Get all partner registrations (Admin only)
  app.get("/api/admin/partner-registrations", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const allRegistrations = await storage.getAllPartnerRegistrations();
      res.json(allRegistrations);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching partner registrations: " + error.message });
    }
  });

  // Get partner registration statistics (Admin only)
  app.get("/api/admin/partner-registrations/stats", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const allRegistrations = await storage.getAllPartnerRegistrations();
      const stats = {
        total: allRegistrations.length,
        pending: allRegistrations.filter(r => r.status === 'pending').length,
        approved: allRegistrations.filter(r => r.status === 'approved').length,
        rejected: allRegistrations.filter(r => r.status === 'rejected').length,
        hotels: allRegistrations.filter(r => r.businessType === 'hotel').length,
        buses: allRegistrations.filter(r => r.businessType === 'bus').length,
      };
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching stats: " + error.message });
    }
  });

  // Get single partner registration (Admin only)
  app.get("/api/admin/partner-registrations/:id", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const registration = await storage.getPartnerRegistrationById(req.params.id);
      
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }
      
      res.json(registration);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching registration: " + error.message });
    }
  });

  // Update partner registration status (Admin only)
  app.patch("/api/admin/partner-registrations/:id", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const validatedData = updatePartnerRegistrationSchema.parse(req.body);
      
      const updated = await storage.updatePartnerRegistration(req.params.id, validatedData);
      
      if (!updated) {
        return res.status(404).json({ message: "Registration not found" });
      }
      
      res.json({
        success: true,
        message: `Registration ${validatedData.status}`,
        registration: updated,
      });
    } catch (error: any) {
      res.status(400).json({ message: "Error updating registration: " + error.message });
    }
  });

  // Create partner registration (Admin only)
  app.post("/api/admin/partner-registrations", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const authReq = req as AuthRequest;
      const validatedData = insertPartnerRegistrationSchema.parse(req.body);
      const registration = await storage.createPartnerRegistration({
        ...validatedData,
        userId: authReq.user?.id || 'admin',
      });
      res.status(201).json(registration);
    } catch (error: any) {
      console.error("Admin partner creation error:", error);
      res.status(400).json({ message: "Error creating partner: " + error.message });
    }
  });

  // Delete partner registration (Admin only)
  app.delete("/api/admin/partner-registrations/:id", requireAuth as RequestHandler, requireAdmin as RequestHandler, async (req, res) => {
    try {
      const deleted = await storage.deletePartnerRegistration(req.params.id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Registration not found" });
      }
      
      res.json({
        success: true,
        message: "Registration deleted successfully",
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting registration: " + error.message });
    }
  });

  // ============================================
  // SEO Agent Routes (Admin + Public)
  // ============================================

  app.get("/api/seo/keywords", async (req, res) => {
    try {
      const keywords = await storage.getActiveSeoKeywords();
      const meta = await getKeywordsForMeta();
      res.json({ keywords, meta });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching SEO keywords: " + error.message });
    }
  });

  app.get("/api/seo/meta", async (req, res) => {
    try {
      const meta = await getKeywordsForMeta();
      res.json(meta);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching SEO meta: " + error.message });
    }
  });

  app.post("/api/admin/seo/research", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const result = await runSeoAgent();
      res.json({
        success: true,
        message: `SEO Agent found ${result.keywordsFound} top keywords and updated meta tags`,
        ...result,
      });
    } catch (error: any) {
      console.error("SEO Agent error:", error);
      res.status(500).json({ message: "SEO Agent failed: " + error.message });
    }
  });

  app.get("/api/admin/seo/keywords", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const keywords = await storage.getAllSeoKeywords();
      res.json(keywords);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching keywords: " + error.message });
    }
  });

  app.delete("/api/admin/seo/keywords/:id", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const deleted = await storage.deleteSeoKeyword(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Keyword not found" });
      }
      res.json({ success: true, message: "Keyword deleted" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting keyword: " + error.message });
    }
  });

  app.get("/api/admin/seo/logs", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const logs = await storage.getSeoAgentLogs();
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching SEO logs: " + error.message });
    }
  });

  app.get("/api/admin/seo/status", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const keywords = await storage.getAllSeoKeywords();
      const lastUpdated = await storage.getSetting("seo_last_updated");
      const meta = await getKeywordsForMeta();
      const seoScore = await getSeoScore();
      const competitorInsights = await storage.getSetting("seo_competitor_insights") || "";
      const rankingTipsRaw = await storage.getSetting("seo_ranking_tips");
      let rankingTips: string[] = [];
      try { rankingTips = rankingTipsRaw ? JSON.parse(rankingTipsRaw) : []; } catch {}
      const autoSchedule = getAutoScheduleStatus();
      
      const allCategories: Record<string, number> = {};
      for (const kw of keywords) {
        allCategories[kw.category] = (allCategories[kw.category] || 0) + 1;
      }

      res.json({
        totalKeywords: keywords.length,
        activeKeywords: keywords.filter(k => k.isActive).length,
        categories: allCategories,
        lastUpdated,
        meta,
        seoScore: seoScore.score,
        scoreBreakdown: seoScore.breakdown,
        competitorInsights,
        rankingTips,
        autoSchedule,
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching SEO status: " + error.message });
    }
  });

  app.get("/api/seo/page/:path", async (req, res) => {
    try {
      const pagePath = "/" + (req.params.path || "");
      const pageSeo = await getPageSeo(pagePath);
      if (!pageSeo) {
        return res.json({ page: pagePath, title: null, description: null, keywords: null });
      }
      res.json(pageSeo);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching page SEO" });
    }
  });

  app.post("/api/admin/seo/auto-schedule", requireAuth as any, requireAdmin as any, async (req: AuthRequest, res) => {
    try {
      const { enabled, intervalHours } = req.body;
      if (enabled) {
        const safeInterval = Math.max(1, Math.min(intervalHours || 24, 168));
        startAutoSchedule(safeInterval);
        await storage.setSetting("seo_auto_schedule", "true");
        await storage.setSetting("seo_auto_interval", String(safeInterval));
        res.json({ success: true, message: `Auto-schedule enabled: runs every ${safeInterval} hours` });
      } else {
        stopAutoSchedule();
        await storage.setSetting("seo_auto_schedule", "false");
        res.json({ success: true, message: "Auto-schedule disabled" });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Error updating auto-schedule: " + error.message });
    }
  });

  // SEO - Sitemap.xml
  app.get("/sitemap.xml", (req, res) => {
    const baseUrl = "https://shrikhatushyamyatra.com";
    const pages = [
      { url: "/", priority: "1.0", changefreq: "daily" },
      { url: "/buses", priority: "0.9", changefreq: "daily" },
      { url: "/hotels", priority: "0.9", changefreq: "daily" },
      { url: "/cars", priority: "0.9", changefreq: "daily" },
      { url: "/darshan", priority: "0.9", changefreq: "daily" },
      { url: "/aarti", priority: "0.8", changefreq: "weekly" },
      { url: "/festivals", priority: "0.8", changefreq: "weekly" },
      { url: "/booking", priority: "0.7", changefreq: "daily" },
      { url: "/partner-registration", priority: "0.6", changefreq: "monthly" },
      { url: "/login", priority: "0.4", changefreq: "monthly" },
    ];

    const today = new Date().toISOString().split('T')[0];
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map(p => `  <url>
    <loc>${baseUrl}${p.url}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
    <xhtml:link rel="alternate" hreflang="hi" href="${baseUrl}${p.url}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}${p.url}"/>
  </url>`).join("\n")}
</urlset>`;
    res.header("Content-Type", "application/xml");
    res.send(sitemap);
  });

  // SEO - Robots.txt
  app.get("/robots.txt", (req, res) => {
    const robotsTxt = `User-agent: *
Allow: /
Allow: /buses
Allow: /hotels
Allow: /cars
Allow: /darshan
Allow: /aarti
Allow: /festivals
Allow: /booking
Allow: /partner-registration

Disallow: /admin
Disallow: /api/

Sitemap: https://shrikhatushyamyatra.com/sitemap.xml`;
    res.header("Content-Type", "text/plain");
    res.send(robotsTxt);
  });

  const httpServer = createServer(app);

  return httpServer;
}
