import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, MapPin, Phone, Star, Users, Bus, Hotel, Mail, Facebook, Twitter, Instagram } from "lucide-react";
import { Link } from "wouter";
import heroImage from "@assets/generated_images/Temple_hero_entrance_sunset_af364189.png";
import templeInterior from "@assets/generated_images/Temple_interior_deity_darshan_c79f2f3a.png";
import devotees from "@assets/generated_images/Devotees_in_prayer_bbb9d15b.png";
import festivalImage from "@assets/generated_images/Festival_celebration_scene_3a59aeb7.png";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 font-serif" data-testid="text-hero-title">
            खातू श्याम जी मंदिर
          </h1>
          <p className="text-2xl md:text-3xl text-white/90 mb-2">Khatu Shyam Ji Mandir</p>
          <p className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            Plan your sacred darshan journey with complete travel arrangements
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
            <Button 
              size="lg" 
              className="bg-primary text-primary-foreground hover-elevate active-elevate-2 text-lg px-8"
              asChild
              data-testid="button-plan-darshan"
            >
              <Link href="#booking">Plan Your Darshan</Link>
            </Button>
            <a 
              href="tel:9649098116"
              className="flex items-center gap-2 text-white hover:text-accent transition-colors"
              data-testid="link-hero-contact"
            >
              <Phone className="w-5 h-5" />
              <span className="text-lg font-semibold">9649098116</span>
            </a>
          </div>
          
          <div className="bg-accent/20 backdrop-blur-md border border-accent/30 rounded-md px-6 py-3 inline-block">
            <p className="text-white text-sm">
              <span className="font-semibold">Next Festival:</span> Shyam Baba Mela - March 15, 2024
            </p>
          </div>
        </div>
      </section>

      {/* Temple Information Dashboard */}
      <section className="py-16 px-4 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 font-serif" data-testid="text-section-temple-info">
              Temple Information
            </h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="hover-elevate" data-testid="card-darshan-timings">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-md flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">Darshan Timings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-semibold text-foreground">Morning Darshan</p>
                  <p className="text-muted-foreground">5:30 AM - 12:00 PM</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">Evening Darshan</p>
                  <p className="text-muted-foreground">4:00 PM - 9:00 PM</p>
                </div>
                <p className="text-sm text-muted-foreground pt-2">
                  Special darshan available on festivals
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-aarti-schedule">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/20 rounded-md flex items-center justify-center mb-4">
                  <Calendar className="w-6 h-6 text-accent-foreground" />
                </div>
                <CardTitle className="text-2xl">Today's Aarti</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-semibold text-foreground">Mangala Aarti</p>
                  <p className="text-muted-foreground">5:30 AM</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">Sandhya Aarti</p>
                  <p className="text-muted-foreground">7:00 PM</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">Shayan Aarti</p>
                  <p className="text-muted-foreground">9:00 PM</p>
                </div>
              </CardContent>
            </Card>

            <Card className="hover-elevate border-destructive/30" data-testid="card-upcoming-festivals">
              <CardHeader>
                <div className="w-12 h-12 bg-destructive/10 rounded-md flex items-center justify-center mb-4">
                  <Star className="w-6 h-6 text-destructive" />
                </div>
                <CardTitle className="text-2xl">Upcoming Festivals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="font-semibold text-foreground">Shyam Baba Mela</p>
                  <p className="text-muted-foreground">March 15, 2024</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">Janmashtami</p>
                  <p className="text-muted-foreground">August 26, 2024</p>
                </div>
                <div>
                  <p className="font-semibold text-foreground">Diwali Celebration</p>
                  <p className="text-muted-foreground">November 1, 2024</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Booking Hub Section */}
      <section id="booking" className="py-16 px-4 bg-card">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-card-foreground mb-4 font-serif" data-testid="text-section-booking">
              Plan Your Journey
            </h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
            <p className="text-muted-foreground mt-4">Book bus tickets and hotel accommodations for your darshan</p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Tabs defaultValue="bus" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6" data-testid="tabs-booking">
                  <TabsTrigger value="bus" className="text-base" data-testid="tab-bus">
                    <Bus className="w-4 h-4 mr-2" />
                    Bus Booking
                  </TabsTrigger>
                  <TabsTrigger value="hotel" className="text-base" data-testid="tab-hotel">
                    <Hotel className="w-4 h-4 mr-2" />
                    Hotel Booking
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="bus" className="space-y-6">
                  <div className="text-center py-8">
                    <Bus className="w-16 h-16 text-primary mx-auto mb-4" />
                    <h3 className="text-2xl font-semibold mb-2">Book Your Bus Journey</h3>
                    <p className="text-muted-foreground mb-6">
                      Comfortable and safe travel to Khatu Shyam Ji Mandir
                    </p>
                    <Button size="lg" asChild data-testid="button-search-buses">
                      <Link href="/buses">Search Available Buses</Link>
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="hotel" className="space-y-6">
                  <div className="text-center py-8">
                    <Hotel className="w-16 h-16 text-primary mx-auto mb-4" />
                    <h3 className="text-2xl font-semibold mb-2">Book Your Stay</h3>
                    <p className="text-muted-foreground mb-6">
                      Comfortable accommodations near the temple
                    </p>
                    <Button size="lg" asChild data-testid="button-search-hotels">
                      <Link href="/hotels">Search Available Hotels</Link>
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Temple History & Significance */}
      <section className="py-16 px-4 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6 font-serif" data-testid="text-section-history">
                Temple History & Significance
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p className="leading-relaxed">
                  Khatu Shyam Ji Mandir is one of the most sacred pilgrimage sites dedicated to Barbarika, 
                  the grandson of Bhima from the Mahabharata. The temple holds immense religious significance 
                  for devotees across India.
                </p>
                <p className="leading-relaxed">
                  Located in Khatu village of Sikar district in Rajasthan, the temple attracts millions of 
                  devotees every year, especially during the Phalguna Mela. The deity is believed to fulfill 
                  the wishes of true devotees who visit with pure hearts.
                </p>
                <p className="leading-relaxed">
                  The temple's unique architecture showcases traditional Rajasthani design with beautiful 
                  marble work and intricate carvings. The serene atmosphere provides a perfect setting for 
                  spiritual reflection and devotion.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <img 
                src={templeInterior} 
                alt="Temple Interior" 
                className="rounded-md w-full h-64 object-cover hover-elevate"
                data-testid="img-temple-interior"
              />
              <img 
                src={devotees} 
                alt="Devotees in Prayer" 
                className="rounded-md w-full h-64 object-cover hover-elevate"
                data-testid="img-devotees"
              />
              <img 
                src={festivalImage} 
                alt="Festival Celebration" 
                className="rounded-md w-full h-64 object-cover col-span-2 hover-elevate"
                data-testid="img-festival"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Visitor Guidelines */}
      <section className="py-16 px-4 bg-card">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-card-foreground mb-4 font-serif" data-testid="text-section-guidelines">
              Visitor Guidelines & Resources
            </h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover-elevate" data-testid="card-dress-code">
              <CardHeader>
                <Users className="w-8 h-8 text-primary mb-2" />
                <CardTitle>Dress Code</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Traditional and modest clothing is recommended. Please cover your head while entering the main temple.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-photography">
              <CardHeader>
                <Camera className="w-8 h-8 text-primary mb-2" />
                <CardTitle>Photography</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Photography is allowed in designated areas. Please avoid using flash inside the main sanctum.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-prasad">
              <CardHeader>
                <Star className="w-8 h-8 text-accent-foreground mb-2" />
                <CardTitle>Prasad & Offerings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Prasad can be purchased from authorized counters. Offerings include flowers, coconut, and sweets.
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-special-darshan">
              <CardHeader>
                <Clock className="w-8 h-8 text-destructive mb-2" />
                <CardTitle>Special Darshan</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  VIP darshan tickets are available for faster access. Book in advance during festival seasons.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact & Support */}
      <section className="py-16 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4 font-serif" data-testid="text-section-contact">
              Contact & Booking Support
            </h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="hover-elevate">
              <CardHeader>
                <CardTitle className="text-2xl">Get in Touch</CardTitle>
                <CardDescription>We're here to help you plan your spiritual journey</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <a 
                  href="tel:9649098116" 
                  className="flex items-center gap-4 p-4 bg-primary/10 rounded-md hover-elevate active-elevate-2 transition-all"
                  data-testid="link-phone-contact"
                >
                  <div className="w-12 h-12 bg-primary rounded-md flex items-center justify-center">
                    <Phone className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Call us for bookings</p>
                    <p className="text-2xl font-bold text-primary">9649098116</p>
                  </div>
                </a>

                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                    <span className="text-muted-foreground">info@khatushyamji.com</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-muted-foreground" />
                    <span className="text-muted-foreground">Support: 24/7 Available</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-muted-foreground" />
                    <span className="text-muted-foreground">Khatu, Sikar District, Rajasthan</span>
                  </div>
                </div>

                <div className="pt-4">
                  <p className="text-sm font-semibold mb-2">Follow Us</p>
                  <div className="flex gap-3">
                    <Button size="icon" variant="outline" data-testid="button-facebook">
                      <Facebook className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="outline" data-testid="button-twitter">
                      <Twitter className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="outline" data-testid="button-instagram">
                      <Instagram className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <CardTitle className="text-2xl">Send us a Message</CardTitle>
                <CardDescription>We'll get back to you within 24 hours</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Name</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-md border border-input bg-background"
                      placeholder="Your name"
                      data-testid="input-contact-name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Email</label>
                    <input 
                      type="email" 
                      className="w-full px-4 py-3 rounded-md border border-input bg-background"
                      placeholder="your@email.com"
                      data-testid="input-contact-email"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Message</label>
                    <textarea 
                      className="w-full px-4 py-3 rounded-md border border-input bg-background resize-none"
                      rows={4}
                      placeholder="How can we help you?"
                      data-testid="input-contact-message"
                    ></textarea>
                  </div>
                  <Button type="submit" className="w-full" size="lg" data-testid="button-send-message">
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary text-secondary-foreground py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-bold mb-4 font-serif">Temple Information</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="#" className="hover:text-primary transition-colors">History</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Darshan Timings</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Festivals</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Photo Gallery</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4 font-serif">Booking Services</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="/buses" className="hover:text-primary transition-colors">Bus Tickets</Link></li>
                <li><Link href="/hotels" className="hover:text-primary transition-colors">Hotel Rooms</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Travel Packages</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Group Bookings</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4 font-serif">Devotee Resources</h3>
              <ul className="space-y-2 text-sm">
                <li><Link href="#" className="hover:text-primary transition-colors">Prayer Times</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Guidelines</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">FAQs</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Donations</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4 font-serif">Contact Us</h3>
              <div className="space-y-3 text-sm">
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  9649098116
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  info@khatushyamji.com
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Khatu, Sikar, Rajasthan
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-secondary-foreground/20 pt-8 text-center text-sm">
            <p>&copy; 2024 Khatu Shyam Ji Mandir. All rights reserved.</p>
            <p className="mt-2 text-secondary-foreground/70">Jai Shri Shyam | जय श्री श्याम</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Import Camera icon that was missing
import { Camera } from "lucide-react";
