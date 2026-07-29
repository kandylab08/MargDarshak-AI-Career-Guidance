import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Loader2, Send, ArrowLeft, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import Header from "@/components/Header";
import logo from "@/assets/logo.png";

interface Msg { role: "user" | "assistant"; content: string; }

const suggestions = [
  "I'm in class 12 PCM. Should I do JEE or look at private engineering colleges?",
  "What career options exist for a commerce student who doesn't want CA?",
  "How do I prepare for UPSC while in college?",
  "Which is better: BBA + MBA or B.Tech + MBA?",
];

const Mentor = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const profile = JSON.parse(sessionStorage.getItem("studentProfile") || "{}");

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const newMsgs: Msg[] = [...messages, { role: "user", content: trimmed }];
    setMessages(newMsgs);
    setInput("");
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("career-ai", {
        body: { type: "mentor_chat", messages: newMsgs, profile },
      });
      if (error) throw error;
      setMessages([...newMsgs, { role: "assistant", content: data.message }]);
    } catch (err: any) {
      toast({ title: "Mentor unavailable", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="max-w-3xl mx-auto w-full px-4 py-4 flex-1 flex flex-col">
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-1 mb-2 self-start">
          <ArrowLeft className="w-4 h-4" /> Home
        </Button>

        <Card className="flex-1 flex flex-col overflow-hidden border-2 shadow-elev">
          {/* Mentor header */}
          <div className="p-4 gradient-hero text-primary-foreground flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <img src={logo} alt="" className="w-9 h-9" />
            </div>
            <div>
              <div className="font-heading font-bold text-lg flex items-center gap-2">MargDarshak Mentor <Sparkles className="w-4 h-4" /></div>
              <div className="text-xs opacity-90">Your personal AI career guide · Online</div>
            </div>
          </div>

          {/* Chat */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[400px] max-h-[60vh]">
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="text-center py-6">
                  <img src={logo} alt="" className="w-16 h-16 mx-auto mb-3 animate-float" />
                  <h3 className="font-heading font-bold text-lg mb-1">Namaste! 🙏 I'm your mentor.</h3>
                  <p className="text-sm text-muted-foreground">Ask me anything about careers, colleges, exams or your next move.</p>
                </div>
                <div className="grid gap-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Try asking:</p>
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => send(s)}
                      className="text-left text-sm p-3 rounded-xl border-2 border-border hover:border-primary hover:bg-primary/5 transition-all"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-fade-in-up`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-muted text-foreground rounded-bl-sm"
                }`}>
                  {m.role === "assistant" ? (
                    <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-2">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm">{m.content}</p>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-2xl px-4 py-3 flex items-center gap-2 rounded-bl-sm">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">Mentor is thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="border-t border-border p-3 flex gap-2 bg-card"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your mentor anything..."
              disabled={loading}
              className="h-11"
              autoFocus
            />
            <Button type="submit" variant="hero" size="icon" disabled={loading || !input.trim()} className="h-11 w-11 shrink-0">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Mentor;
