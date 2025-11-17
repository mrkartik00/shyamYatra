import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertBusBookingSchema, 
  insertHotelBookingSchema 
} from "@shared/schema";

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
  app.post("/api/bus-bookings", async (req, res) => {
    try {
      const validatedData = insertBusBookingSchema.parse(req.body);
      const booking = await storage.createBusBooking(validatedData);
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating bus booking: " + error.message });
    }
  });

  app.get("/api/bus-bookings", async (req, res) => {
    try {
      const bookings = await storage.getAllBusBookings();
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching bus bookings: " + error.message });
    }
  });

  app.get("/api/bus-bookings/:id", async (req, res) => {
    try {
      const booking = await storage.getBusBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json(booking);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching booking: " + error.message });
    }
  });

  // Hotel Booking Routes
  app.post("/api/hotel-bookings", async (req, res) => {
    try {
      const validatedData = insertHotelBookingSchema.parse(req.body);
      const booking = await storage.createHotelBooking(validatedData);
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating hotel booking: " + error.message });
    }
  });

  app.get("/api/hotel-bookings", async (req, res) => {
    try {
      const bookings = await storage.getAllHotelBookings();
      res.json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching hotel bookings: " + error.message });
    }
  });

  app.get("/api/hotel-bookings/:id", async (req, res) => {
    try {
      const booking = await storage.getHotelBookingById(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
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

  const httpServer = createServer(app);

  return httpServer;
}
