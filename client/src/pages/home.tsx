import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, MapPin, Phone, Star, Users, Bus, Hotel, Mail, Facebook, Twitter, Instagram, Handshake } from "lucide-react";
import { Link } from "wouter";
import { SEO } from "@/components/SEO";
import { SiWhatsapp } from "react-icons/si";
import heroImage from "@assets/generated_images/Temple_hero_entrance_sunset_af364189.png";
import templeInterior from "@assets/generated_images/Temple_interior_deity_darshan_c79f2f3a.png";
import devotees from "@assets/generated_images/Devotees_in_prayer_bbb9d15b.png";
import festivalImage from "@assets/generated_images/Festival_celebration_scene_3a59aeb7.png";
import { PartnerRegistrationForm } from "@/components/PartnerRegistrationForm";

export default function Home() {
  return (
    <div>
      <SEO 
        title="Khatu Shyam Ji Mandir - Darshan, Bus & Hotel Booking"
        description="Complete spiritual travel platform for Khatu Shyam Ji Temple devotees. Get darshan timings, aarti schedules, festival information, and book bus & hotel online. Contact: +91 9649098116"
        canonical="https://shrikhatushyamyatra.com"
      />
      {/* Hero Section */}
      <section className="relative h-[65vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 font-serif" data-testid="text-hero-title">
            Khatu Shyam Ji Mandir
          </h1>
          <p className="text-xl sm:text-2xl md:text-3xl text-white/90 mb-2 font-devanagari">खातू श्याम जी मंदिर</p>
          <p className="text-base sm:text-lg md:text-xl text-white/80 mb-8 max-w-2xl mx-auto">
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
            <div className="flex items-center gap-4">
              <a 
                href="tel:9649098116"
                className="flex items-center gap-2 text-white hover:text-accent transition-colors"
                data-testid="link-hero-contact"
              >
                <Phone className="w-5 h-5" />
                <span className="text-lg font-semibold">9649098116</span>
              </a>
              <a
                href="https://wa.me/919649098116"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                data-testid="button-hero-whatsapp"
              >
                <SiWhatsapp className="w-5 h-5" />
                <span className="font-semibold">WhatsApp</span>
              </a>
            </div>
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
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 font-serif" data-testid="text-section-temple-info">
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
                <CardTitle className="text-2xl">Aarti Schedule</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 font-semibold text-foreground">आरती</th>
                        <th className="text-left py-2 font-semibold text-foreground">शीतकालीन</th>
                        <th className="text-left py-2 font-semibold text-foreground">ग्रीष्मकालीन</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      <tr className="border-b">
                        <td className="py-2">मंगला आरती</td>
                        <td className="py-2">5:30</td>
                        <td className="py-2">4:30</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2">श्रृंगार आरती</td>
                        <td className="py-2">8:00</td>
                        <td className="py-2">7:00</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2">भोग आरती</td>
                        <td className="py-2">12:30</td>
                        <td className="py-2">12:30</td>
                      </tr>
                      <tr className="border-b">
                        <td className="py-2">संध्या आरती</td>
                        <td className="py-2">6:30</td>
                        <td className="py-2">7:30</td>
                      </tr>
                      <tr>
                        <td className="py-2">शयन आरती</td>
                        <td className="py-2">9:00</td>
                        <td className="py-2">10:00</td>
                      </tr>
                    </tbody>
                  </table>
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
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-card-foreground mb-4 font-serif" data-testid="text-section-booking">
              Plan Your Journey
            </h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
            <p className="text-sm sm:text-base text-muted-foreground mt-4">Book bus tickets and hotel accommodations for your darshan</p>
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
                    <h3 className="text-xl sm:text-2xl font-semibold mb-2">Book Your Bus Journey</h3>
                    <p className="text-sm sm:text-base text-muted-foreground mb-6">
                      Comfortable and safe travel to Khatu Shyam Ji Temple
                    </p>
                    <Button size="lg" asChild data-testid="button-search-buses">
                      <Link href="/buses">Search Available Buses</Link>
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="hotel" className="space-y-6">
                  <div className="text-center py-8">
                    <Hotel className="w-16 h-16 text-primary mx-auto mb-4" />
                    <h3 className="text-xl sm:text-2xl font-semibold mb-2">Book Your Stay</h3>
                    <p className="text-sm sm:text-base text-muted-foreground mb-6">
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
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-6 font-serif" data-testid="text-section-history">
                Temple History & Significance
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p className="text-sm sm:text-base leading-relaxed">
                  Khatu Shyam Ji Temple is one of the most sacred pilgrimage sites dedicated to Barbarika, 
                  the grandson of Bhima from the Mahabharata. The temple holds immense religious significance 
                  for devotees across India.
                </p>
                <p className="text-sm sm:text-base leading-relaxed">
                  Located in Khatu village of Sikar district in Rajasthan, the temple attracts millions of 
                  devotees every year, especially during the Phalguna Mela. The deity is believed to fulfill 
                  the wishes of true devotees who visit with pure hearts.
                </p>
                <p className="text-sm sm:text-base leading-relaxed">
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
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-card-foreground mb-4 font-serif" data-testid="text-section-guidelines">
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

          <div className="max-w-2xl mx-auto">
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
          </div>
        </div>
      </section>

      {/* Partner Registration Section */}
      <section id="partner-registration" className="py-16 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Handshake className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 font-serif" data-testid="text-partner-section-title">
              Partner With Us
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Apna Hotel ya Bus Service hamare platform par list karein aur lakho devotees tak pahunchein
            </p>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full mt-4"></div>
          </div>
          
          <PartnerRegistrationForm />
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
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4" />
                  <a 
                    href="tel:+919649098116" 
                    className="hover:text-primary transition-colors"
                    itemProp="telephone"
                    data-testid="link-footer-phone"
                  >
                    +91 9649098116
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <SiWhatsapp className="w-4 h-4 text-green-500" />
                  <a 
                    href="https://wa.me/919649098116" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors"
                    data-testid="link-footer-whatsapp"
                  >
                    WhatsApp: +91 9649098116
                  </a>
                </div>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <a 
                    href="mailto:info@khatushyamji.com"
                    className="hover:text-primary transition-colors"
                    itemProp="email"
                  >
                    info@khatushyamji.com
                  </a>
                </p>
                <p className="flex items-center gap-2" itemProp="address" itemScope itemType="https://schema.org/PostalAddress">
                  <MapPin className="w-4 h-4" />
                  <span itemProp="addressLocality">Khatu</span>, <span itemProp="addressRegion">Sikar, Rajasthan</span>
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-secondary-foreground/20 pt-8 text-center text-sm">
            <p>&copy; 2024 Khatu Shyam Ji Mandir. All rights reserved.</p>
            <p className="mt-2 text-secondary-foreground/70">Contact: <a href="tel:+919649098116" className="hover:text-primary transition-colors font-semibold">+91 9649098116</a></p>
            <p className="mt-2 text-secondary-foreground/70">Jai Shri Shyam | जय श्री श्याम</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Import Camera icon that was missing
import { Camera } from "lucide-react";
