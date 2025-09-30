import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, MessageSquare, AlertTriangle } from "lucide-react";

interface CrisisDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CrisisDialog({ open, onOpenChange }: CrisisDialogProps) {
  const crisisResources = [
    {
      name: "AASRA - Suicide Prevention Helpline",
      phone: "9820466726",
      description: "24/7 free and confidential support in English and Hindi",
      icon: Phone,
    },
    {
      name: "Vandrevala Foundation Helpline",
      phone: "1860-2662-345",
      description: "24/7 mental health support and crisis intervention",
      icon: MessageSquare,
    },
    {
      name: "Emergency Services",
      phone: "112",
      description: "For immediate danger",
      icon: AlertTriangle,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-destructive flex items-center gap-2">
            <AlertTriangle size={24} />
            Crisis Resources - Available 24/7
          </DialogTitle>
          <DialogDescription>
            If you're in crisis or need immediate help, please reach out to these resources.
            You are not alone, and help is available.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4">
          {crisisResources.map((resource, index) => (
            <Card key={index} className="border-destructive/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                    <resource.icon className="text-destructive" size={24} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg">{resource.name}</h4>
                    <p className="text-2xl font-bold text-destructive">{resource.phone}</p>
                    <p className="text-sm text-muted-foreground">{resource.description}</p>
                  </div>
                  <button 
                    onClick={() => window.open(`tel:${resource.phone.replace(/[^\d]/g, '')}`, '_self')}
                    className="bg-destructive text-destructive-foreground px-4 py-2 rounded-lg hover:bg-destructive/90 transition-colors"
                    data-testid={`button-call-${resource.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    Call Now
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-4 p-4 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">
            <strong>Remember:</strong> These feelings are temporary. You matter, and there are people who want to help.
            If you're not in immediate danger but need support, consider reaching out to campus counseling services
            or scheduling an appointment with a mental health professional.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
