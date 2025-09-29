import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { 
  CalendarCheck, 
  Smile, 
  TrendingUp, 
  Target,
  Edit,
  Download
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { format, subDays, parseISO } from "date-fns";

export default function Tracking() {
  const [timeRange, setTimeRange] = useState("30");

  // Get mood entries for the last 30 days
  const startDate = useMemo(() => subDays(new Date(), parseInt(timeRange)), [timeRange]);
  const endDate = useMemo(() => new Date(), []);

  const { data: moodEntries = [], isLoading } = useQuery({
    queryKey: ["/api/mood-entries", { 
      userId: "anonymous", 
      startDate: startDate.toISOString(), 
      endDate: endDate.toISOString() 
    }],
  });

  const { data: insights } = useQuery({
    queryKey: ["/api/mood-insights", { userId: "anonymous" }],
  });

  // Process mood data for charts
  const chartData = useMemo(() => {
    const data = moodEntries
      .filter((entry: any) => entry.createdAt)
      .map((entry: any) => ({
        date: format(parseISO(entry.createdAt), "MMM dd"),
        mood: entry.moodRating,
        energy: entry.energyLevel,
        fullDate: entry.createdAt,
      }))
      .sort((a: any, b: any) => new Date(a.fullDate).getTime() - new Date(b.fullDate).getTime());
    
    return data;
  }, [moodEntries]);

  // Calculate weekly averages
  const weeklyData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map(day => {
      const dayEntries = moodEntries.filter((entry: any) => {
        const entryDay = format(parseISO(entry.createdAt), "EEE");
        return entryDay === day;
      });
      
      const avgMood = dayEntries.length > 0 
        ? dayEntries.reduce((sum: number, entry: any) => sum + entry.moodRating, 0) / dayEntries.length
        : 0;
        
      return { day, mood: Math.round(avgMood * 10) / 10 };
    });
  }, [moodEntries]);

  // Calculate stats
  const stats = useMemo(() => {
    if (moodEntries.length === 0) {
      return {
        streakDays: 0,
        avgMood: 0,
        improvement: 0,
        goalsAchieved: "0/10"
      };
    }

    const avgMood = moodEntries.reduce((sum: number, entry: any) => sum + entry.moodRating, 0) / moodEntries.length;
    
    // Calculate streak (consecutive days with entries)
    const sortedEntries = [...moodEntries].sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (const entry of sortedEntries) {
      const entryDate = new Date(entry.createdAt);
      entryDate.setHours(0, 0, 0, 0);
      
      if (entryDate.getTime() === currentDate.getTime()) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (entryDate.getTime() === currentDate.getTime() + 86400000) {
        // Skip if it's tomorrow (in case of timezone differences)
        continue;
      } else {
        break;
      }
    }

    // Simple improvement calculation based on first vs last 5 entries
    const recentEntries = sortedEntries.slice(0, 5);
    const oldEntries = sortedEntries.slice(-5);
    
    const recentAvg = recentEntries.reduce((sum: number, entry: any) => sum + entry.moodRating, 0) / recentEntries.length;
    const oldAvg = oldEntries.reduce((sum: number, entry: any) => sum + entry.moodRating, 0) / oldEntries.length;
    const improvement = Math.round(((recentAvg - oldAvg) / oldAvg) * 100);

    return {
      streakDays: streak,
      avgMood: Math.round(avgMood * 10) / 10,
      improvement: improvement > 0 ? `+${improvement}%` : `${improvement}%`,
      goalsAchieved: `${Math.min(streak, 10)}/10`
    };
  }, [moodEntries]);

  if (isLoading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p>Loading tracking data...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4">Mood & Progress Tracking</h2>
          <p className="text-lg text-muted-foreground">
            Monitor your mental health journey with detailed analytics and insights.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="card-shadow text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <CalendarCheck className="text-primary" size={24} />
              </div>
              <h3 className="text-2xl font-bold text-primary" data-testid="text-streak-days">
                {stats.streakDays}
              </h3>
              <p className="text-muted-foreground">Day Streak</p>
            </CardContent>
          </Card>
          
          <Card className="card-shadow text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Smile className="text-secondary" size={24} />
              </div>
              <h3 className="text-2xl font-bold text-secondary" data-testid="text-avg-mood">
                {stats.avgMood}
              </h3>
              <p className="text-muted-foreground">Avg Mood</p>
            </CardContent>
          </Card>
          
          <Card className="card-shadow text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-accent/50 rounded-lg flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="text-primary" size={24} />
              </div>
              <h3 className="text-2xl font-bold text-primary" data-testid="text-improvement">
                {stats.improvement}
              </h3>
              <p className="text-muted-foreground">Improvement</p>
            </CardContent>
          </Card>
          
          <Card className="card-shadow text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Target className="text-primary" size={24} />
              </div>
              <h3 className="text-2xl font-bold text-primary" data-testid="text-goals-achieved">
                {stats.goalsAchieved}
              </h3>
              <p className="text-muted-foreground">Goals Met</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card className="card-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Mood Trends</CardTitle>
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger className="w-32" data-testid="select-time-range">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 days</SelectItem>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 3 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[1, 10]} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="mood" 
                      stroke="hsl(243, 75%, 59%)" 
                      strokeWidth={2}
                      dot={{ fill: "hsl(243, 75%, 59%)" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="card-shadow">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Weekly Patterns</CardTitle>
                <Button variant="outline" size="sm" data-testid="button-export-data">
                  <Download size={16} className="mr-2" />
                  Export Data
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis domain={[0, 10]} />
                    <Tooltip />
                    <Bar 
                      dataKey="mood" 
                      fill="hsl(160, 60%, 45%)" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Tracking */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Recent Entries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {moodEntries.slice(0, 5).map((entry: any, index: number) => {
                    const moodColor = entry.moodRating >= 7 ? "bg-secondary" : 
                                     entry.moodRating >= 5 ? "bg-yellow-500" : "bg-destructive";
                    
                    return (
                      <div key={entry.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className={`w-8 h-8 ${moodColor} rounded-full flex items-center justify-center`}>
                            <span className="text-white text-sm font-bold">{entry.moodRating}</span>
                          </div>
                          <div>
                            <p className="font-medium" data-testid={`text-entry-date-${index}`}>
                              {format(parseISO(entry.createdAt), "MMMM d, yyyy 'at' h:mm a")}
                            </p>
                            {entry.notes && (
                              <p className="text-sm text-muted-foreground" data-testid={`text-entry-notes-${index}`}>
                                {entry.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" data-testid={`button-edit-entry-${index}`}>
                          <Edit size={16} />
                        </Button>
                      </div>
                    );
                  })}
                  
                  {moodEntries.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No mood entries yet. Start tracking your mood to see insights here!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Goals & Milestones</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Daily Check-ins</p>
                      <p className="text-sm text-muted-foreground">{stats.streakDays}/14 days</p>
                    </div>
                    <div className="w-16 bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all" 
                        style={{ width: `${Math.min((stats.streakDays / 14) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Mood Improvement</p>
                      <p className="text-sm text-muted-foreground">Target: +10%</p>
                    </div>
                    <div className="w-16 bg-muted rounded-full h-2">
                      <div 
                        className="bg-secondary h-2 rounded-full transition-all" 
                        style={{ width: "80%" }}
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Consistency</p>
                      <p className="text-sm text-muted-foreground">Track weekly</p>
                    </div>
                    <div className="w-16 bg-muted rounded-full h-2">
                      <div 
                        className="bg-accent/50 h-2 rounded-full transition-all" 
                        style={{ width: "70%" }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {insights?.insights?.map((insight: string, index: number) => (
                    <div key={index} className="p-3 bg-primary/5 rounded-lg">
                      <p className="text-sm" data-testid={`text-insight-${index}`}>
                        <strong>Insight:</strong> {insight}
                      </p>
                    </div>
                  )) || (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        Track your mood for a few days to see personalized insights!
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
