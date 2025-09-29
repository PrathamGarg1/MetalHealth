import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Brain, Heart, Scale } from "lucide-react";

interface Question {
  id: number;
  text: string;
  options: { value: number; label: string }[];
}

const assessmentTypes = {
  depression: {
    title: "Depression Screening",
    description: "PHQ-9 standardized depression assessment",
    duration: "15 minutes",
    icon: Brain,
    questions: [
      {
        id: 1,
        text: "Over the past two weeks, how often have you been bothered by feeling down, depressed, or hopeless?",
        options: [
          { value: 0, label: "Not at all" },
          { value: 1, label: "Several days" },
          { value: 2, label: "More than half the days" },
          { value: 3, label: "Nearly every day" },
        ],
      },
      {
        id: 2,
        text: "Over the past two weeks, how often have you been bothered by little interest or pleasure in doing things?",
        options: [
          { value: 0, label: "Not at all" },
          { value: 1, label: "Several days" },
          { value: 2, label: "More than half the days" },
          { value: 3, label: "Nearly every day" },
        ],
      },
      {
        id: 3,
        text: "Over the past two weeks, how often have you been bothered by trouble falling or staying asleep, or sleeping too much?",
        options: [
          { value: 0, label: "Not at all" },
          { value: 1, label: "Several days" },
          { value: 2, label: "More than half the days" },
          { value: 3, label: "Nearly every day" },
        ],
      },
    ],
  },
  anxiety: {
    title: "Anxiety Assessment",
    description: "GAD-7 anxiety disorder screening",
    duration: "10 minutes",
    icon: Heart,
    questions: [
      {
        id: 1,
        text: "Over the past two weeks, how often have you been bothered by feeling nervous, anxious, or on edge?",
        options: [
          { value: 0, label: "Not at all" },
          { value: 1, label: "Several days" },
          { value: 2, label: "More than half the days" },
          { value: 3, label: "Nearly every day" },
        ],
      },
      {
        id: 2,
        text: "Over the past two weeks, how often have you been bothered by not being able to stop or control worrying?",
        options: [
          { value: 0, label: "Not at all" },
          { value: 1, label: "Several days" },
          { value: 2, label: "More than half the days" },
          { value: 3, label: "Nearly every day" },
        ],
      },
      {
        id: 3,
        text: "Over the past two weeks, how often have you been bothered by trouble relaxing?",
        options: [
          { value: 0, label: "Not at all" },
          { value: 1, label: "Several days" },
          { value: 2, label: "More than half the days" },
          { value: 3, label: "Nearly every day" },
        ],
      },
    ],
  },
  stress: {
    title: "Stress Evaluation",
    description: "Comprehensive stress level analysis",
    duration: "12 minutes",
    icon: Scale,
    questions: [
      {
        id: 1,
        text: "How often have you felt overwhelmed by your responsibilities in the past month?",
        options: [
          { value: 0, label: "Never" },
          { value: 1, label: "Rarely" },
          { value: 2, label: "Sometimes" },
          { value: 3, label: "Often" },
        ],
      },
      {
        id: 2,
        text: "How often have you felt unable to cope with all the things you have to do?",
        options: [
          { value: 0, label: "Never" },
          { value: 1, label: "Rarely" },
          { value: 2, label: "Sometimes" },
          { value: 3, label: "Often" },
        ],
      },
      {
        id: 3,
        text: "How often have you felt confident about your ability to handle personal problems?",
        options: [
          { value: 3, label: "Never" },
          { value: 2, label: "Rarely" },
          { value: 1, label: "Sometimes" },
          { value: 0, label: "Often" },
        ],
      },
    ],
  },
};

export default function Assessment() {
  const [selectedType, setSelectedType] = useState<keyof typeof assessmentTypes | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<number[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<{ score: number; recommendations: string } | null>(null);
  const { toast } = useToast();

  const assessmentMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/assessments", {
        userId: "anonymous", // For MVP, using anonymous user
        type: selectedType,
        responses: responses,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setResults({ score: data.score, recommendations: data.recommendations });
      setShowResults(true);
      toast({
        title: "Assessment completed",
        description: "Your results are ready.",
      });
    },
    onError: () => {
      toast({
        title: "Assessment failed",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleTypeSelect = (type: keyof typeof assessmentTypes) => {
    setSelectedType(type);
    setCurrentQuestionIndex(0);
    setResponses([]);
    setCurrentAnswer(null);
    setShowResults(false);
    setResults(null);
  };

  const handleNextQuestion = () => {
    if (currentAnswer === null) return;

    const newResponses = [...responses, currentAnswer];
    setResponses(newResponses);
    setCurrentAnswer(null);

    const currentAssessment = selectedType ? assessmentTypes[selectedType] : null;
    if (!currentAssessment) return;

    if (currentQuestionIndex < currentAssessment.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Complete assessment
      assessmentMutation.mutate();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      const newResponses = responses.slice(0, -1);
      setResponses(newResponses);
      setCurrentAnswer(newResponses[currentQuestionIndex - 1] || null);
    }
  };

  const resetAssessment = () => {
    setSelectedType(null);
    setCurrentQuestionIndex(0);
    setResponses([]);
    setCurrentAnswer(null);
    setShowResults(false);
    setResults(null);
  };

  if (showResults && results) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Assessment Results</h2>
            <p className="text-lg text-muted-foreground">
              Thank you for completing the {selectedType && assessmentTypes[selectedType].title}
            </p>
          </div>

          <Card className="card-shadow mb-8">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold mb-2">Your Score: {results.score}</h3>
                <p className="text-muted-foreground">
                  Based on your responses to the assessment questions
                </p>
              </div>

              <div className="bg-muted rounded-lg p-6">
                <h4 className="font-semibold mb-3">Personalized Recommendations:</h4>
                <p className="text-sm leading-relaxed" data-testid="text-recommendations">
                  {results.recommendations}
                </p>
              </div>

              <div className="flex justify-center space-x-4 mt-6">
                <Button onClick={resetAssessment} variant="outline" data-testid="button-new-assessment">
                  Take Another Assessment
                </Button>
                <Button onClick={() => window.location.href = "/resources"} data-testid="button-find-resources">
                  Find Resources
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  if (selectedType) {
    const assessment = assessmentTypes[selectedType];
    const currentQuestion = assessment.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / assessment.questions.length) * 100;

    return (
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">{assessment.title}</h2>
            <p className="text-lg text-muted-foreground">{assessment.description}</p>
          </div>

          {/* Progress */}
          <Card className="card-shadow mb-8">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Progress</span>
                <span className="text-sm text-muted-foreground" data-testid="text-progress">
                  {currentQuestionIndex + 1} of {assessment.questions.length} questions
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </CardContent>
          </Card>

          {/* Current Question */}
          <Card className="card-shadow mb-6">
            <CardContent className="p-8">
              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-4" data-testid="text-current-question">
                  {currentQuestion.text}
                </h3>
                <p className="text-muted-foreground">
                  Please select the answer that best describes your experience.
                </p>
              </div>

              <RadioGroup
                value={currentAnswer?.toString()}
                onValueChange={(value) => setCurrentAnswer(parseInt(value))}
                className="space-y-3"
              >
                {currentQuestion.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <RadioGroupItem 
                      value={option.value.toString()} 
                      id={`option-${index}`}
                      data-testid={`radio-option-${index}`}
                    />
                    <Label 
                      htmlFor={`option-${index}`} 
                      className="flex-1 cursor-pointer p-4 border border-border rounded-lg hover:bg-muted transition-colors"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between">
            <Button
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
              variant="outline"
              data-testid="button-previous"
            >
              Previous
            </Button>
            <Button
              onClick={handleNextQuestion}
              disabled={currentAnswer === null || assessmentMutation.isPending}
              data-testid="button-next"
            >
              {assessmentMutation.isPending ? "Processing..." : 
               currentQuestionIndex === assessment.questions.length - 1 ? "Complete Assessment" : "Next"}
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4">Mental Health Assessment</h2>
          <p className="text-lg text-muted-foreground">
            This confidential assessment will help us understand your current mental health status and provide personalized recommendations.
          </p>
        </div>

        {/* Assessment Types */}
        <div className="grid md:grid-cols-3 gap-6">
          {Object.entries(assessmentTypes).map(([type, assessment]) => (
            <Card key={type} className="card-shadow hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <assessment.icon className="text-primary" size={24} />
                </div>
                <h4 className="text-lg font-semibold mb-2">{assessment.title}</h4>
                <p className="text-muted-foreground mb-4">{assessment.description}</p>
                <span className="inline-block px-2 py-1 bg-secondary/10 text-secondary text-sm rounded-full mb-4">
                  {assessment.duration}
                </span>
                <Button 
                  onClick={() => handleTypeSelect(type as keyof typeof assessmentTypes)}
                  className="w-full"
                  data-testid={`button-start-${type}`}
                >
                  Start Assessment
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
