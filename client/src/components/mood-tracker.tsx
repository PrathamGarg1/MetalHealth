import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function MoodTracker() {
  const [moodRating, setMoodRating] = useState(5);
  const [energyLevel, setEnergyLevel] = useState(5);
  const [notes, setNotes] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const moodLabels = ["😔 Very Low", "😟 Low", "😐 Okay", "🙂 Good", "😊 Great"];
  const energyLabels = ["🔋 Very Low", "⚡ Low", "⚡ Moderate", "⚡ High", "⚡ Very High"];

  const moodMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/mood-entries", {
        userId: "anonymous", // For MVP, using anonymous user
        moodRating,
        energyLevel,
        notes: notes.trim() || null,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Mood logged successfully",
        description: "Your mood entry has been saved.",
      });
      setNotes("");
      queryClient.invalidateQueries({ queryKey: ["/api/mood-entries"] });
    },
    onError: () => {
      toast({
        title: "Failed to log mood",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    moodMutation.mutate();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Mood Check</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label className="block text-sm font-medium mb-2">How are you feeling right now?</Label>
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm text-muted-foreground">😔</span>
            <input
              type="range"
              className="mood-slider flex-1"
              min="1"
              max="5"
              value={moodRating}
              onChange={(e) => setMoodRating(parseInt(e.target.value))}
              data-testid="slider-mood"
            />
            <span className="text-sm text-muted-foreground">😊</span>
          </div>
          <p className="text-sm text-center text-muted-foreground" data-testid="text-mood-label">
            {moodLabels[moodRating - 1]}
          </p>
        </div>

        <div>
          <Label className="block text-sm font-medium mb-2">Energy Level</Label>
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm text-muted-foreground">🔋</span>
            <input
              type="range"
              className="mood-slider flex-1"
              min="1"
              max="5"
              value={energyLevel}
              onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
              data-testid="slider-energy"
            />
            <span className="text-sm text-muted-foreground">⚡</span>
          </div>
          <p className="text-sm text-center text-muted-foreground" data-testid="text-energy-label">
            {energyLabels[energyLevel - 1]}
          </p>
        </div>

        <div>
          <Label htmlFor="notes" className="block text-sm font-medium mb-2">
            Notes (optional)
          </Label>
          <Textarea
            id="notes"
            placeholder="How are you feeling? What's on your mind?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-[80px]"
            data-testid="textarea-mood-notes"
          />
        </div>

        <Button 
          onClick={handleSubmit}
          disabled={moodMutation.isPending}
          className="w-full"
          data-testid="button-log-mood"
        >
          {moodMutation.isPending ? "Logging..." : "Log Mood"}
        </Button>
      </CardContent>
    </Card>
  );
}
