import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Loader2, ArrowRight, Sparkles, Target, TrendingUp, BookOpen } from "lucide-react";

interface Recommendation {
  field: string;
  description: string;
  matchScore: number;
  reasons: string[];
}

const icons = [Sparkles, Target, TrendingUp, BookOpen];

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecommendations = async () => {
      const profile = JSON.parse(sessionStorage.getItem("studentProfile") || "{}");
      const answers = JSON.parse(sessionStorage.getItem("careerAnswers") || "{}");

      if (!profile.academicLevel || !answers.initial) {
        navigate("/profile-setup");
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke("career-ai", {
          body: { type: "recommendations", profile, answers },
        });
        if (error) throw error;
        setRecommendations(data.recommendations || []);
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  const handleSelect = (rec: Recommendation) => {
    sessionStorage.setItem("selectedCareer", JSON.stringify(rec));
    navigate("/career-details");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium">Analyzing your profile and generating recommendations...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 pb-20">
      <div className="max-w-3xl mx-auto space-y-6 pt-8">
        <div className="text-center space-y-3 animate-fade-in-up">
          <div className="mx-auto w-16 h-16 rounded-2xl gradient-hero flex items-center justify-center shadow-glow">
            <Sparkles className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-heading font-bold">Your Career Recommendations</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Based on your interests, strengths, and academic background, here are the best career paths for you.
          </p>
        </div>

        <div className="space-y-4">
          {recommendations.map((rec, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Card key={i} className="shadow-card hover:shadow-lg transition-all cursor-pointer animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }} onClick={() => handleSelect(rec)}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-heading font-bold text-lg">{rec.field}</h3>
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-accent/10 text-accent shrink-0">
                          {rec.matchScore}% Match
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {rec.reasons.slice(0, 3).map((r, j) => (
                          <span key={j} className="px-2 py-0.5 rounded-full text-xs bg-secondary text-secondary-foreground">{r}</span>
                        ))}
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground shrink-0 mt-1" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center">
          <Button variant="outline" onClick={() => { sessionStorage.clear(); navigate("/profile-setup"); }}>
            Start Over
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Recommendations;
