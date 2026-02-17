import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, PartyPopper, Sparkles } from "lucide-react";
import { SEO } from "@/components/SEO";

export default function Festivals() {
  const { data: festivals = [], isLoading } = useQuery({
    queryKey: ['/api/festivals']
  });

  const upcomingFestivals = festivals.filter((f: any) => f.isUpcoming);
  const pastFestivals = festivals.filter((f: any) => !f.isUpcoming);

  return (
    <div className="p-6">
      <SEO 
        title="Upcoming Festivals & Mela - Khatu Shyam Ji Mandir 2026"
        description="Khatu Shyam Ji Mandir festivals 2026 - Phalguna Mela, Shyam Baba Mela, Ekadashi dates & celebrations. Plan your Shyam Yatra during festivals. खातू श्याम मेला"
        keywords="Khatu Shyam festival, Khatu Shyam mela 2026, खातू श्याम मेला, Phalguna mela Khatu, Shyam Baba festival, Ekadashi Khatu Shyam, upcoming festivals at temple"
        canonical="https://shrikhatushyamyatra.com/festivals"
        pagePath="/festivals"
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">Festivals & Celebrations</h1>
        <p className="text-muted-foreground mt-1">Plan your visit during special temple celebrations</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/3"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-full"></div>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : festivals.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Festivals Listed</h3>
            <p className="text-muted-foreground">Festival information will be updated soon.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {upcomingFestivals.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">Upcoming Festivals</h2>
                <Badge variant="secondary">{upcomingFestivals.length}</Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcomingFestivals.map((festival: any) => (
                  <Card key={festival.id} className="hover-elevate border-primary/20" data-testid={`card-festival-${festival.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="text-xl">{festival.name}</CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <Calendar className="h-3 w-3" />
                            {festival.date}
                          </CardDescription>
                        </div>
                        <Badge className="bg-primary/10 text-primary border-0">
                          <PartyPopper className="h-3 w-3 mr-1" />
                          Upcoming
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">{festival.description}</p>
                      <div className="pt-2 border-t">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Significance</p>
                        <p className="text-sm">{festival.significance}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {pastFestivals.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold text-muted-foreground">Past Festivals</h2>
                <Badge variant="outline">{pastFestivals.length}</Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pastFestivals.map((festival: any) => (
                  <Card key={festival.id} className="opacity-75" data-testid={`card-festival-${festival.id}`}>
                    <CardHeader>
                      <CardTitle className="text-lg">{festival.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {festival.date}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{festival.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
