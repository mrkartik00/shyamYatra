import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Snowflake, Sun } from "lucide-react";
import { SEO } from "@/components/SEO";

export default function AartiSchedule() {
  const { data: schedule = [], isLoading } = useQuery({
    queryKey: ['/api/aarti-schedule']
  });

  return (
    <div className="p-6">
      <SEO 
        title="Aarti Schedule & Timings - Khatu Shyam Ji Mandir"
        description="Khatu Shyam Ji Mandir aarti timings - Mangla, Shringar, Bhog, Sandhya & Shayan aarti schedule for winter & summer. खातू श्याम आरती समय"
        keywords="Khatu Shyam aarti time, Khatu Shyam aarti schedule, खातू श्याम आरती, Mangla aarti timing, Shyam Baba aarti, temple aarti schedule today"
        canonical="https://shrikhatushyamyatra.com/aarti"
        pagePath="/aarti"
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">Aarti Schedule</h1>
        <p className="text-muted-foreground mt-1">Daily aarti timings for winter and summer seasons</p>
      </div>

      <div className="grid gap-2 grid-cols-2 mb-6">
        <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
          <CardContent className="py-3 flex items-center gap-2">
            <Snowflake className="h-5 w-5 text-blue-600" />
            <span className="font-medium">शीतकालीन (Winter)</span>
          </CardContent>
        </Card>
        <Card className="bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800">
          <CardContent className="py-3 flex items-center gap-2">
            <Sun className="h-5 w-5 text-orange-600" />
            <span className="font-medium">ग्रीष्मकालीन (Summer)</span>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="py-6">
                <div className="h-6 bg-muted rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-muted rounded w-full"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : schedule.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Star className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Schedule Available</h3>
            <p className="text-muted-foreground">Aarti schedule will be updated soon.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {schedule.map((aarti: any, index: number) => (
            <Card key={aarti.id} className="hover-elevate" data-testid={`card-aarti-${aarti.id}`}>
              <CardContent className="py-4">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex items-center gap-3 md:w-1/3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{aarti.name}</h3>
                      <p className="text-sm text-muted-foreground">{aarti.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 p-3 rounded-md bg-blue-50 dark:bg-blue-950/30">
                      <Snowflake className="h-4 w-4 text-blue-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Winter</p>
                        <p className="font-semibold">{aarti.winterTime}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 rounded-md bg-orange-50 dark:bg-orange-950/30">
                      <Sun className="h-4 w-4 text-orange-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Summer</p>
                        <p className="font-semibold">{aarti.summerTime}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
