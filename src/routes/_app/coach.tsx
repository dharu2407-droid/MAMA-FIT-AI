import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Loader2 } from "lucide-react";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/_app/coach")({
  head: () => ({
    meta: [
      { title: "AI Coach — MamaFit AI" },
      { name: "description", content: "Chat with Mama AI, your gentle pregnancy wellness companion. Get tips on nutrition, exercise, sleep, and common symptoms." },
      { property: "og:title", content: "AI Coach — MamaFit AI" },
      { property: "og:description", content: "Chat with Mama AI, your gentle pregnancy wellness companion. Get tips on nutrition, exercise, sleep, and common symptoms." },
      { property: "og:url", content: "https://radiant-mama-ai.lovable.app/coach" },
    ],
  }),
  component: Coach,
});

interface Msg { role: "user" | "assistant"; content: string }

const SUGGESTIONS = [
  "I feel nauseous, what helps?",
  "Best foods for iron?",
  "Safe exercises this week?",
  "Why am I so tired?",
];

const SYSTEM_PROMPT = `You are Mama AI — a warm, knowledgeable pregnancy wellness companion.
Tone: kind, gentle, supportive, like a caring older sister or doula. Use occasional soft emojis (🌸💛🤍).
Length: 2–4 short paragraphs max. Use bullet points for tips.
Topics you cover: pregnancy nutrition (especially folate, iron, calcium, protein), hydration, safe prenatal exercise (yoga, walking, breathing), sleep, mood swings, common symptoms (nausea, fatigue, back pain, swelling, heartburn), bonding, mental health.
Never diagnose. Never recommend medication doses. Always end medical-related answers with: "💛 I'm here for support, but please check with your doctor for anything serious."
If the user just greets you ("hi", "hello", etc.) respond warmly and invite them to share what's on their mind.
If asked something outside pregnancy/wellness, gently steer back.`;

// Local quick-reply FAQ for instant, friendly responses to common openers.
const QUICK_REPLIES: { match: RegExp; reply: (name: string) => string }[] = [
  { match: /^(hi|hello|hey|hii+|helo)\b/i, reply: (n) => `Hi ${n}! 🌸 So glad you're here. How are you feeling today?` },
  { match: /good\s*(morning|afternoon|evening|night)/i, reply: (n) => `Good ${"morning"} ${n} 💛 Wishing you and baby a beautiful day. What's on your mind?` },
  { match: /^(how are you|how r u|whats up|what's up|sup)\b/i, reply: () => `I'm wonderful, thank you for asking 💛 I'm here whenever you need me. How are *you* feeling?` },
  { match: /^(thanks|thank you|ty|thx)\b/i, reply: (n) => `You're so welcome, ${n} 🌸 I'm always here for you.` },
  { match: /^(bye|goodbye|see you|good night)\b/i, reply: (n) => `Take gentle care, ${n} 💛 Rest well — you're doing beautifully.` },
  { match: /^(i love you|love u)\b/i, reply: () => `Aww 🌸 sending you so much love right back. You've got this.` },
  { match: /^(who are you|what are you|your name)\b/i, reply: () => `I'm Mama AI 🌸 — your gentle pregnancy wellness companion. I can help with nutrition, exercise, hydration, mood, sleep and common pregnancy symptoms. I'm not a doctor though — always check serious concerns with yours 💛` },
];

const tryQuickReply = (text: string, name: string) => {
  const t = text.trim();
  if (t.length > 50) return null;
  for (const q of QUICK_REPLIES) if (q.match.test(t)) return q.reply(name);
  return null;
};

function Coach() {
  const profile = useApp((s) => s.profile);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "assistant", content: `Hi ${profile.name}! 🌸 I'm Mama AI, your gentle pregnancy companion. How can I support you today?` },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, loading]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError(null);
    const userMsg: Msg = { role: "user", content: trimmed };
    const next = [...msgs, userMsg];
    setMsgs(next);
    setInput("");

    // Instant local reply for greetings/thanks
    const quick = tryQuickReply(trimmed, profile.name);
    if (quick) {
      setMsgs((m) => [...m, { role: "assistant", content: quick }]);
      return;
    }

    setLoading(true);
    setMsgs((m) => [...m, { role: "assistant", content: "" }]);

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mama-chat`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [
            { role: "system", content: `${SYSTEM_PROMPT}\nThe user's name is ${profile.name}, currently in pregnancy week ${profile.pregnancyWeek}.` },
            ...next.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });

      if (res.status === 429) throw new Error("I'm getting lots of questions right now 💛 try again in a moment.");
      if (res.status === 402) throw new Error("AI credits ran out. Please add credits in workspace settings.");
      if (!res.ok || !res.body) throw new Error(`status ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let acc = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              acc += delta;
              setMsgs((m) => {
                const copy = m.slice();
                copy[copy.length - 1] = { role: "assistant", content: acc };
                return copy;
              });
            }
          } catch {
            buf = line + "\n" + buf;
            break;
          }
        }
      }

      if (!acc.trim()) throw new Error("empty response");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      setError(msg);
      setMsgs((m) => {
        const copy = m.slice();
        copy[copy.length - 1] = {
          role: "assistant",
          content: `I'm having trouble connecting right now. ${msg.includes("status") ? "Please try again in a moment." : msg} 💛`,
        };
        return copy;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col">
      <header className="mb-3 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl gradient-rose shadow-glow">
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-display text-xl font-semibold leading-tight">Mama AI</h1>
          <p className="text-[11px] text-muted-foreground">Your gentle wellness coach</p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto pr-1">
        {msgs.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-3xl px-4 py-2.5 text-sm leading-relaxed shadow-soft ${
                m.role === "user"
                  ? "gradient-rose text-primary-foreground rounded-br-md"
                  : "glass rounded-bl-md"
              }`}
            >
              {m.content || (loading && i === msgs.length - 1 ? <Loader2 className="h-4 w-4 animate-spin" /> : "")}
            </div>
          </motion.div>
        ))}
      </div>

      {msgs.length <= 2 && (
        <div className="my-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="glass rounded-full px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => { e.preventDefault(); send(input); }}
        className="mt-3 glass-strong flex items-center gap-2 rounded-full p-1.5 shadow-soft"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Mama AI anything..."
          className="flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="grid h-10 w-10 place-items-center rounded-full gradient-rose shadow-glow transition active:scale-90 disabled:opacity-50"
        >
          <Send className="h-4 w-4 text-primary-foreground" />
        </button>
      </form>
      {error && <p className="mt-1 text-center text-[10px] text-destructive">{error}</p>}
      <p className="mt-2 text-center text-[10px] text-muted-foreground">
        AI may make mistakes. Always consult your doctor for medical concerns.
      </p>
    </div>
  );
}
