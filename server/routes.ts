import type { Express, RequestHandler } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { requireAuth, requireAdmin, type AuthRequest } from "./middleware/auth";
import { 
  insertBusBookingSchema, 
  insertHotelBookingSchema,
  insertBusSchema,
  updateBusSchema,
  insertHotelSchema,
  updateHotelSchema,
  insertTempleInfoSchema,
  updateTempleInfoSchema,
  insertFestivalSchema,
  updateFestivalSchema,
  insertDarshanTimingSchema,
  updateDarshanTimingSchema,
  insertAartiScheduleSchema,
  updateAartiScheduleSchema,
  chatMessageSchema
} from "@shared/schema";
import { generateChatResponse } from "./lib/chatService";
import { googleBusinessService } from "./lib/googleBusinessService";

export async function registerRoutes(app: Express): Promise<Server> {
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

  const httpServer = createServer(app);

  return httpServer;
}
