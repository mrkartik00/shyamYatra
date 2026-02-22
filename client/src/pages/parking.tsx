import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapPin, Navigation, Phone, QrCode, Loader2 } from "lucide-react";
import { SEO } from "@/components/SEO";
import type { ParkingArea } from "@shared/schema";

import qr52Bigha from "@assets/IMG-20260221-WA0007_1771723211141.jpg";
import qrDataramGarh from "@assets/IMG-20260221-WA0005_1771723211191.jpg";
import qrSanwalpura from "@assets/IMG-20260221-WA0008_1771723211221.jpg";
import qrLamiyaRoad from "@assets/IMG-20260221-WA0006_1771723211284.jpg";

const fallbackQrMap: Record<string, string> = {
  "52-bigha": qr52Bigha,
  "sanwalpura": qrSanwalpura,
  "dataram-garh": qrDataramGarh,
  "lamiya-road": qrLamiyaRoad,
};

const staticParkingAreas = [
  {
    id: "52-bigha",
    name: "52 Bigha Parking",
    nameHi: "52 बीगा पार्किंग",
    route: "For pilgrims coming from Jaipur & Reengus",
    routeHi: "जयपुर और रींगस से आने वाले यात्रियों के लिए",
    status: "active",
    spotsLeft: 2200,
    qrImageUrl: null as string | null,
    mapUrl: "https://maps.google.com/?q=27.5957,75.2854",
    bgColor: "yellow",
    sortOrder: 0,
  },
  {
    id: "sanwalpura",
    name: "Sanwalpura Road (Gaushala Parking)",
    nameHi: "सांवलपुरा रोड (गौशाला पार्किंग)",
    route: "For pilgrims coming from Sikar & Palsana",
    routeHi: "सीकर और पलसाना से आने वाले यात्रियों के लिए",
    status: "active",
    spotsLeft: 9500,
    qrImageUrl: null as string | null,
    mapUrl: "https://maps.google.com/?q=27.5940,75.2870",
    bgColor: "green",
    sortOrder: 1,
  },
  {
    id: "dataram-garh",
    name: "Dataram Garh Parking",
    nameHi: "दाताराम गढ़ पार्किंग",
    route: "For pilgrims coming from Renwal / Lamiya Road",
    routeHi: "रेनवाल / लामिया रोड से आने वाले यात्रियों के लिए",
    status: "active",
    spotsLeft: 800,
    qrImageUrl: null as string | null,
    mapUrl: "https://maps.google.com/?q=27.5930,75.2840",
    bgColor: "pink",
    sortOrder: 2,
  },
  {
    id: "lamiya-road",
    name: "Lamiya Road Parking",
    nameHi: "लामिया रोड पार्किंग",
    route: "For pilgrims coming from Sitarampura / Johadi side",
    routeHi: "सीतारामपुरा / जोहड़ी की तरफ से आने वाले यात्रियों के लिए",
    status: "active",
    spotsLeft: 2450,
    qrImageUrl: null as string | null,
    mapUrl: "https://maps.google.com/?q=27.5920,75.2860",
    bgColor: "blue",
    sortOrder: 3,
  },
];

function getBgClass(color: string) {
  const map: Record<string, string> = {
    yellow: "bg-yellow-50 dark:bg-yellow-950/30",
    green: "bg-green-50 dark:bg-green-950/30",
    pink: "bg-pink-50 dark:bg-pink-950/30",
    blue: "bg-sky-50 dark:bg-sky-950/30",
    orange: "bg-orange-50 dark:bg-orange-950/30",
    purple: "bg-purple-50 dark:bg-purple-950/30",
  };
  return map[color] || map.yellow;
}

function getQrImage(area: { id: string; qrImageUrl: string | null }) {
  return area.qrImageUrl || fallbackQrMap[area.id] || "";
}

export default function Parking() {
  const { data: apiAreas, isLoading } = useQuery<ParkingArea[]>({
    queryKey: ["/api/parking"],
  });

  const parkingAreas = apiAreas && apiAreas.length > 0 ? apiAreas : staticParkingAreas;

  return (
    <>
      <SEO
        title="Parking Status & Directions | Khatu Shyam Ji Mandir"
        description="Live parking status and QR code navigation for Khatu Shyam Ji Temple. Find parking at 52 Bigha, Sanwalpura, Dataram Garh, and Lamiya Road."
        pagePath="/parking"
      />

      <div className="container max-w-4xl mx-auto px-4 py-6 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold" data-testid="text-parking-title">
                Parking Status & Directions
              </h1>
              <p className="text-sm text-muted-foreground" data-testid="text-parking-subtitle">
                पार्किंग स्थिति और दिशा-निर्देश
              </p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Scan the QR code for Google Maps navigation to each parking area near Khatu Shyam Ji Temple.
          </p>
        </div>

        <div className="rounded-md border bg-blue-600 dark:bg-blue-800 p-4 text-white">
          <div className="flex items-center gap-2 mb-1">
            <Phone className="h-4 w-4" />
            <span className="font-semibold text-sm">Police Helpline / पुलिस सहायता</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <a href="tel:112" className="flex items-center gap-1 hover:underline" data-testid="link-police-112">
              <Phone className="h-3 w-3" /> 112
            </a>
            <a href="tel:+919667600788" className="flex items-center gap-1 hover:underline" data-testid="link-police-phone">
              <Phone className="h-3 w-3" /> +91 96676 00788
            </a>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse" data-testid="table-parking">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 text-sm font-semibold">Route / Direction</th>
                    <th className="text-left p-3 text-sm font-semibold">Parking & Status</th>
                    <th className="text-center p-3 text-sm font-semibold">QR / Navigation</th>
                  </tr>
                </thead>
                <tbody>
                  {parkingAreas.map((area) => {
                    const qrImg = getQrImage(area);
                    return (
                      <tr key={area.id} className="border-b last:border-0" data-testid={`row-parking-${area.id}`}>
                        <td className="p-3">
                          <p className="text-sm font-medium">{area.route}</p>
                          <p className="text-xs text-muted-foreground">{area.routeHi}</p>
                        </td>
                        <td className="p-3">
                          <p className="font-semibold text-sm">{area.name}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <Badge variant={area.status === "active" ? "default" : "secondary"} className={area.status === "active" ? "bg-green-600 text-white" : ""}>
                              {area.status === "active" ? "ACTIVE" : "FULL"}
                            </Badge>
                            <span className="text-xs text-muted-foreground">({area.spotsLeft.toLocaleString()} spots left)</span>
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {qrImg && (
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline" data-testid={`button-qr-${area.id}`}>
                                    <QrCode className="h-4 w-4 mr-1" />
                                    QR Code
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                  <DialogHeader>
                                    <DialogTitle>{area.nameHi}</DialogTitle>
                                  </DialogHeader>
                                  <img src={qrImg} alt={`QR Code for ${area.name}`} className="w-full rounded-md" />
                                </DialogContent>
                              </Dialog>
                            )}
                            <a href={area.mapUrl} target="_blank" rel="noopener noreferrer">
                              <Button size="icon" variant="default" data-testid={`button-navigate-${area.id}`}>
                                <Navigation className="h-4 w-4" />
                              </Button>
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-3">
              {parkingAreas.map((area) => {
                const qrImg = getQrImage(area);
                return (
                  <Card key={area.id} className={`p-4 ${getBgClass(area.bgColor)}`} data-testid={`card-parking-${area.id}`}>
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-bold text-base">{area.name}</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">{area.nameHi}</p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={area.status === "active" ? "default" : "secondary"} className={area.status === "active" ? "bg-green-600 text-white" : ""}>
                          {area.status === "active" ? "ACTIVE" : "FULL"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">({area.spotsLeft.toLocaleString()} spots left)</span>
                      </div>

                      <p className="text-sm text-muted-foreground">{area.route}</p>

                      <div className="flex items-center gap-2">
                        {qrImg && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline" className="flex-1" data-testid={`button-qr-mobile-${area.id}`}>
                                <QrCode className="h-4 w-4 mr-1" />
                                Scan QR
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                              <DialogHeader>
                                <DialogTitle>{area.nameHi}</DialogTitle>
                              </DialogHeader>
                              <img src={qrImg} alt={`QR Code for ${area.name}`} className="w-full rounded-md" />
                            </DialogContent>
                          </Dialog>
                        )}
                        <a href={area.mapUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                          <Button size="sm" variant="default" className="w-full" data-testid={`button-navigate-mobile-${area.id}`}>
                            <Navigation className="h-4 w-4 mr-1" />
                            Navigate
                          </Button>
                        </a>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}
