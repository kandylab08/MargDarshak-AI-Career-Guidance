import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Briefcase, GraduationCap, Award, BookOpen, MapPin, TrendingUp } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface Milestone { milestone: string; timeline: string; actions: string[]; resources: string[]; }
interface CareerInfo {
  overview: string;
  jobs: Array<{ title: string; salary: string; description: string }>;
  entranceExams: Array<{ name: string; description: string; eligibility: string }>;
  internships: string;
  scholarships: Array<{ name: string; amount: string; eligibility: string }>;
  roadmap: string[];
  howToAchieve?: Milestone[];
}

const CareerDetails = () => {
  const [info, setInfo] = useState<CareerInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("overview");
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailContent, setDetailContent] = useState<string | null>(null);
  const navigate = useNavigate();

  const career = JSON.parse(sessionStorage.getItem("selectedCareer") || "{}");
  const profile = JSON.parse(sessionStorage.getItem("studentProfile") || "{}");

  useEffect(() => {
    if (!career.field) { navigate("/recommendations"); return; }
    const fetch = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("career-ai", {
          body: { type: "career_details", career: career.field, profile },
        });
        if (error) throw error;
        setInfo(data.details);
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const fetchDetail = async (topic: string, item: string) => {
    setDetailLoading(true);
    setDetailContent(null);
    try {
      const { data, error } = await supabase.functions.invoke("career-ai", {
        body: { type: "detail_info", topic, item, career: career.field, profile },
      });
      if (error) throw error;
      setDetailContent(data.content);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium">Loading detailed career information...</p>
      </div>
    );
  }

  if (!info) return null;

  return (
    <div className="min-h-screen bg-background p-4 pb-20">
      <div className="max-w-3xl mx-auto space-y-6 pt-4">
        <Button variant="ghost" onClick={() => navigate("/recommendations")} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Recommendations
        </Button>

        <div className="gradient-hero rounded-2xl p-6 text-primary-foreground animate-fade-in-up">
          <h1 className="text-2xl font-heading font-bold">{career.field}</h1>
          <p className="opacity-90 mt-2 text-sm">{career.description}</p>
          <span className="mt-3 inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary-foreground/20">
            {career.matchScore}% Match
          </span>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid grid-cols-6 w-full">
            <TabsTrigger value="overview" className="text-[10px]">Overview</TabsTrigger>
            <TabsTrigger value="howto" className="text-[10px]">How To</TabsTrigger>
            <TabsTrigger value="jobs" className="text-[10px]">Jobs</TabsTrigger>
            <TabsTrigger value="exams" className="text-[10px]">Exams</TabsTrigger>
            <TabsTrigger value="scholarships" className="text-[10px]">Aid</TabsTrigger>
            <TabsTrigger value="roadmap" className="text-[10px]">Roadmap</TabsTrigger>
          </TabsList>

          <TabsContent value="howto" className="space-y-3 animate-fade-in-up">
            <div className="text-sm text-muted-foreground px-1">Step-by-step milestones to actually get there 👇</div>
            {(info.howToAchieve || []).map((m, i) => (
              <Card key={i} className="shadow-card border-l-4 border-l-primary">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="font-heading font-bold">{i + 1}. {m.milestone}</h4>
                    <span className="text-[10px] px-2 py-1 rounded-full bg-primary/10 text-primary font-semibold shrink-0">{m.timeline}</span>
                  </div>
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-secondary mb-1">Actions</p>
                    <ul className="space-y-1">
                      {m.actions?.map((a, j) => <li key={j} className="text-sm flex gap-2"><span className="text-primary">✓</span>{a}</li>)}
                    </ul>
                  </div>
                  {m.resources?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-secondary mb-1">Resources</p>
                      <div className="flex flex-wrap gap-1">{m.resources.map((r, j) => <span key={j} className="text-[11px] px-2 py-1 rounded-full bg-muted">{r}</span>)}</div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            {(!info.howToAchieve || info.howToAchieve.length === 0) && (
              <div className="text-center text-muted-foreground py-8 text-sm">No detailed milestones yet — check the Roadmap tab.</div>
            )}
          </TabsContent>

          <TabsContent value="overview" className="space-y-4 animate-fade-in-up">
            <Card className="shadow-card">
              <CardContent className="p-5 prose prose-sm max-w-none">
                <ReactMarkdown>{info.overview}</ReactMarkdown>
              </CardContent>
            </Card>
            <Card className="shadow-card">
              <CardHeader><CardTitle className="text-base font-heading flex items-center gap-2"><BookOpen className="w-4 h-4 text-primary" /> Internship Opportunities</CardTitle></CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <ReactMarkdown>{info.internships}</ReactMarkdown>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="jobs" className="space-y-3 animate-fade-in-up">
            {info.jobs.map((job, i) => (
              <Card key={i} className="shadow-card cursor-pointer hover:shadow-lg transition-all" onClick={() => fetchDetail("job", job.title)}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Briefcase className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{job.title}</h4>
                      <p className="text-xs text-accent font-medium mt-0.5">{job.salary}</p>
                      <p className="text-sm text-muted-foreground mt-1">{job.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="exams" className="space-y-3 animate-fade-in-up">
            {info.entranceExams.map((exam, i) => (
              <Card key={i} className="shadow-card cursor-pointer hover:shadow-lg transition-all" onClick={() => fetchDetail("exam", exam.name)}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5 text-warning" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{exam.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{exam.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">Eligibility: {exam.eligibility}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="scholarships" className="space-y-3 animate-fade-in-up">
            {info.scholarships.map((s, i) => (
              <Card key={i} className="shadow-card cursor-pointer hover:shadow-lg transition-all" onClick={() => fetchDetail("scholarship", s.name)}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{s.name}</h4>
                      <p className="text-xs text-accent font-medium mt-0.5">{s.amount}</p>
                      <p className="text-sm text-muted-foreground mt-1">{s.eligibility}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="roadmap" className="animate-fade-in-up">
            <Card className="shadow-card">
              <CardContent className="p-5">
                <div className="space-y-4">
                  {info.roadmap.map((step, i) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">{i + 1}</div>
                        {i < info.roadmap.length - 1 && <div className="w-0.5 flex-1 bg-border mt-1" />}
                      </div>
                      <p className="text-sm pt-1.5 pb-4">{step}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Detail Modal */}
        {(detailLoading || detailContent) && (
          <Card className="shadow-card border-primary/20 animate-fade-in-up">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-heading">Detailed Information</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => { setDetailContent(null); setDetailLoading(false); }}>✕</Button>
              </div>
            </CardHeader>
            <CardContent>
              {detailLoading ? (
                <div className="flex items-center gap-2 py-4">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Fetching details...</span>
                </div>
              ) : (
                <div className="prose prose-sm max-w-none">
                  <ReactMarkdown>{detailContent || ""}</ReactMarkdown>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CareerDetails;
