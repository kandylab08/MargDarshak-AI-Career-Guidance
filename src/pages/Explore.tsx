import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { Loader2, Search, Briefcase, GraduationCap, Award, BookOpen, ArrowLeft, MapPin, Calendar, IndianRupee } from "lucide-react";
import Header from "@/components/Header";

const categories = [
  { key: "jobs", label: "Jobs", icon: Briefcase },
  { key: "colleges", label: "Colleges", icon: GraduationCap },
  { key: "scholarships", label: "Scholarships", icon: Award },
  { key: "exams", label: "Exams", icon: BookOpen },
] as const;

type Cat = typeof categories[number]["key"];

const Explore = () => {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const initialCat = (params.get("cat") as Cat) || "jobs";
  const [activeCat, setActiveCat] = useState<Cat>(initialCat);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchItems = async (cat: Cat, q?: string) => {
    setLoading(true);
    setItems([]);
    try {
      const { data, error } = await supabase.functions.invoke("career-ai", {
        body: { type: "explore_browse", category: cat, query: q || "" },
      });
      if (error) throw error;
      setItems(data?.items || []);
    } catch (err: any) {
      toast({ title: "Couldn't load", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems(activeCat);
  }, [activeCat]);

  const switchCat = (c: Cat) => {
    setActiveCat(c);
    setParams({ cat: c });
    setQuery("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-5xl mx-auto px-4 py-6">
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-1 mb-3">
          <ArrowLeft className="w-4 h-4" /> Home
        </Button>

        <div className="mb-6">
          <h1 className="text-3xl md:text-4xl font-heading font-extrabold mb-2">
            Explore <span className="text-gradient">freely</span>
          </h1>
          <p className="text-muted-foreground">Browse curated Indian options — no assessment required.</p>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => switchCat(c.key)}
              className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-sm transition-all border-2 ${
                activeCat === c.key
                  ? "bg-primary text-primary-foreground border-primary shadow-glow"
                  : "bg-card border-border hover:border-primary"
              }`}
            >
              <c.icon className="w-4 h-4" /> {c.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <form
          onSubmit={(e) => { e.preventDefault(); fetchItems(activeCat, query); }}
          className="flex gap-2 mb-6"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${activeCat}... (e.g. "engineering", "Delhi", "merit-based")`}
              className="pl-10 h-11"
            />
          </div>
          <Button type="submit" variant="hero" disabled={loading}>Search</Button>
        </form>

        {loading && (
          <div className="flex items-center justify-center py-16 gap-3 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span>Loading {activeCat}...</span>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          {items.map((item, i) => (
            <Card key={i} className="border-2 hover:border-primary transition-all shadow-card hover:shadow-elev animate-fade-in-up" style={{ animationDelay: `${i * 0.03}s` }}>
              <CardContent className="p-5">
                {activeCat === "jobs" && (
                  <>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-heading font-bold text-lg">{item.title}</h3>
                      <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-semibold">{item.field}</span>
                    </div>
                    <p className="text-sm text-accent font-semibold flex items-center gap-1 mb-2"><IndianRupee className="w-3 h-3" />{item.salary}</p>
                    <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                    <div className="text-xs text-muted-foreground"><b>Education:</b> {item.education}</div>
                    {item.skills && <div className="flex flex-wrap gap-1 mt-2">{item.skills.slice(0, 4).map((s: string, j: number) => <span key={j} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">{s}</span>)}</div>}
                  </>
                )}
                {activeCat === "colleges" && (
                  <>
                    <h3 className="font-heading font-bold text-lg mb-1">{item.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2"><MapPin className="w-3 h-3" />{item.location} · <span className="text-secondary font-semibold">{item.type}</span></p>
                    <p className="text-sm mb-2">{item.description}</p>
                    <div className="text-xs text-muted-foreground"><b>Fees:</b> {item.fees}</div>
                    {item.topCourses && <div className="flex flex-wrap gap-1 mt-2">{item.topCourses.slice(0, 4).map((s: string, j: number) => <span key={j} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">{s}</span>)}</div>}
                  </>
                )}
                {activeCat === "scholarships" && (
                  <>
                    <h3 className="font-heading font-bold text-lg mb-1">{item.name}</h3>
                    <p className="text-sm text-accent font-semibold mb-2">{item.amount}</p>
                    <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                    <div className="text-xs space-y-1">
                      <div><b>Eligibility:</b> {item.eligibility}</div>
                      <div className="flex items-center gap-1 text-muted-foreground"><Calendar className="w-3 h-3" />{item.deadline}</div>
                    </div>
                  </>
                )}
                {activeCat === "exams" && (
                  <>
                    <h3 className="font-heading font-bold text-lg mb-1">{item.name}</h3>
                    <p className="text-sm text-secondary font-semibold mb-2">For: {item.for}</p>
                    <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                    <div className="text-xs space-y-1">
                      <div><b>Eligibility:</b> {item.eligibility}</div>
                      <div className="flex items-center gap-1 text-muted-foreground"><Calendar className="w-3 h-3" />{item.dates}</div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {!loading && items.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">No results. Try another search.</div>
        )}
      </div>
    </div>
  );
};

export default Explore;
