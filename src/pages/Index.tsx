import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Compass, MessageCircle, ArrowRight, Briefcase, GraduationCap, Award, BookOpen, Target } from "lucide-react";
import Header from "@/components/Header";
import logo from "@/assets/logo.png";

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const go = (path: string) => navigate(user ? path : "/auth");

  const primaryPaths = [
    {
      icon: Sparkles,
      title: "AI Career Assessment",
      desc: "Take a smart 10-question quiz and get careers matched to your strengths.",
      cta: "Start Assessment",
      action: () => go("/profile-setup"),
      gradient: "gradient-primary",
    },
    {
      icon: Compass,
      title: "Explore Freely",
      desc: "Browse jobs, colleges, scholarships and exams — no assessment needed.",
      cta: "Explore Now",
      action: () => go("/explore"),
      gradient: "gradient-hero",
    },
    {
      icon: MessageCircle,
      title: "1-on-1 AI Mentor",
      desc: "Chat with your personal mentor for honest, practical career advice.",
      cta: "Talk to Mentor",
      action: () => go("/mentor"),
      gradient: "gradient-warm",
    },
  ];

  const exploreCats = [
    { icon: Briefcase, label: "Jobs", cat: "jobs" },
    { icon: GraduationCap, label: "Colleges", cat: "colleges" },
    { icon: Award, label: "Scholarships", cat: "scholarships" },
    { icon: BookOpen, label: "Exams", cat: "exams" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-mesh opacity-70" />
        <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-primary/20 blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-0 left-10 w-72 h-72 rounded-full bg-secondary/20 blur-3xl" />

        <div className="relative max-w-5xl mx-auto px-4 pt-12 pb-16 text-center">
          <img src={logo} alt="MargDarshak" className="w-24 h-24 mx-auto mb-4 animate-float" />

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-semibold mb-5 animate-fade-in-up">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            India's AI-powered career guide
          </div>

          <h1 className="text-4xl md:text-6xl font-heading font-extrabold leading-[1.1] mb-5 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            Your path,
            <br />
            <span className="text-gradient">guided with clarity.</span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-8 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <span className="font-semibold text-secondary">MargDarshak</span> helps students of 10th, 12th, UG & PG discover careers, colleges, exams and scholarships — through AI assessment, free exploration, or 1-on-1 mentorship.
          </p>

          <div className="flex flex-wrap gap-3 justify-center animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
            <Button variant="hero" size="lg" onClick={() => go("/profile-setup")} className="gap-2">
              Take AI Assessment <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => go("/explore")} className="gap-2 border-2">
              <Compass className="w-4 h-4" /> Explore Without Quiz
            </Button>
          </div>
        </div>
      </section>

      {/* Three paths */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-3">Three ways to find your direction</h2>
          <p className="text-muted-foreground">Pick what fits you — or use all three.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {primaryPaths.map((p, i) => (
            <Card
              key={i}
              onClick={p.action}
              className="group relative overflow-hidden p-7 border-2 hover:border-primary cursor-pointer transition-all hover:-translate-y-1 shadow-card hover:shadow-elev animate-fade-in-up"
              style={{ animationDelay: `${0.1 * i}s` }}
            >
              <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full ${p.gradient} opacity-20 blur-2xl group-hover:opacity-40 transition-opacity`} />
              <div className={`relative w-14 h-14 rounded-2xl ${p.gradient} flex items-center justify-center mb-5 shadow-glow`}>
                <p.icon className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="relative font-heading font-bold text-xl mb-2">{p.title}</h3>
              <p className="relative text-sm text-muted-foreground mb-5 leading-relaxed">{p.desc}</p>
              <div className="relative flex items-center gap-2 text-primary font-semibold text-sm group-hover:gap-3 transition-all">
                {p.cta} <ArrowRight className="w-4 h-4" />
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Quick explore */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <Card className="p-8 bg-secondary text-secondary-foreground border-0 overflow-hidden relative">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-primary/30 blur-3xl" />
          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <Target className="w-10 h-10 text-primary mb-3" />
              <h3 className="text-2xl md:text-3xl font-heading font-bold mb-3">Jump straight into what you want</h3>
              <p className="text-secondary-foreground/80 mb-6">No assessment, no signup hurdles. Browse curated Indian jobs, top colleges, scholarships and competitive exams.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {exploreCats.map((c) => (
                <button
                  key={c.cat}
                  onClick={() => go(`/explore?cat=${c.cat}`)}
                  className="group p-4 rounded-2xl bg-secondary-foreground/10 hover:bg-primary backdrop-blur transition-all text-left"
                >
                  <c.icon className="w-6 h-6 mb-2 text-primary group-hover:text-primary-foreground" />
                  <div className="font-semibold">{c.label}</div>
                  <div className="text-xs opacity-70 mt-0.5 group-hover:opacity-100">Browse →</div>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </section>

      {/* Levels */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <h2 className="text-2xl font-heading font-bold text-center mb-6">For every academic level</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { l: "10th Grade", e: "📚" },
            { l: "12th Grade", e: "🎓" },
            { l: "Undergraduate", e: "🏫" },
            { l: "Postgraduate", e: "🎯" },
          ].map((x, i) => (
            <div
              key={i}
              onClick={() => go("/profile-setup")}
              className="p-5 rounded-2xl bg-card border-2 border-border hover:border-primary text-center cursor-pointer hover:shadow-glow transition-all"
            >
              <span className="text-4xl block mb-2">{x.e}</span>
              <p className="text-sm font-semibold">{x.l}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        Made with ❤️ for Indian students · MargDarshak © 2026
      </footer>
    </div>
  );
};

export default Index;
