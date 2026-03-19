import { 
  type Bus, type InsertBus, type UpdateBus,
  type Hotel, type InsertHotel, type UpdateHotel,
  type Car, type InsertCar, type UpdateCar,
  type BusBooking, type ServerBusBookingInput,
  type HotelBooking, type ServerHotelBookingInput,
  type CarBooking, type ServerCarBookingInput,
  type TempleInfo, type InsertTempleInfo, type UpdateTempleInfo,
  type Festival, type InsertFestival, type UpdateFestival,
  type DarshanTiming, type InsertDarshanTiming, type UpdateDarshanTiming,
  type AartiSchedule, type InsertAartiSchedule, type UpdateAartiSchedule,
  type PartnerRegistration, type InsertPartnerRegistration, type UpdatePartnerRegistration,
  type DailyPhoto, type InsertDailyPhoto, type UpdateDailyPhoto,
  type SeoKeyword, type InsertSeoKeyword,
  type SeoAgentLog, type InsertSeoAgentLog,
  type ParkingArea, type InsertParkingArea, type UpdateParkingArea
} from "@shared/schema";
import { randomUUID } from "crypto";

const SYSTEM_USER_ID = "system";

export interface IStorage {
  // Buses
  getAllBuses(): Promise<Bus[]>;
  getBusById(id: string): Promise<Bus | undefined>;
  searchBuses(from: string, to: string, date: string): Promise<Bus[]>;
  createBus(bus: InsertBus): Promise<Bus>;
  updateBus(id: string, bus: UpdateBus): Promise<Bus | undefined>;
  deleteBus(id: string): Promise<boolean>;
  updateBusSeats(id: string, seatsBooked: number): Promise<Bus | undefined>;

  // Hotels
  getAllHotels(): Promise<Hotel[]>;
  getHotelById(id: string): Promise<Hotel | undefined>;
  searchHotels(checkIn: string, checkOut: string): Promise<Hotel[]>;
  createHotel(hotel: InsertHotel): Promise<Hotel>;
  updateHotel(id: string, hotel: UpdateHotel): Promise<Hotel | undefined>;
  deleteHotel(id: string): Promise<boolean>;
  updateHotelRooms(id: string, roomsBooked: number): Promise<Hotel | undefined>;

  // Bus Bookings
  getAllBusBookings(): Promise<BusBooking[]>;
  getBusBookingById(id: string): Promise<BusBooking | undefined>;
  getBusBookingsByUserId(userId: string): Promise<BusBooking[]>;
  createBusBooking(booking: ServerBusBookingInput): Promise<BusBooking>;
  updateBusBookingPayment(id: string, utrNumber: string, paymentScreenshot?: string): Promise<BusBooking | undefined>;
  updateBusBookingStatus(id: string, status: string, paymentStatus: string): Promise<BusBooking | undefined>;
  isUTRUsed(utrNumber: string): Promise<boolean>;

  // Hotel Bookings
  getAllHotelBookings(): Promise<HotelBooking[]>;
  getHotelBookingById(id: string): Promise<HotelBooking | undefined>;
  getHotelBookingsByUserId(userId: string): Promise<HotelBooking[]>;
  createHotelBooking(booking: ServerHotelBookingInput): Promise<HotelBooking>;
  updateHotelBookingPayment(id: string, utrNumber: string, paymentScreenshot?: string): Promise<HotelBooking | undefined>;
  updateHotelBookingStatus(id: string, status: string, paymentStatus: string): Promise<HotelBooking | undefined>;

  // Cars
  getAllCars(): Promise<Car[]>;
  getCarById(id: string): Promise<Car | undefined>;
  getAvailableCars(): Promise<Car[]>;
  createCar(car: InsertCar): Promise<Car>;
  updateCar(id: string, car: UpdateCar): Promise<Car | undefined>;
  deleteCar(id: string): Promise<boolean>;

  // Car Bookings
  getAllCarBookings(): Promise<CarBooking[]>;
  getCarBookingById(id: string): Promise<CarBooking | undefined>;
  getCarBookingsByUserId(userId: string): Promise<CarBooking[]>;
  createCarBooking(booking: ServerCarBookingInput): Promise<CarBooking>;
  updateCarBookingPayment(id: string, utrNumber: string, paymentScreenshot?: string): Promise<CarBooking | undefined>;
  updateCarBookingStatus(id: string, status: string, paymentStatus: string): Promise<CarBooking | undefined>;

  // Temple Information
  getAllTempleInfo(): Promise<TempleInfo[]>;
  getTempleInfoByCategory(category: string): Promise<TempleInfo[]>;
  createTempleInfo(info: InsertTempleInfo): Promise<TempleInfo>;
  updateTempleInfo(id: string, info: UpdateTempleInfo): Promise<TempleInfo | undefined>;
  deleteTempleInfo(id: string): Promise<boolean>;

  // Festivals
  getAllFestivals(): Promise<Festival[]>;
  getUpcomingFestivals(): Promise<Festival[]>;
  createFestival(festival: InsertFestival): Promise<Festival>;
  updateFestival(id: string, festival: UpdateFestival): Promise<Festival | undefined>;
  deleteFestival(id: string): Promise<boolean>;

  // Darshan Timings
  getAllDarshanTimings(): Promise<DarshanTiming[]>;
  createDarshanTiming(timing: InsertDarshanTiming): Promise<DarshanTiming>;
  updateDarshanTiming(id: string, timing: UpdateDarshanTiming): Promise<DarshanTiming | undefined>;
  deleteDarshanTiming(id: string): Promise<boolean>;

  // Aarti Schedule
  getAllAartiSchedule(): Promise<AartiSchedule[]>;
  createAartiSchedule(schedule: InsertAartiSchedule): Promise<AartiSchedule>;
  updateAartiSchedule(id: string, schedule: UpdateAartiSchedule): Promise<AartiSchedule | undefined>;
  deleteAartiSchedule(id: string): Promise<boolean>;

  // Partner Registration
  getAllPartnerRegistrations(): Promise<PartnerRegistration[]>;
  getPartnerRegistrationById(id: string): Promise<PartnerRegistration | undefined>;
  getPartnerRegistrationsByUserId(userId: string): Promise<PartnerRegistration[]>;
  getPartnerRegistrationsByStatus(status: string): Promise<PartnerRegistration[]>;
  createPartnerRegistration(registration: InsertPartnerRegistration & { userId: string }): Promise<PartnerRegistration>;
  updatePartnerRegistration(id: string, update: UpdatePartnerRegistration): Promise<PartnerRegistration | undefined>;
  deletePartnerRegistration(id: string): Promise<boolean>;

  // Daily Photos
  getAllDailyPhotos(): Promise<DailyPhoto[]>;
  getActiveDailyPhotos(): Promise<DailyPhoto[]>;
  createDailyPhoto(photo: InsertDailyPhoto): Promise<DailyPhoto>;
  updateDailyPhoto(id: string, photo: UpdateDailyPhoto): Promise<DailyPhoto | undefined>;
  deleteDailyPhoto(id: string): Promise<boolean>;

  // SEO Keywords
  getAllSeoKeywords(): Promise<SeoKeyword[]>;
  getActiveSeoKeywords(): Promise<SeoKeyword[]>;
  getSeoKeywordsByCategory(category: string): Promise<SeoKeyword[]>;
  createSeoKeyword(keyword: InsertSeoKeyword): Promise<SeoKeyword>;
  deleteSeoKeyword(id: string): Promise<boolean>;
  clearSeoKeywords(): Promise<void>;

  // SEO Agent Log
  getSeoAgentLogs(): Promise<SeoAgentLog[]>;
  createSeoAgentLog(log: InsertSeoAgentLog): Promise<SeoAgentLog>;

  // Parking Areas
  getAllParkingAreas(): Promise<ParkingArea[]>;
  getParkingAreaById(id: string): Promise<ParkingArea | undefined>;
  createParkingArea(area: InsertParkingArea): Promise<ParkingArea>;
  updateParkingArea(id: string, area: UpdateParkingArea): Promise<ParkingArea | undefined>;
  deleteParkingArea(id: string): Promise<boolean>;

  // Site Settings
  getSetting(key: string): Promise<string | null>;
  setSetting(key: string, value: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private buses: Map<string, Bus>;
  private hotels: Map<string, Hotel>;
  private cars: Map<string, Car>;
  private busBookings: Map<string, BusBooking>;
  private hotelBookings: Map<string, HotelBooking>;
  private carBookings: Map<string, CarBooking>;
  private templeInfo: Map<string, TempleInfo>;
  private festivals: Map<string, Festival>;
  private darshanTimings: Map<string, DarshanTiming>;
  private aartiSchedule: Map<string, AartiSchedule>;
  private partnerRegistrations: Map<string, PartnerRegistration>;
  private dailyPhotos: Map<string, DailyPhoto>;
  private seoKeywords: Map<string, SeoKeyword>;
  private seoAgentLogs: Map<string, SeoAgentLog>;
  private parkingAreasMap: Map<string, ParkingArea>;
  private siteSettings: Map<string, string>;

  constructor() {
    this.buses = new Map();
    this.hotels = new Map();
    this.cars = new Map();
    this.busBookings = new Map();
    this.hotelBookings = new Map();
    this.carBookings = new Map();
    this.templeInfo = new Map();
    this.festivals = new Map();
    this.darshanTimings = new Map();
    this.aartiSchedule = new Map();
    this.partnerRegistrations = new Map();
    this.dailyPhotos = new Map();
    this.seoKeywords = new Map();
    this.seoAgentLogs = new Map();
    this.parkingAreasMap = new Map();
    this.siteSettings = new Map();
    
    this.seedData();
  }

  private seedData() {
    // Seed Buses
    const sampleBuses: InsertBus[] = [
      {
        operatorName: "Shyam Travels",
        busType: "AC Sleeper",
        fromCity: "Delhi",
        toCity: "Khatu",
        departureTime: "10:00 PM",
        arrivalTime: "6:00 AM",
        duration: "8h",
        fare: 1200,
        totalSeats: 40,
        availableSeats: 15,
        amenities: ["WiFi", "TV", "Blanket", "Water"],
        rating: 4
      },
      {
        operatorName: "Royal Roadways",
        busType: "AC Seater",
        fromCity: "Delhi",
        toCity: "Khatu",
        departureTime: "11:30 PM",
        arrivalTime: "7:30 AM",
        duration: "8h",
        fare: 900,
        totalSeats: 50,
        availableSeats: 25,
        amenities: ["WiFi", "Charging Point"],
        rating: 4
      },
      {
        operatorName: "Shyam Express",
        busType: "Volvo AC",
        fromCity: "Jaipur",
        toCity: "Khatu",
        departureTime: "6:00 AM",
        arrivalTime: "9:30 AM",
        duration: "3.5h",
        fare: 600,
        totalSeats: 45,
        availableSeats: 20,
        amenities: ["WiFi", "TV", "Snacks"],
        rating: 5
      }
    ];
    sampleBuses.forEach(bus => this.createBus(bus));

    // Seed Hotels
    const sampleHotels: InsertHotel[] = [
      {
        name: "Shyam Palace Hotel",
        location: "Near Temple Gate",
        distanceFromTemple: "0.5 km",
        rating: 5,
        pricePerNight: 2500,
        roomTypes: ["Deluxe", "Suite", "Family"],
        amenities: ["Free WiFi", "Restaurant", "Parking", "AC"],
        images: ["hotel1.jpg"],
        description: "Luxurious hotel with temple view and modern amenities",
        totalRooms: 50,
        availableRooms: 12
      },
      {
        name: "Devotee's Rest Inn",
        location: "Main Market Road",
        distanceFromTemple: "1.2 km",
        rating: 4,
        pricePerNight: 1800,
        roomTypes: ["Standard", "Deluxe"],
        amenities: ["Free WiFi", "Parking", "AC", "Hot Water"],
        images: ["hotel2.jpg"],
        description: "Comfortable accommodation for pilgrims at affordable rates",
        totalRooms: 30,
        availableRooms: 8
      },
      {
        name: "Temple View Lodge",
        location: "Opposite Temple",
        distanceFromTemple: "0.2 km",
        rating: 4,
        pricePerNight: 2200,
        roomTypes: ["Deluxe", "Family"],
        amenities: ["Free WiFi", "Restaurant", "AC", "Room Service"],
        images: ["hotel3.jpg"],
        description: "Perfect location for early morning darshan",
        totalRooms: 25,
        availableRooms: 5
      }
    ];
    sampleHotels.forEach(hotel => this.createHotel(hotel));

    // Seed Festivals
    const sampleFestivals: InsertFestival[] = [
      {
        name: "Shyam Baba Mela",
        date: "March 15, 2024",
        description: "The grand annual fair celebrating Khatu Shyam Ji",
        significance: "Thousands of devotees gather for this auspicious celebration",
        isUpcoming: true
      },
      {
        name: "Janmashtami",
        date: "August 26, 2024",
        description: "Birth celebration of Lord Krishna",
        significance: "Special aarti and bhajan programs organized",
        isUpcoming: true
      },
      {
        name: "Diwali Celebration",
        date: "November 1, 2024",
        description: "Festival of lights celebrated with grandeur",
        significance: "Temple decorated with thousands of diyas",
        isUpcoming: true
      }
    ];
    sampleFestivals.forEach(festival => this.createFestival(festival));

    // Seed Temple Info
    const sampleTempleInfo: InsertTempleInfo[] = [
      {
        title: "Temple History",
        content: "Khatu Shyam Ji Mandir is dedicated to Barbarika, the grandson of Bhima from the Mahabharata. The temple holds immense religious significance for devotees across India.",
        category: "history",
        order: 1
      },
      {
        title: "Dress Code",
        content: "Traditional and modest clothing is recommended. Please cover your head while entering the main temple.",
        category: "guidelines",
        order: 1
      },
      {
        title: "Photography Rules",
        content: "Photography is allowed in designated areas. Please avoid using flash inside the main sanctum.",
        category: "guidelines",
        order: 2
      }
    ];
    sampleTempleInfo.forEach(info => this.createTempleInfo(info));

    // Seed Darshan Timings
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    days.forEach((day, index) => {
      this.createDarshanTiming({
        day,
        morningOpen: "5:30 AM",
        morningClose: "12:00 PM",
        eveningOpen: "4:00 PM",
        eveningClose: "9:00 PM",
        specialNotes: day === "Sunday" ? "Extended hours on festivals" : null
      });
    });

    // Seed Aarti Schedule
    const sampleAarti: InsertAartiSchedule[] = [
      {
        name: "मंगला आरती (Mangala Aarti)",
        winterTime: "प्रातः 5:30 बजे",
        summerTime: "प्रातः 4:30 बजे",
        description: "Early morning aarti to wake the deity",
        order: 1
      },
      {
        name: "श्रृंगार आरती (Shringar Aarti)",
        winterTime: "प्रातः 8:00 बजे",
        summerTime: "प्रातः 7:00 बजे",
        description: "Decoration aarti with flowers and offerings",
        order: 2
      },
      {
        name: "भोग आरती (Bhog Aarti)",
        winterTime: "दोपहर 12:30 बजे",
        summerTime: "दोपहर 12:30 बजे",
        description: "Afternoon aarti during prasad offering",
        order: 3
      },
      {
        name: "संध्या आरती (Sandhya Aarti)",
        winterTime: "शाम 6:30 बजे",
        summerTime: "शाम 7:30 बजे",
        description: "Evening aarti with bhajan and prayers",
        order: 4
      },
      {
        name: "शयन आरती (Shayan Aarti)",
        winterTime: "रात्रि 9:00 बजे",
        summerTime: "रात्रि 10:00 बजे",
        description: "Night aarti before closing the temple",
        order: 5
      }
    ];
    sampleAarti.forEach(aarti => this.createAartiSchedule(aarti));

    // Seed Daily Photos
    const sampleDailyPhotos: InsertDailyPhoto[] = [
      {
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop",
        caption: "Shyam Baba Ki Jai - Daily Darshan",
        isActive: true,
        order: 0
      },
      {
        imageUrl: "https://images.unsplash.com/photo-1609475003651-00a698ba3cdc?w=800&h=600&fit=crop",
        caption: "Khatu Shyam Ji Mandir - Mangla Darshan",
        isActive: true,
        order: 1
      }
    ];
    sampleDailyPhotos.forEach(photo => this.createDailyPhoto(photo));
  }

  // Buses
  async getAllBuses(): Promise<Bus[]> {
    return Array.from(this.buses.values());
  }

  async getBusById(id: string): Promise<Bus | undefined> {
    return this.buses.get(id);
  }

  async searchBuses(from: string, to: string, date: string): Promise<Bus[]> {
    return Array.from(this.buses.values()).filter(
      bus => bus.fromCity.toLowerCase().includes(from.toLowerCase()) &&
             bus.toCity.toLowerCase().includes(to.toLowerCase())
    );
  }

  async createBus(insertBus: InsertBus): Promise<Bus> {
    const id = randomUUID();
    const bus: Bus = { ...insertBus, id };
    this.buses.set(id, bus);
    return bus;
  }

  async updateBus(id: string, updateData: UpdateBus): Promise<Bus | undefined> {
    const bus = this.buses.get(id);
    if (bus) {
      const updated = { ...bus, ...updateData };
      this.buses.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteBus(id: string): Promise<boolean> {
    return this.buses.delete(id);
  }

  async updateBusSeats(id: string, seatsBooked: number): Promise<Bus | undefined> {
    const bus = this.buses.get(id);
    if (bus) {
      bus.availableSeats = Math.max(0, bus.availableSeats - seatsBooked);
      this.buses.set(id, bus);
      return bus;
    }
    return undefined;
  }

  // Hotels
  async getAllHotels(): Promise<Hotel[]> {
    return Array.from(this.hotels.values());
  }

  async getHotelById(id: string): Promise<Hotel | undefined> {
    return this.hotels.get(id);
  }

  async searchHotels(checkIn: string, checkOut: string): Promise<Hotel[]> {
    return Array.from(this.hotels.values()).filter(hotel => hotel.availableRooms > 0);
  }

  async createHotel(insertHotel: InsertHotel): Promise<Hotel> {
    const id = randomUUID();
    const hotel: Hotel = { ...insertHotel, id };
    this.hotels.set(id, hotel);
    return hotel;
  }

  async updateHotel(id: string, updateData: UpdateHotel): Promise<Hotel | undefined> {
    const hotel = this.hotels.get(id);
    if (hotel) {
      const updated = { ...hotel, ...updateData };
      this.hotels.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteHotel(id: string): Promise<boolean> {
    return this.hotels.delete(id);
  }

  async updateHotelRooms(id: string, roomsBooked: number): Promise<Hotel | undefined> {
    const hotel = this.hotels.get(id);
    if (hotel) {
      hotel.availableRooms = Math.max(0, hotel.availableRooms - roomsBooked);
      this.hotels.set(id, hotel);
      return hotel;
    }
    return undefined;
  }

  // Bus Bookings
  async getAllBusBookings(): Promise<BusBooking[]> {
    return Array.from(this.busBookings.values());
  }

  async getBusBookingById(id: string): Promise<BusBooking | undefined> {
    return this.busBookings.get(id);
  }

  async getBusBookingsByUserId(userId: string): Promise<BusBooking[]> {
    return Array.from(this.busBookings.values()).filter(b => b.userId === userId);
  }

  async createBusBooking(insertBooking: ServerBusBookingInput): Promise<BusBooking> {
    const id = randomUUID();
    const bookingReference = `BSB${Date.now().toString().slice(-6)}`;
    const booking: BusBooking = { 
      ...insertBooking, 
      id,
      status: insertBooking.status ?? "pending",
      paymentStatus: insertBooking.paymentStatus ?? "pending",
      utrNumber: insertBooking.utrNumber ?? null,
      bookingDate: new Date(),
      bookingReference
    };
    this.busBookings.set(id, booking);
    
    // Update bus seats
    await this.updateBusSeats(insertBooking.busId, insertBooking.numberOfSeats);
    
    return booking;
  }

  async updateBusBookingPayment(id: string, utrNumber: string, paymentScreenshot?: string): Promise<BusBooking | undefined> {
    const booking = this.busBookings.get(id);
    if (booking) {
      const updated = { ...booking, utrNumber, paymentStatus: "paid", paymentScreenshot: paymentScreenshot || booking.paymentScreenshot };
      this.busBookings.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async updateBusBookingStatus(id: string, status: string, paymentStatus: string): Promise<BusBooking | undefined> {
    const booking = this.busBookings.get(id);
    if (booking) {
      const updated = { ...booking, status, paymentStatus };
      this.busBookings.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async isUTRUsed(utrNumber: string): Promise<boolean> {
    const busBookings = Array.from(this.busBookings.values());
    const hotelBookings = Array.from(this.hotelBookings.values());
    return busBookings.some(b => b.utrNumber === utrNumber) || hotelBookings.some(b => b.utrNumber === utrNumber);
  }

  // Hotel Bookings
  async getAllHotelBookings(): Promise<HotelBooking[]> {
    return Array.from(this.hotelBookings.values());
  }

  async getHotelBookingById(id: string): Promise<HotelBooking | undefined> {
    return this.hotelBookings.get(id);
  }

  async getHotelBookingsByUserId(userId: string): Promise<HotelBooking[]> {
    return Array.from(this.hotelBookings.values()).filter(b => b.userId === userId);
  }

  async createHotelBooking(insertBooking: ServerHotelBookingInput): Promise<HotelBooking> {
    const id = randomUUID();
    const bookingReference = `HTL${Date.now().toString().slice(-6)}`;
    const booking: HotelBooking = { 
      ...insertBooking, 
      id,
      status: insertBooking.status ?? "pending",
      paymentStatus: insertBooking.paymentStatus ?? "pending",
      utrNumber: insertBooking.utrNumber ?? null,
      bookingDate: new Date(),
      bookingReference
    };
    this.hotelBookings.set(id, booking);
    
    // Update hotel rooms
    await this.updateHotelRooms(insertBooking.hotelId, insertBooking.numberOfRooms);
    
    return booking;
  }

  async updateHotelBookingPayment(id: string, utrNumber: string, paymentScreenshot?: string): Promise<HotelBooking | undefined> {
    const booking = this.hotelBookings.get(id);
    if (booking) {
      const updated = { ...booking, utrNumber, paymentStatus: "paid", paymentScreenshot: paymentScreenshot || booking.paymentScreenshot };
      this.hotelBookings.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async updateHotelBookingStatus(id: string, status: string, paymentStatus: string): Promise<HotelBooking | undefined> {
    const booking = this.hotelBookings.get(id);
    if (booking) {
      const updated = { ...booking, status, paymentStatus };
      this.hotelBookings.set(id, updated);
      return updated;
    }
    return undefined;
  }

  // Cars
  async getAllCars(): Promise<Car[]> {
    return Array.from(this.cars.values());
  }

  async getCarById(id: string): Promise<Car | undefined> {
    return this.cars.get(id);
  }

  async getAvailableCars(): Promise<Car[]> {
    return Array.from(this.cars.values()).filter(car => car.isAvailable);
  }

  async createCar(car: InsertCar): Promise<Car> {
    const id = randomUUID();
    const newCar: Car = { 
      ...car, 
      id,
      rating: car.rating ?? 4,
      images: car.images ?? [],
      driverIncluded: car.driverIncluded ?? true,
      isAvailable: car.isAvailable ?? true
    };
    this.cars.set(id, newCar);
    return newCar;
  }

  async updateCar(id: string, car: UpdateCar): Promise<Car | undefined> {
    const existing = this.cars.get(id);
    if (existing) {
      const updated = { ...existing, ...car };
      this.cars.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteCar(id: string): Promise<boolean> {
    return this.cars.delete(id);
  }

  // Car Bookings
  async getAllCarBookings(): Promise<CarBooking[]> {
    return Array.from(this.carBookings.values());
  }

  async getCarBookingById(id: string): Promise<CarBooking | undefined> {
    return this.carBookings.get(id);
  }

  async getCarBookingsByUserId(userId: string): Promise<CarBooking[]> {
    return Array.from(this.carBookings.values()).filter(b => b.userId === userId);
  }

  async createCarBooking(booking: ServerCarBookingInput): Promise<CarBooking> {
    const id = randomUUID();
    const bookingReference = `CAR${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const newBooking: CarBooking = {
      ...booking,
      id,
      bookingReference,
      bookingDate: new Date(),
      status: "pending",
      paymentStatus: "pending",
      utrNumber: null,
      paymentScreenshot: null,
      returnDate: booking.returnDate ?? null,
    };
    this.carBookings.set(id, newBooking);
    return newBooking;
  }

  async updateCarBookingPayment(id: string, utrNumber: string, paymentScreenshot?: string): Promise<CarBooking | undefined> {
    const booking = this.carBookings.get(id);
    if (booking) {
      const updated = { 
        ...booking, 
        utrNumber, 
        paymentStatus: "paid",
        paymentScreenshot: paymentScreenshot || null 
      };
      this.carBookings.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async updateCarBookingStatus(id: string, status: string, paymentStatus: string): Promise<CarBooking | undefined> {
    const booking = this.carBookings.get(id);
    if (booking) {
      const updated = { ...booking, status, paymentStatus };
      this.carBookings.set(id, updated);
      return updated;
    }
    return undefined;
  }

  // Temple Information
  async getAllTempleInfo(): Promise<TempleInfo[]> {
    return Array.from(this.templeInfo.values()).sort((a, b) => a.order - b.order);
  }

  async getTempleInfoByCategory(category: string): Promise<TempleInfo[]> {
    return Array.from(this.templeInfo.values())
      .filter(info => info.category === category)
      .sort((a, b) => a.order - b.order);
  }

  async createTempleInfo(insertInfo: InsertTempleInfo): Promise<TempleInfo> {
    const id = randomUUID();
    const info: TempleInfo = { ...insertInfo, id };
    this.templeInfo.set(id, info);
    return info;
  }

  async updateTempleInfo(id: string, updateData: UpdateTempleInfo): Promise<TempleInfo | undefined> {
    const info = this.templeInfo.get(id);
    if (info) {
      const updated = { ...info, ...updateData };
      this.templeInfo.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteTempleInfo(id: string): Promise<boolean> {
    return this.templeInfo.delete(id);
  }

  // Festivals
  async getAllFestivals(): Promise<Festival[]> {
    return Array.from(this.festivals.values());
  }

  async getUpcomingFestivals(): Promise<Festival[]> {
    return Array.from(this.festivals.values()).filter(festival => festival.isUpcoming);
  }

  async createFestival(insertFestival: InsertFestival): Promise<Festival> {
    const id = randomUUID();
    const festival: Festival = { 
      ...insertFestival, 
      id,
      isUpcoming: insertFestival.isUpcoming ?? false
    };
    this.festivals.set(id, festival);
    return festival;
  }

  async updateFestival(id: string, updateData: UpdateFestival): Promise<Festival | undefined> {
    const festival = this.festivals.get(id);
    if (festival) {
      const updated = { ...festival, ...updateData };
      this.festivals.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteFestival(id: string): Promise<boolean> {
    return this.festivals.delete(id);
  }

  // Darshan Timings
  async getAllDarshanTimings(): Promise<DarshanTiming[]> {
    return Array.from(this.darshanTimings.values());
  }

  async createDarshanTiming(insertTiming: InsertDarshanTiming): Promise<DarshanTiming> {
    const id = randomUUID();
    const timing: DarshanTiming = { 
      ...insertTiming, 
      id,
      specialNotes: insertTiming.specialNotes ?? null
    };
    this.darshanTimings.set(id, timing);
    return timing;
  }

  async updateDarshanTiming(id: string, updateData: UpdateDarshanTiming): Promise<DarshanTiming | undefined> {
    const timing = this.darshanTimings.get(id);
    if (timing) {
      const updated = { ...timing, ...updateData };
      this.darshanTimings.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteDarshanTiming(id: string): Promise<boolean> {
    return this.darshanTimings.delete(id);
  }

  // Aarti Schedule
  async getAllAartiSchedule(): Promise<AartiSchedule[]> {
    return Array.from(this.aartiSchedule.values()).sort((a, b) => a.order - b.order);
  }

  async createAartiSchedule(insertSchedule: InsertAartiSchedule): Promise<AartiSchedule> {
    const id = randomUUID();
    const schedule: AartiSchedule = { ...insertSchedule, id };
    this.aartiSchedule.set(id, schedule);
    return schedule;
  }

  async updateAartiSchedule(id: string, updateData: UpdateAartiSchedule): Promise<AartiSchedule | undefined> {
    const schedule = this.aartiSchedule.get(id);
    if (schedule) {
      const updated = { ...schedule, ...updateData };
      this.aartiSchedule.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteAartiSchedule(id: string): Promise<boolean> {
    return this.aartiSchedule.delete(id);
  }

  // Partner Registration
  async getAllPartnerRegistrations(): Promise<PartnerRegistration[]> {
    return Array.from(this.partnerRegistrations.values())
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  async getPartnerRegistrationById(id: string): Promise<PartnerRegistration | undefined> {
    return this.partnerRegistrations.get(id);
  }

  async getPartnerRegistrationsByUserId(userId: string): Promise<PartnerRegistration[]> {
    return Array.from(this.partnerRegistrations.values())
      .filter(reg => reg.userId === userId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  async getPartnerRegistrationsByStatus(status: string): Promise<PartnerRegistration[]> {
    return Array.from(this.partnerRegistrations.values())
      .filter(reg => reg.status === status)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  async createPartnerRegistration(registration: InsertPartnerRegistration & { userId: string }): Promise<PartnerRegistration> {
    const id = randomUUID();
    const newRegistration: PartnerRegistration = {
      ...registration,
      id,
      ownerEmail: registration.ownerEmail ?? null,
      gstNumber: registration.gstNumber ?? null,
      videoUrl: registration.videoUrl ?? null,
      status: "pending",
      adminNotes: null,
      submittedAt: new Date(),
      reviewedAt: null,
    };
    this.partnerRegistrations.set(id, newRegistration);
    return newRegistration;
  }

  async updatePartnerRegistration(id: string, update: UpdatePartnerRegistration): Promise<PartnerRegistration | undefined> {
    const registration = this.partnerRegistrations.get(id);
    if (registration) {
      const updated: PartnerRegistration = {
        ...registration,
        status: update.status,
        adminNotes: update.adminNotes ?? registration.adminNotes,
        reviewedAt: new Date(),
      };
      this.partnerRegistrations.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deletePartnerRegistration(id: string): Promise<boolean> {
    return this.partnerRegistrations.delete(id);
  }

  // Daily Photos
  async getAllDailyPhotos(): Promise<DailyPhoto[]> {
    return Array.from(this.dailyPhotos.values())
      .sort((a, b) => a.order - b.order);
  }

  async getActiveDailyPhotos(): Promise<DailyPhoto[]> {
    return Array.from(this.dailyPhotos.values())
      .filter(photo => photo.isActive)
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  }

  async createDailyPhoto(insertPhoto: InsertDailyPhoto): Promise<DailyPhoto> {
    const id = randomUUID();
    const photo: DailyPhoto = {
      ...insertPhoto,
      id,
      caption: insertPhoto.caption ?? null,
      isActive: insertPhoto.isActive ?? true,
      order: insertPhoto.order ?? 0,
      uploadedAt: new Date(),
    };
    this.dailyPhotos.set(id, photo);
    return photo;
  }

  async updateDailyPhoto(id: string, updateData: UpdateDailyPhoto): Promise<DailyPhoto | undefined> {
    const photo = this.dailyPhotos.get(id);
    if (photo) {
      const updated = { ...photo, ...updateData };
      this.dailyPhotos.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteDailyPhoto(id: string): Promise<boolean> {
    return this.dailyPhotos.delete(id);
  }

  // SEO Keywords
  async getAllSeoKeywords(): Promise<SeoKeyword[]> {
    return Array.from(this.seoKeywords.values());
  }
  async getActiveSeoKeywords(): Promise<SeoKeyword[]> {
    return Array.from(this.seoKeywords.values()).filter(k => k.isActive);
  }
  async getSeoKeywordsByCategory(category: string): Promise<SeoKeyword[]> {
    return Array.from(this.seoKeywords.values()).filter(k => k.category === category);
  }
  async createSeoKeyword(keyword: InsertSeoKeyword): Promise<SeoKeyword> {
    const id = randomUUID();
    const newKeyword: SeoKeyword = { ...keyword, id, lastUpdated: new Date(), keyword: keyword.keyword, searchVolume: keyword.searchVolume || "medium", category: keyword.category || "general", priority: keyword.priority || 5, isActive: keyword.isActive ?? true, source: keyword.source || "gemini", keywordHindi: keyword.keywordHindi || null };
    this.seoKeywords.set(id, newKeyword);
    return newKeyword;
  }
  async deleteSeoKeyword(id: string): Promise<boolean> {
    return this.seoKeywords.delete(id);
  }
  async clearSeoKeywords(): Promise<void> {
    this.seoKeywords.clear();
  }

  // SEO Agent Log
  async getSeoAgentLogs(): Promise<SeoAgentLog[]> {
    return Array.from(this.seoAgentLogs.values());
  }
  async createSeoAgentLog(log: InsertSeoAgentLog): Promise<SeoAgentLog> {
    const id = randomUUID();
    const newLog: SeoAgentLog = { ...log, id, createdAt: new Date(), keywordsFound: log.keywordsFound || 0, metaUpdated: log.metaUpdated ?? false, details: log.details || null };
    this.seoAgentLogs.set(id, newLog);
    return newLog;
  }

  // Parking Areas
  async getAllParkingAreas(): Promise<ParkingArea[]> {
    return Array.from(this.parkingAreasMap.values()).sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async getParkingAreaById(id: string): Promise<ParkingArea | undefined> {
    return this.parkingAreasMap.get(id);
  }

  async createParkingArea(area: InsertParkingArea): Promise<ParkingArea> {
    const id = randomUUID();
    const parking: ParkingArea = { ...area, id, status: area.status || "active", spotsLeft: area.spotsLeft || 0, bgColor: area.bgColor || "yellow", sortOrder: area.sortOrder || 0, qrImageUrl: area.qrImageUrl || null };
    this.parkingAreasMap.set(id, parking);
    return parking;
  }

  async updateParkingArea(id: string, update: UpdateParkingArea): Promise<ParkingArea | undefined> {
    const area = this.parkingAreasMap.get(id);
    if (area) {
      const updated = { ...area, ...update };
      this.parkingAreasMap.set(id, updated);
      return updated;
    }
    return undefined;
  }

  async deleteParkingArea(id: string): Promise<boolean> {
    return this.parkingAreasMap.delete(id);
  }

  // Site Settings
  async getSetting(key: string): Promise<string | null> {
    return this.siteSettings.get(key) || null;
  }

  async setSetting(key: string, value: string): Promise<void> {
    this.siteSettings.set(key, value);
  }
}

// Database Storage Implementation
import { db } from "./db";
import { eq, desc, asc } from "drizzle-orm";
import * as schema from "@shared/schema";

export class DatabaseStorage implements IStorage {
  // Buses
  async getAllBuses(): Promise<Bus[]> {
    return await db.select().from(schema.buses);
  }

  async getBusById(id: string): Promise<Bus | undefined> {
    const result = await db.select().from(schema.buses).where(eq(schema.buses.id, id));
    return result[0];
  }

  async searchBuses(from: string, to: string, date: string): Promise<Bus[]> {
    return await db.select().from(schema.buses);
  }

  async createBus(insertBus: InsertBus): Promise<Bus> {
    const result = await db.insert(schema.buses).values(insertBus).returning();
    return result[0];
  }

  async updateBus(id: string, updateData: UpdateBus): Promise<Bus | undefined> {
    const result = await db.update(schema.buses).set(updateData).where(eq(schema.buses.id, id)).returning();
    return result[0];
  }

  async deleteBus(id: string): Promise<boolean> {
    const result = await db.delete(schema.buses).where(eq(schema.buses.id, id)).returning();
    return result.length > 0;
  }

  async updateBusSeats(id: string, seatsBooked: number): Promise<Bus | undefined> {
    const bus = await this.getBusById(id);
    if (bus) {
      const newSeats = Math.max(0, bus.availableSeats - seatsBooked);
      return await this.updateBus(id, { availableSeats: newSeats });
    }
    return undefined;
  }

  // Hotels
  async getAllHotels(): Promise<Hotel[]> {
    return await db.select().from(schema.hotels);
  }

  async getHotelById(id: string): Promise<Hotel | undefined> {
    const result = await db.select().from(schema.hotels).where(eq(schema.hotels.id, id));
    return result[0];
  }

  async searchHotels(checkIn: string, checkOut: string): Promise<Hotel[]> {
    return await db.select().from(schema.hotels);
  }

  async createHotel(insertHotel: InsertHotel): Promise<Hotel> {
    const result = await db.insert(schema.hotels).values(insertHotel).returning();
    return result[0];
  }

  async updateHotel(id: string, updateData: UpdateHotel): Promise<Hotel | undefined> {
    const result = await db.update(schema.hotels).set(updateData).where(eq(schema.hotels.id, id)).returning();
    return result[0];
  }

  async deleteHotel(id: string): Promise<boolean> {
    const result = await db.delete(schema.hotels).where(eq(schema.hotels.id, id)).returning();
    return result.length > 0;
  }

  async updateHotelRooms(id: string, roomsBooked: number): Promise<Hotel | undefined> {
    const hotel = await this.getHotelById(id);
    if (hotel) {
      const newRooms = Math.max(0, hotel.availableRooms - roomsBooked);
      return await this.updateHotel(id, { availableRooms: newRooms });
    }
    return undefined;
  }

  // Bus Bookings
  async getAllBusBookings(): Promise<BusBooking[]> {
    return await db.select().from(schema.busBookings);
  }

  async getBusBookingById(id: string): Promise<BusBooking | undefined> {
    const result = await db.select().from(schema.busBookings).where(eq(schema.busBookings.id, id));
    return result[0];
  }

  async getBusBookingsByUserId(userId: string): Promise<BusBooking[]> {
    return await db.select().from(schema.busBookings).where(eq(schema.busBookings.userId, userId));
  }

  async createBusBooking(booking: ServerBusBookingInput): Promise<BusBooking> {
    const result = await db.insert(schema.busBookings).values(booking).returning();
    return result[0];
  }

  async updateBusBookingPayment(id: string, utrNumber: string, paymentScreenshot?: string): Promise<BusBooking | undefined> {
    const updateData: any = { utrNumber, paymentStatus: "paid" };
    if (paymentScreenshot) {
      updateData.paymentScreenshot = paymentScreenshot;
    }
    const result = await db.update(schema.busBookings)
      .set(updateData)
      .where(eq(schema.busBookings.id, id))
      .returning();
    return result[0];
  }

  async updateBusBookingStatus(id: string, status: string, paymentStatus: string): Promise<BusBooking | undefined> {
    const result = await db.update(schema.busBookings)
      .set({ status, paymentStatus })
      .where(eq(schema.busBookings.id, id))
      .returning();
    return result[0];
  }

  async isUTRUsed(utrNumber: string): Promise<boolean> {
    const busResult = await db.select().from(schema.busBookings).where(eq(schema.busBookings.utrNumber, utrNumber));
    const hotelResult = await db.select().from(schema.hotelBookings).where(eq(schema.hotelBookings.utrNumber, utrNumber));
    return busResult.length > 0 || hotelResult.length > 0;
  }

  // Hotel Bookings
  async getAllHotelBookings(): Promise<HotelBooking[]> {
    return await db.select().from(schema.hotelBookings);
  }

  async getHotelBookingById(id: string): Promise<HotelBooking | undefined> {
    const result = await db.select().from(schema.hotelBookings).where(eq(schema.hotelBookings.id, id));
    return result[0];
  }

  async getHotelBookingsByUserId(userId: string): Promise<HotelBooking[]> {
    return await db.select().from(schema.hotelBookings).where(eq(schema.hotelBookings.userId, userId));
  }

  async createHotelBooking(booking: ServerHotelBookingInput): Promise<HotelBooking> {
    const result = await db.insert(schema.hotelBookings).values(booking).returning();
    return result[0];
  }

  async updateHotelBookingPayment(id: string, utrNumber: string, paymentScreenshot?: string): Promise<HotelBooking | undefined> {
    const updateData: any = { utrNumber, paymentStatus: "paid" };
    if (paymentScreenshot) {
      updateData.paymentScreenshot = paymentScreenshot;
    }
    const result = await db.update(schema.hotelBookings)
      .set(updateData)
      .where(eq(schema.hotelBookings.id, id))
      .returning();
    return result[0];
  }

  async updateHotelBookingStatus(id: string, status: string, paymentStatus: string): Promise<HotelBooking | undefined> {
    const result = await db.update(schema.hotelBookings)
      .set({ status, paymentStatus })
      .where(eq(schema.hotelBookings.id, id))
      .returning();
    return result[0];
  }

  // Cars
  async getAllCars(): Promise<Car[]> {
    return await db.select().from(schema.cars);
  }

  async getCarById(id: string): Promise<Car | undefined> {
    const result = await db.select().from(schema.cars).where(eq(schema.cars.id, id));
    return result[0];
  }

  async getAvailableCars(): Promise<Car[]> {
    return await db.select().from(schema.cars).where(eq(schema.cars.isAvailable, true));
  }

  async createCar(car: InsertCar): Promise<Car> {
    const result = await db.insert(schema.cars).values(car).returning();
    return result[0];
  }

  async updateCar(id: string, car: UpdateCar): Promise<Car | undefined> {
    const result = await db.update(schema.cars).set(car).where(eq(schema.cars.id, id)).returning();
    return result[0];
  }

  async deleteCar(id: string): Promise<boolean> {
    const result = await db.delete(schema.cars).where(eq(schema.cars.id, id)).returning();
    return result.length > 0;
  }

  // Car Bookings
  async getAllCarBookings(): Promise<CarBooking[]> {
    return await db.select().from(schema.carBookings).orderBy(desc(schema.carBookings.bookingDate));
  }

  async getCarBookingById(id: string): Promise<CarBooking | undefined> {
    const result = await db.select().from(schema.carBookings).where(eq(schema.carBookings.id, id));
    return result[0];
  }

  async getCarBookingsByUserId(userId: string): Promise<CarBooking[]> {
    return await db.select().from(schema.carBookings).where(eq(schema.carBookings.userId, userId));
  }

  async createCarBooking(booking: ServerCarBookingInput): Promise<CarBooking> {
    const bookingReference = `CAR${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const result = await db.insert(schema.carBookings).values({
      ...booking,
      bookingReference,
      status: "pending",
      paymentStatus: "pending",
    }).returning();
    return result[0];
  }

  async updateCarBookingPayment(id: string, utrNumber: string, paymentScreenshot?: string): Promise<CarBooking | undefined> {
    const updateData: any = { utrNumber, paymentStatus: "paid" };
    if (paymentScreenshot) {
      updateData.paymentScreenshot = paymentScreenshot;
    }
    const result = await db.update(schema.carBookings)
      .set(updateData)
      .where(eq(schema.carBookings.id, id))
      .returning();
    return result[0];
  }

  async updateCarBookingStatus(id: string, status: string, paymentStatus: string): Promise<CarBooking | undefined> {
    const result = await db.update(schema.carBookings)
      .set({ status, paymentStatus })
      .where(eq(schema.carBookings.id, id))
      .returning();
    return result[0];
  }

  // Temple Information
  async getAllTempleInfo(): Promise<TempleInfo[]> {
    return await db.select().from(schema.templeInfo).orderBy(schema.templeInfo.order);
  }

  async getTempleInfoByCategory(category: string): Promise<TempleInfo[]> {
    return await db.select().from(schema.templeInfo).where(eq(schema.templeInfo.category, category));
  }

  async createTempleInfo(info: InsertTempleInfo): Promise<TempleInfo> {
    const result = await db.insert(schema.templeInfo).values(info).returning();
    return result[0];
  }

  async updateTempleInfo(id: string, updateData: UpdateTempleInfo): Promise<TempleInfo | undefined> {
    const result = await db.update(schema.templeInfo).set(updateData).where(eq(schema.templeInfo.id, id)).returning();
    return result[0];
  }

  async deleteTempleInfo(id: string): Promise<boolean> {
    const result = await db.delete(schema.templeInfo).where(eq(schema.templeInfo.id, id)).returning();
    return result.length > 0;
  }

  // Festivals
  async getAllFestivals(): Promise<Festival[]> {
    return await db.select().from(schema.festivals);
  }

  async getUpcomingFestivals(): Promise<Festival[]> {
    return await db.select().from(schema.festivals).where(eq(schema.festivals.isUpcoming, true));
  }

  async createFestival(festival: InsertFestival): Promise<Festival> {
    const result = await db.insert(schema.festivals).values(festival).returning();
    return result[0];
  }

  async updateFestival(id: string, updateData: UpdateFestival): Promise<Festival | undefined> {
    const result = await db.update(schema.festivals).set(updateData).where(eq(schema.festivals.id, id)).returning();
    return result[0];
  }

  async deleteFestival(id: string): Promise<boolean> {
    const result = await db.delete(schema.festivals).where(eq(schema.festivals.id, id)).returning();
    return result.length > 0;
  }

  // Darshan Timings
  async getAllDarshanTimings(): Promise<DarshanTiming[]> {
    return await db.select().from(schema.darshanTimings);
  }

  async createDarshanTiming(timing: InsertDarshanTiming): Promise<DarshanTiming> {
    const result = await db.insert(schema.darshanTimings).values(timing).returning();
    return result[0];
  }

  async updateDarshanTiming(id: string, updateData: UpdateDarshanTiming): Promise<DarshanTiming | undefined> {
    const result = await db.update(schema.darshanTimings).set(updateData).where(eq(schema.darshanTimings.id, id)).returning();
    return result[0];
  }

  async deleteDarshanTiming(id: string): Promise<boolean> {
    const result = await db.delete(schema.darshanTimings).where(eq(schema.darshanTimings.id, id)).returning();
    return result.length > 0;
  }

  // Aarti Schedule
  async getAllAartiSchedule(): Promise<AartiSchedule[]> {
    return await db.select().from(schema.aartiSchedule).orderBy(asc(schema.aartiSchedule.order));
  }

  async createAartiSchedule(schedule: InsertAartiSchedule): Promise<AartiSchedule> {
    const result = await db.insert(schema.aartiSchedule).values(schedule).returning();
    return result[0];
  }

  async updateAartiSchedule(id: string, updateData: UpdateAartiSchedule): Promise<AartiSchedule | undefined> {
    const result = await db.update(schema.aartiSchedule).set(updateData).where(eq(schema.aartiSchedule.id, id)).returning();
    return result[0];
  }

  async deleteAartiSchedule(id: string): Promise<boolean> {
    const result = await db.delete(schema.aartiSchedule).where(eq(schema.aartiSchedule.id, id)).returning();
    return result.length > 0;
  }

  // Partner Registration
  async getAllPartnerRegistrations(): Promise<PartnerRegistration[]> {
    return await db.select().from(schema.partnerRegistrations).orderBy(desc(schema.partnerRegistrations.submittedAt));
  }

  async getPartnerRegistrationById(id: string): Promise<PartnerRegistration | undefined> {
    const result = await db.select().from(schema.partnerRegistrations).where(eq(schema.partnerRegistrations.id, id));
    return result[0];
  }

  async getPartnerRegistrationsByUserId(userId: string): Promise<PartnerRegistration[]> {
    return await db.select().from(schema.partnerRegistrations)
      .where(eq(schema.partnerRegistrations.userId, userId))
      .orderBy(desc(schema.partnerRegistrations.submittedAt));
  }

  async getPartnerRegistrationsByStatus(status: string): Promise<PartnerRegistration[]> {
    return await db.select().from(schema.partnerRegistrations).where(eq(schema.partnerRegistrations.status, status));
  }

  async createPartnerRegistration(registration: InsertPartnerRegistration & { userId: string }): Promise<PartnerRegistration> {
    const result = await db.insert(schema.partnerRegistrations).values({
      ...registration,
      ownerEmail: registration.ownerEmail ?? null,
      gstNumber: registration.gstNumber ?? null,
      videoUrl: registration.videoUrl ?? null,
      status: "pending",
    }).returning();
    return result[0];
  }

  async updatePartnerRegistration(id: string, update: UpdatePartnerRegistration): Promise<PartnerRegistration | undefined> {
    const result = await db.update(schema.partnerRegistrations).set({
      ...update,
      reviewedAt: new Date(),
    }).where(eq(schema.partnerRegistrations.id, id)).returning();
    return result[0];
  }

  async deletePartnerRegistration(id: string): Promise<boolean> {
    const result = await db.delete(schema.partnerRegistrations).where(eq(schema.partnerRegistrations.id, id)).returning();
    return result.length > 0;
  }

  // Daily Photos
  async getAllDailyPhotos(): Promise<DailyPhoto[]> {
    return await db.select().from(schema.dailyPhotos).orderBy(asc(schema.dailyPhotos.order));
  }

  async getActiveDailyPhotos(): Promise<DailyPhoto[]> {
    return await db.select().from(schema.dailyPhotos)
      .where(eq(schema.dailyPhotos.isActive, true))
      .orderBy(desc(schema.dailyPhotos.uploadedAt));
  }

  async createDailyPhoto(photo: InsertDailyPhoto): Promise<DailyPhoto> {
    const result = await db.insert(schema.dailyPhotos).values(photo).returning();
    return result[0];
  }

  async updateDailyPhoto(id: string, updateData: UpdateDailyPhoto): Promise<DailyPhoto | undefined> {
    const result = await db.update(schema.dailyPhotos).set(updateData).where(eq(schema.dailyPhotos.id, id)).returning();
    return result[0];
  }

  async deleteDailyPhoto(id: string): Promise<boolean> {
    const result = await db.delete(schema.dailyPhotos).where(eq(schema.dailyPhotos.id, id)).returning();
    return result.length > 0;
  }

  // SEO Keywords
  async getAllSeoKeywords(): Promise<SeoKeyword[]> {
    return await db.select().from(schema.seoKeywords).orderBy(desc(schema.seoKeywords.priority));
  }

  async getActiveSeoKeywords(): Promise<SeoKeyword[]> {
    return await db.select().from(schema.seoKeywords)
      .where(eq(schema.seoKeywords.isActive, true))
      .orderBy(desc(schema.seoKeywords.priority));
  }

  async getSeoKeywordsByCategory(category: string): Promise<SeoKeyword[]> {
    return await db.select().from(schema.seoKeywords)
      .where(eq(schema.seoKeywords.category, category))
      .orderBy(desc(schema.seoKeywords.priority));
  }

  async createSeoKeyword(keyword: InsertSeoKeyword): Promise<SeoKeyword> {
    const result = await db.insert(schema.seoKeywords).values(keyword).returning();
    return result[0];
  }

  async deleteSeoKeyword(id: string): Promise<boolean> {
    const result = await db.delete(schema.seoKeywords).where(eq(schema.seoKeywords.id, id)).returning();
    return result.length > 0;
  }

  async clearSeoKeywords(): Promise<void> {
    await db.delete(schema.seoKeywords);
  }

  // SEO Agent Log
  async getSeoAgentLogs(): Promise<SeoAgentLog[]> {
    return await db.select().from(schema.seoAgentLog).orderBy(desc(schema.seoAgentLog.createdAt));
  }

  async createSeoAgentLog(log: InsertSeoAgentLog): Promise<SeoAgentLog> {
    const result = await db.insert(schema.seoAgentLog).values(log).returning();
    return result[0];
  }

  // Parking Areas
  async getAllParkingAreas(): Promise<ParkingArea[]> {
    return await db.select().from(schema.parkingAreas).orderBy(asc(schema.parkingAreas.sortOrder));
  }

  async getParkingAreaById(id: string): Promise<ParkingArea | undefined> {
    const result = await db.select().from(schema.parkingAreas).where(eq(schema.parkingAreas.id, id));
    return result[0];
  }

  async createParkingArea(area: InsertParkingArea): Promise<ParkingArea> {
    const result = await db.insert(schema.parkingAreas).values(area).returning();
    return result[0];
  }

  async updateParkingArea(id: string, update: UpdateParkingArea): Promise<ParkingArea | undefined> {
    const result = await db.update(schema.parkingAreas).set(update).where(eq(schema.parkingAreas.id, id)).returning();
    return result[0];
  }

  async deleteParkingArea(id: string): Promise<boolean> {
    const result = await db.delete(schema.parkingAreas).where(eq(schema.parkingAreas.id, id)).returning();
    return result.length > 0;
  }

  // Site Settings
  async getSetting(key: string): Promise<string | null> {
    const result = await db.select().from(schema.siteSettings).where(eq(schema.siteSettings.key, key));
    return result[0]?.value || null;
  }

  async setSetting(key: string, value: string): Promise<void> {
    const existing = await db.select().from(schema.siteSettings).where(eq(schema.siteSettings.key, key));
    if (existing.length > 0) {
      await db.update(schema.siteSettings).set({ value, updatedAt: new Date() }).where(eq(schema.siteSettings.key, key));
    } else {
      await db.insert(schema.siteSettings).values({ key, value });
    }
  }
}

// Use DatabaseStorage for persistent data
export const storage = new DatabaseStorage();

export async function seedParkingAreas() {
  try {
    const existing = await db.select().from(schema.parkingAreas);
    if (existing.length > 0) return;

    const defaultAreas: InsertParkingArea[] = [
      {
        name: "52 Bigha Parking",
        nameHi: "52 बीगा पार्किंग",
        route: "For pilgrims coming from Jaipur & Reengus",
        routeHi: "जयपुर और रींगस से आने वाले यात्रियों के लिए",
        status: "active",
        spotsLeft: 2200,
        qrImageUrl: null,
        mapUrl: "https://maps.google.com/?q=27.5957,75.2854",
        bgColor: "yellow",
        sortOrder: 0,
      },
      {
        name: "Sanwalpura Road (Gaushala Parking)",
        nameHi: "सांवलपुरा रोड (गौशाला पार्किंग)",
        route: "For pilgrims coming from Sikar & Palsana",
        routeHi: "सीकर और पलसाना से आने वाले यात्रियों के लिए",
        status: "active",
        spotsLeft: 9500,
        qrImageUrl: null,
        mapUrl: "https://maps.google.com/?q=27.5940,75.2870",
        bgColor: "green",
        sortOrder: 1,
      },
      {
        name: "Dataram Garh Parking",
        nameHi: "दाताराम गढ़ पार्किंग",
        route: "For pilgrims coming from Renwal / Lamiya Road",
        routeHi: "रेनवाल / लामिया रोड से आने वाले यात्रियों के लिए",
        status: "active",
        spotsLeft: 800,
        qrImageUrl: null,
        mapUrl: "https://maps.google.com/?q=27.5930,75.2840",
        bgColor: "pink",
        sortOrder: 2,
      },
      {
        name: "Lamiya Road Parking",
        nameHi: "लामिया रोड पार्किंग",
        route: "For pilgrims coming from Sitarampura / Johadi side",
        routeHi: "सीतारामपुरा / जोहड़ी की तरफ से आने वाले यात्रियों के लिए",
        status: "active",
        spotsLeft: 2450,
        qrImageUrl: null,
        mapUrl: "https://maps.google.com/?q=27.5920,75.2860",
        bgColor: "blue",
        sortOrder: 3,
      },
    ];

    await db.insert(schema.parkingAreas).values(defaultAreas);
    console.log("Seeded 4 default parking areas");
  } catch (error) {
    console.error("Error seeding parking areas:", error);
  }
}
