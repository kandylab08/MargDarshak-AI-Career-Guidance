import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "@/hooks/use-toast";
import { Loader2, ArrowRight, CheckCircle2 } from "lucide-react";

interface Question {
  question: string;
  options: string[];
}

const Questionnaire = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<"initial" | "deep">("initial");
  const [deepAnswers, setDeepAnswers] = useState<Record<number, string>>({});
  const navigate = useNavigate();

  const profile = JSON.parse(sessionStorage.getItem("studentProfile") || "{}");

  const fetchQuestions = async (isDeep = false, previousAnswers?: Record<number, string>) => {
    setLoading(true);
    try {
      const body: any = {
        type: isDeep ? "deep_dive" : "initial",
        profile,
      };
      if (isDeep && previousAnswers) {
        body.previousAnswers = Object.values(previousAnswers);
      }

      const { data, error } = await supabase.functions.invoke("career-ai", { body });
      if (error) throw error;

      setQuestions(data.questions || []);
      setCurrentQ(0);
      if (isDeep) setDeepAnswers({});
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to generate questions", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!profile.academicLevel) {
      navigate("/profile-setup");
      return;
    }
    fetchQuestions();
  }, []);

  const handleAnswer = (option: string) => {
    if (phase === "initial") {
      const newAnswers = { ...answers, [currentQ]: option };
      setAnswers(newAnswers);
      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        setPhase("deep");
        fetchQuestions(true, newAnswers);
      }
    } else {
      const newAnswers = { ...deepAnswers, [currentQ]: option };
      setDeepAnswers(newAnswers);
      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        sessionStorage.setItem("careerAnswers", JSON.stringify({
          initial: Object.values(answers),
          deep: Object.values(newAnswers),
        }));
        navigate("/recommendations");
      }
    }
  };

  const progress = questions.length > 0 ? ((currentQ + 1) / questions.length) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium">
          {phase === "initial" ? "Preparing your career assessment..." : "Analyzing your responses..."}
        </p>
      </div>
    );
  }

  const q = questions[currentQ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
            {phase === "initial" ? "Phase 1: Discovery" : "Phase 2: Deep Dive"}
          </span>
          <h2 className="text-xl font-heading font-bold">
            Question {currentQ + 1} of {questions.length}
          </h2>
        </div>

        <Progress value={progress} className="h-2" />

        <Card className="shadow-card animate-fade-in-up">
          <CardHeader>
            <CardTitle className="text-lg font-heading leading-relaxed">{q?.question}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {q?.options.map((option, i) => (
              <button
                key={i}
                onClick={() => handleAnswer(option)}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all hover:border-primary hover:bg-primary/5 ${
                  (phase === "initial" ? answers[currentQ] : deepAnswers[currentQ]) === option
                    ? "border-primary bg-primary/5"
                    : "border-border"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm font-semibold text-secondary-foreground">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-sm font-medium">{option}</span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Questionnaire;
