import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Sun, Moon, Info } from "lucide-react";
import { SEO } from "@/components/SEO";

export default function DarshanTimings() {
  const { data: timings = [], isLoading } = useQuery({
    queryKey: ['/api/darshan-timings']
  });

  return (
    <div className="p-6">
      <SEO 
        title="Darshan Timings - Khatu Shyam Ji Mandir Today"
        description="Khatu Shyam Ji Mandir darshan timings today. Morning & evening darshan schedule, special darshan on Ekadashi & festivals. Plan your Shyam Yatra visit. खातू श्याम दर्शन समय"
        keywords="Khatu Shyam darshan timing, Khatu Shyam darshan time today, खातू श्याम दर्शन समय, Shyam Baba darshan schedule, temple darshan hours, Khatu Shyam mandir timing"
        canonical="https://shrikhatushyamyatra.com/darshan"
        pagePath="/darshan"
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">Darshan Timings</h1>
        <p className="text-muted-foreground mt-1">View temple darshan schedule for all days</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-3">
                <div className="h-6 bg-muted rounded w-24"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-muted rounded w-full"></div>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : timings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Timings Available</h3>
            <p className="text-muted-foreground">Darshan timings will be updated soon.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {timings.map((timing: any) => (
            <Card key={timing.id} className="hover-elevate" data-testid={`card-darshan-${timing.id}`}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <span>{timing.day}</span>
                  <Badge variant="outline">
                    <Clock className="h-3 w-3 mr-1" />
                    Daily
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-md bg-amber-100 dark:bg-amber-900/30">
                    <Sun className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Morning Darshan</p>
                    <p className="text-lg font-semibold text-primary">
                      {timing.morningOpen} - {timing.morningClose}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-md bg-indigo-100 dark:bg-indigo-900/30">
                    <Moon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Evening Darshan</p>
                    <p className="text-lg font-semibold text-primary">
                      {timing.eveningOpen} - {timing.eveningClose}
                    </p>
                  </div>
                </div>

                {timing.specialNotes && (
                  <div className="flex items-start gap-2 pt-2 border-t">
                    <Info className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-muted-foreground">{timing.specialNotes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
