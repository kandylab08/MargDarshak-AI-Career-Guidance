import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { GraduationCap, Calendar, BookOpen, ArrowRight } from "lucide-react";

const academicLevels = [
  { value: "10th", label: "10th Grade", icon: "📚" },
  { value: "12th", label: "12th Grade", icon: "🎓" },
  { value: "ug", label: "Undergraduate (UG)", icon: "🏫" },
  { value: "pg", label: "Postgraduate (PG)", icon: "🎯" },
];

const ProfileSetup = () => {
  const [age, setAge] = useState("");
  const [academicLevel, setAcademicLevel] = useState("");
  const [stream, setStream] = useState("");
  const [interests, setInterests] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleContinue = () => {
    if (!age || !academicLevel) {
      toast({ title: "Missing info", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    const profile = { age, academicLevel, stream, interests, userName: user?.user_metadata?.full_name || "Student" };
    sessionStorage.setItem("studentProfile", JSON.stringify(profile));
    navigate("/questionnaire");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full gradient-hero opacity-10 blur-3xl" />
      </div>

      <Card className="w-full max-w-lg shadow-card animate-fade-in-up relative">
        <CardHeader className="text-center space-y-3">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-accent flex items-center justify-center">
            <BookOpen className="w-8 h-8 text-accent-foreground" />
          </div>
          <CardTitle className="text-2xl font-heading">Tell Us About You</CardTitle>
          <CardDescription>This helps us personalize your career guidance experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="age" className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" /> Age
            </Label>
            <Input id="age" type="number" min={10} max={35} placeholder="Enter your age" value={age} onChange={(e) => setAge(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary" /> Current Academic Level
            </Label>
            <div className="grid grid-cols-2 gap-3">
              {academicLevels.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setAcademicLevel(level.value)}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${
                    academicLevel === level.value
                      ? "border-primary bg-primary/5 shadow-glow"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <span className="text-xl">{level.icon}</span>
                  <p className="text-sm font-medium mt-1">{level.label}</p>
                </button>
              ))}
            </div>
          </div>

          {(academicLevel === "12th" || academicLevel === "ug") && (
            <div className="space-y-2 animate-fade-in-up">
              <Label>Stream / Field of Study</Label>
              <Select value={stream} onValueChange={setStream}>
                <SelectTrigger><SelectValue placeholder="Select your stream" /></SelectTrigger>
                <SelectContent>
                  {academicLevel === "12th" ? (
                    <>
                      <SelectItem value="pcm">Science - PCM</SelectItem>
                      <SelectItem value="pcb">Science - PCB</SelectItem>
                      <SelectItem value="pcmb">Science - PCMB</SelectItem>
                      <SelectItem value="commerce">Commerce</SelectItem>
                      <SelectItem value="arts">Arts / Humanities</SelectItem>
                    </>
                  ) : (
                    <>
                      <SelectItem value="engineering">Engineering</SelectItem>
                      <SelectItem value="medical">Medical / Health</SelectItem>
                      <SelectItem value="science">Pure Science</SelectItem>
                      <SelectItem value="commerce_ug">Commerce / Business</SelectItem>
                      <SelectItem value="arts_ug">Arts / Humanities</SelectItem>
                      <SelectItem value="law">Law</SelectItem>
                      <SelectItem value="design">Design / Architecture</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="interests">Your Interests (optional)</Label>
            <Input id="interests" placeholder="e.g., coding, art, sports, music..." value={interests} onChange={(e) => setInterests(e.target.value)} />
          </div>

          <Button variant="hero" className="w-full" size="lg" onClick={handleContinue}>
            Start Career Assessment <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileSetup;
