import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  UserRound, 
  Users, 
  Laptop, 
  Phone, 
  MessageSquare, 
  AlertTriangle,
  MapPin,
  Star,
  ExternalLink,
  Book,
  PlayCircle,
  Headphones,
  Smartphone,
  Moon,
  Heart
} from "lucide-react";

export default function Resources() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedDistance, setSelectedDistance] = useState<string>("all");

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ["/api/resources"],
  });

  const getResourceIcon = (type: string) => {
    switch (type) {
      case "counseling": return UserRound;
      case "support_group": return Users;
      case "online": return Laptop;
      case "crisis": return AlertTriangle;
      default: return UserRound;
    }
  };

  const filteredResources = resources.filter((resource: any) => {
    const matchesSearch = resource.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === "all" || resource.type === selectedType;
    return matchesSearch && matchesType;
  });

  const crisisResources = resources.filter((resource: any) => resource.type === "crisis");
  const selfHelpApps = [
    { name: "Headspace", description: "Meditation and mindfulness", icon: Smartphone },
    { name: "Calm", description: "Sleep stories and relaxation", icon: Moon },
    { name: "Sanvello", description: "Anxiety and mood tracking", icon: Heart },
  ];

  const educationalMaterials = [
    { name: "Understanding Anxiety", description: "Complete guide to managing anxiety", icon: Book },
    { name: "Mindfulness Videos", description: "Guided meditation sessions", icon: PlayCircle },
    { name: "Mental Health Podcasts", description: "Expert interviews and advice", icon: Headphones },
  ];

  if (isLoading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p>Loading resources...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4">Mental Health Resources</h2>
          <p className="text-lg text-muted-foreground">
            Find professional help, support groups, and emergency resources in your area.
          </p>
        </div>

        {/* Emergency Resources */}
        {crisisResources.length > 0 && (
          <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-6 mb-8">
            <div className="flex items-center mb-4">
              <AlertTriangle className="text-destructive mr-3" size={24} />
              <h3 className="text-xl font-bold text-destructive">Crisis Resources - Available 24/7</h3>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {crisisResources.map((resource: any) => (
                <div key={resource.id} className="bg-card p-4 rounded-lg">
                  <h4 className="font-semibold mb-2" data-testid={`text-crisis-name-${resource.id}`}>
                    {resource.name}
                  </h4>
                  <p className="text-2xl font-bold text-destructive" data-testid={`text-crisis-phone-${resource.id}`}>
                    {resource.phone}
                  </p>
                  <p className="text-sm text-muted-foreground">{resource.description}</p>
                  <Button 
                    className="mt-2 w-full bg-destructive hover:bg-destructive/90"
                    onClick={() => window.open(`tel:${resource.phone.replace(/[^\d]/g, '')}`, '_self')}
                    data-testid={`button-call-${resource.id}`}
                  >
                    Call Now
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <Card className="card-shadow mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search by location, service type, or provider name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search-resources"
                />
              </div>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-full md:w-48" data-testid="select-service-type">
                  <SelectValue placeholder="All Services" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Services</SelectItem>
                  <SelectItem value="counseling">Individual Therapy</SelectItem>
                  <SelectItem value="support_group">Support Groups</SelectItem>
                  <SelectItem value="online">Online Services</SelectItem>
                  <SelectItem value="crisis">Crisis Centers</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedDistance} onValueChange={setSelectedDistance}>
                <SelectTrigger className="w-full md:w-48" data-testid="select-distance">
                  <SelectValue placeholder="All Distances" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Distances</SelectItem>
                  <SelectItem value="10">Within 10 miles</SelectItem>
                  <SelectItem value="25">Within 25 miles</SelectItem>
                  <SelectItem value="50">Within 50 miles</SelectItem>
                  <SelectItem value="online">Online Services</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Resource Listings */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredResources.map((resource: any) => {
            const ResourceIcon = getResourceIcon(resource.type);
            return (
              <Card key={resource.id} className="card-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <ResourceIcon className="text-primary" size={24} />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {resource.isInNetwork && (
                        <Badge variant="secondary" data-testid={`badge-in-network-${resource.id}`}>
                          In-Network
                        </Badge>
                      )}
                      {resource.isFree && (
                        <Badge className="bg-accent/50 text-accent-foreground" data-testid={`badge-free-${resource.id}`}>
                          Free
                        </Badge>
                      )}
                      {resource.isOnline && (
                        <Badge variant="outline" data-testid={`badge-online-${resource.id}`}>
                          Online
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <h4 className="text-lg font-semibold mb-2" data-testid={`text-resource-name-${resource.id}`}>
                    {resource.name}
                  </h4>
                  <p className="text-muted-foreground mb-3" data-testid={`text-resource-description-${resource.id}`}>
                    {resource.description}
                  </p>
                  
                  <div className="space-y-2 mb-4">
                    {resource.address && (
                      <div className="flex items-center text-sm">
                        <MapPin className="text-muted-foreground mr-2" size={16} />
                        <span data-testid={`text-resource-address-${resource.id}`}>{resource.address}</span>
                      </div>
                    )}
                    {resource.phone && (
                      <div className="flex items-center text-sm">
                        <Phone className="text-muted-foreground mr-2" size={16} />
                        <span data-testid={`text-resource-phone-${resource.id}`}>{resource.phone}</span>
                      </div>
                    )}
                    {resource.rating && (
                      <div className="flex items-center text-sm">
                        <Star className="text-yellow-500 mr-2" size={16} />
                        <span data-testid={`text-resource-rating-${resource.id}`}>
                          {resource.rating}/5 ({resource.reviewCount} reviews)
                        </span>
                      </div>
                    )}
                    {resource.availability && (
                      <div className="text-sm text-muted-foreground" data-testid={`text-resource-availability-${resource.id}`}>
                        {resource.availability}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button 
                      className="flex-1" 
                      onClick={() => resource.phone && window.open(`tel:${resource.phone.replace(/[^\d]/g, '')}`, '_self')}
                      data-testid={`button-contact-${resource.id}`}
                    >
                      Contact
                    </Button>
                    {resource.website && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.open(resource.website, '_blank')}
                        data-testid={`button-website-${resource.id}`}
                      >
                        <ExternalLink size={16} />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Self-Help Resources */}
        <div className="mt-12">
          <h3 className="text-2xl font-bold mb-6">Self-Help Resources</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="card-shadow">
              <CardContent className="p-6">
                <h4 className="text-lg font-semibold mb-4">Recommended Apps</h4>
                <ul className="space-y-3">
                  {selfHelpApps.map((app, index) => (
                    <li key={index} className="flex items-center">
                      <app.icon className="text-primary mr-3" size={20} />
                      <div>
                        <span className="font-medium" data-testid={`text-app-name-${index}`}>
                          {app.name}
                        </span>
                        <p className="text-sm text-muted-foreground" data-testid={`text-app-description-${index}`}>
                          {app.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardContent className="p-6">
                <h4 className="text-lg font-semibold mb-4">Educational Materials</h4>
                <ul className="space-y-3">
                  {educationalMaterials.map((material, index) => (
                    <li key={index} className="flex items-center">
                      <material.icon className="text-primary mr-3" size={20} />
                      <div>
                        <span className="font-medium" data-testid={`text-material-name-${index}`}>
                          {material.name}
                        </span>
                        <p className="text-sm text-muted-foreground" data-testid={`text-material-description-${index}`}>
                          {material.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
