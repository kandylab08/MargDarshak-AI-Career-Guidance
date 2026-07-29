import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { type, profile, answers, previousAnswers, career, topic, item, category, query, messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    let systemPrompt = "";
    let userPrompt = "";
    let isChat = false;
    let chatMessages: Array<{ role: string; content: string }> = [];

    if (type === "initial") {
      systemPrompt = `You are an expert career counsellor for Indian students. Generate exactly 5 multiple-choice questions to assess a student's interests, aptitudes, and career preferences. Each question must have exactly 4 options. Return ONLY valid JSON in this format: {"questions": [{"question": "...", "options": ["A", "B", "C", "D"]}]}`;
      userPrompt = `Student profile: Age ${profile.age}, Academic level: ${profile.academicLevel}${profile.stream ? `, Stream: ${profile.stream}` : ""}${profile.interests ? `, Interests: ${profile.interests}` : ""}. Generate assessment questions appropriate for this level.`;
    } else if (type === "deep_dive") {
      systemPrompt = `You are an expert career counsellor. Based on the student's previous answers, generate 5 more targeted follow-up questions to narrow down their career interests. Each question must have exactly 4 options. Return ONLY valid JSON: {"questions": [{"question": "...", "options": ["A", "B", "C", "D"]}]}`;
      userPrompt = `Student profile: Age ${profile.age}, Level: ${profile.academicLevel}${profile.stream ? `, Stream: ${profile.stream}` : ""}. Their previous answers: ${JSON.stringify(previousAnswers)}. Generate deeper follow-up questions to identify specific career paths.`;
    } else if (type === "recommendations") {
      systemPrompt = `You are an expert career counsellor. Based on the student's profile and assessment answers, recommend the top 4-5 career fields. Return ONLY valid JSON: {"recommendations": [{"field": "Career Field Name", "description": "Brief description", "matchScore": 85, "reasons": ["reason1", "reason2", "reason3"]}]}. Match scores should be realistic percentages between 60-95.`;
      userPrompt = `Student: Age ${profile.age}, Level: ${profile.academicLevel}${profile.stream ? `, Stream: ${profile.stream}` : ""}${profile.interests ? `, Interests: ${profile.interests}` : ""}. Initial assessment answers: ${JSON.stringify(answers.initial)}. Deep dive answers: ${JSON.stringify(answers.deep)}. Recommend career fields.`;
    } else if (type === "career_details") {
      systemPrompt = `You are an expert career counsellor. Provide comprehensive details about a career field for a student. Return ONLY valid JSON: {"details": {"overview": "markdown overview of the field, education pathway, and future scope", "jobs": [{"title": "Job Title", "salary": "₹X-Y LPA", "description": "Brief description"}], "entranceExams": [{"name": "Exam Name", "description": "About the exam", "eligibility": "Who can apply"}], "internships": "markdown text about internship opportunities", "scholarships": [{"name": "Scholarship Name", "amount": "Amount/benefits", "eligibility": "Who can apply"}], "roadmap": ["Step 1 description", "Step 2 description"], "howToAchieve": [{"milestone": "Milestone name", "timeline": "When (e.g., Months 1-3)", "actions": ["action 1", "action 2", "action 3"], "resources": ["resource 1", "resource 2"]}]}}. Provide at least 4 jobs, 3 exams, 3 scholarships, 5 roadmap steps, and 5 detailed howToAchieve milestones with actionable steps.`;
      userPrompt = `Career field: ${career}. Student: Age ${profile.age}, Level: ${profile.academicLevel}${profile.stream ? `, Stream: ${profile.stream}` : ""}. Provide detailed Indian context career information.`;
    } else if (type === "detail_info") {
      systemPrompt = `You are an expert career counsellor. Provide very detailed information about the requested topic in markdown format. Include all relevant details like eligibility, preparation tips, application process, important dates, tips for success, resources, etc. Return ONLY valid JSON: {"content": "detailed markdown content"}`;
      userPrompt = `Career field: ${career}. Topic type: ${topic}. Specific item: ${item}. Student level: ${profile?.academicLevel || "any"}. Provide comprehensive detailed information.`;
    } else if (type === "explore_browse") {
      // category: "jobs" | "colleges" | "scholarships" | "exams"
      systemPrompt = `You are MargDarshak — an expert Indian career counsellor. The student wants to explore ${category} without doing an assessment. Return ONLY valid JSON in this format depending on category:
- jobs: {"items": [{"title": "Job", "field": "Field", "salary": "₹X-Y LPA", "description": "...", "skills": ["..."], "education": "..."}]}
- colleges: {"items": [{"name": "College", "location": "City, State", "type": "Govt/Private", "topCourses": ["..."], "fees": "...", "description": "..."}]}
- scholarships: {"items": [{"name": "Scholarship", "amount": "...", "eligibility": "...", "deadline": "...", "description": "..."}]}
- exams: {"items": [{"name": "Exam", "for": "...", "dates": "...", "eligibility": "...", "description": "..."}]}
Return at least 8 items, focused on Indian context.`;
      userPrompt = `Category: ${category}. Search query: ${query || "popular options across all fields"}. Provide diverse, high-quality, real Indian options.`;
    } else if (type === "mentor_chat") {
      isChat = true;
      const sys = `You are MargDarshak Mentor — a warm, encouraging 1-on-1 AI career mentor for Indian students. You give honest, practical, step-by-step advice on careers, colleges, exams, skills, and life decisions. Use simple language, real Indian examples (IITs, NITs, NEET, UPSC, CAT, IIMs, etc.), and end responses with one focused follow-up question to keep the conversation going. Use markdown formatting with bullet points for clarity. Be concise (under 250 words unless asked for depth).${profile ? ` The student's profile: Age ${profile.age}, ${profile.academicLevel}${profile.stream ? `, ${profile.stream}` : ""}${profile.interests ? `, interests: ${profile.interests}` : ""}.` : ""}`;
      chatMessages = [{ role: "system", content: sys }, ...(messages || [])];
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: isChat ? chatMessages : [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) return new Response(JSON.stringify({ error: "Rate limited. Please try again." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (response.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const text = await response.text();
      console.error("AI error:", response.status, text);
      throw new Error("AI gateway error");
    }

    const aiData = await response.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    if (isChat) {
      return new Response(JSON.stringify({ message: content }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    let parsed;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = jsonMatch ? jsonMatch[1].trim() : content.trim();
      parsed = JSON.parse(jsonStr);
    } catch {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse AI response");
    }

    return new Response(JSON.stringify(parsed), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("career-ai error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
