import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  ClipboardList, 
  Bot, 
  MapPin, 
  Calendar,
  TrendingUp,
  MessageCircle,
  ChartLine,
  Smile
} from "lucide-react";
import MoodTracker from "@/components/mood-tracker";

export default function Home() {
  const recentActivities = [
    {
      icon: Smile,
      title: "Mood Check-in",
      description: "Feeling good - 2 hours ago",
      color: "bg-secondary",
    },
    {
      icon: ChartLine,
      title: "Assessment Completed",
      description: "Stress assessment - Yesterday",
      color: "bg-primary",
    },
    {
      icon: MessageCircle,
      title: "AI Chat Session",
      description: "15 min conversation - 2 days ago",
      color: "bg-accent/50",
    },
  ];

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Welcome Banner */}
      <div className="gradient-bg rounded-2xl p-8 mb-8 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="mb-6 md:mb-0">
            <h2 className="text-3xl font-bold mb-2">Welcome to MindSpace!</h2>
            <p className="text-white/90 text-lg">
              How are you feeling today? Let's check in with your mental wellness.
            </p>
          </div>
          <img 
            src="https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" 
            alt="Person meditating in peaceful nature setting" 
            className="rounded-xl shadow-lg w-64 h-48 object-cover"
            data-testid="img-hero"
          />
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mr-4">
                <ClipboardList className="text-primary" size={24} />
              </div>
              <h3 className="text-lg font-semibold">Daily Check-in</h3>
            </div>
            <p className="text-muted-foreground mb-4">
              Quick mood assessment to track your daily wellbeing
            </p>
            <Link href="/assessment">
              <Button className="w-full" data-testid="button-start-checkin">
                Start Check-in
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mr-4">
                <Bot className="text-secondary" size={24} />
              </div>
              <h3 className="text-lg font-semibold">AI Support Chat</h3>
            </div>
            <p className="text-muted-foreground mb-4">
              Get instant support and guidance from our AI counselor
            </p>
            <Button 
              className="w-full bg-secondary hover:bg-secondary/90" 
              onClick={() => {
                // The floating chatbot will handle this
                const chatButton = document.querySelector('[data-testid="button-toggle-chat"]') as HTMLElement;
                chatButton?.click();
              }}
              data-testid="button-chat-now"
            >
              Chat Now
            </Button>
          </CardContent>
        </Card>

        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-accent/50 rounded-lg flex items-center justify-center mr-4">
                <MapPin className="text-primary" size={24} />
              </div>
              <h3 className="text-lg font-semibold">Find Resources</h3>
            </div>
            <p className="text-muted-foreground mb-4">
              Locate nearby counseling centers and support groups
            </p>
            <Link href="/resources">
              <Button variant="outline" className="w-full" data-testid="button-explore-resources">
                Explore Resources
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Quick Mood */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="card-shadow">
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center p-3 bg-muted rounded-lg">
                  <div className={`w-8 h-8 ${activity.color} rounded-full flex items-center justify-center mr-3`}>
                    <activity.icon className="text-white" size={16} />
                  </div>
                  <div>
                    <p className="font-medium" data-testid={`text-activity-title-${index}`}>
                      {activity.title}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-activity-description-${index}`}>
                      {activity.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <MoodTracker />
      </div>
    </main>
  );
}
