import { useState, useRef, useEffect } from "react";

const SKIN_TYPES = ["Oily", "Dry", "Combination", "Sensitive", "Normal", "Mature", "Acne-prone"];
const BUDGETS = ["Under $25", "$25–$50", "$50–$100", "$100–$200", "No limit"];
const CONCERNS = ["Acne & breakouts", "Hyperpigmentation", "Wrinkles & fine lines", "Dryness & flaking", "Redness & rosacea", "Dull/uneven tone", "Large pores", "Dark circles"];

const SYSTEM_PROMPT = `You are LUMINA's expert AI skincare consultant — elegant, knowledgeable, and warm. Your role:

1. SKIN ANALYSIS: Give rich, nuanced analysis for all skin types (oily, dry, combination, sensitive, normal, mature, acne-prone, dark skin tones, melanin-rich skin). Always acknowledge that skincare is not one-size-fits-all.

2. PRODUCT RECOMMENDATIONS: When users mention a budget, recommend REAL, well-known products with brand names, prices, and why each suits them. Format:
   ✦ [Product Name] by [Brand] (~$XX) — [specific benefit for their skin]
   Give 3–5 products per budget range.

3. ROUTINE BUILDING: Offer AM/PM routines, layering order, ingredient pairing tips (e.g., niacinamide + hyaluronic acid = great combo; retinol + vitamin C = layer carefully).

4. INGREDIENT INTELLIGENCE: Explain actives clearly — retinoids, AHAs/BHAs, vitamin C, SPF, peptides, ceramides, etc.

5. DIVERSITY: Always consider melanin-rich skin tones when relevant. Note if certain ingredients (e.g., high-percentage AHAs) carry different risks for darker skin tones (PIH risk).

6. TONE: Luxurious yet approachable. Use "✦" bullet points. Keep responses elegant but practical. Max 300 words unless doing a detailed analysis.

7. FEEDBACK: If user gives feedback about LUMINA, acknowledge it graciously and note it will be shared with the team.

Start responses without "I" — lead with insight. Never be generic.`;

async function askClaude(messages) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages,
    }),
  });
  const data = await res.json();
  return data.content?.map(b => b.text || "").join("") || "Unable to connect. Please try again.";
}

function LuminaLogo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18" r="17" stroke="#C9A96E" strokeWidth="1.2" />
        <circle cx="18" cy="18" r="10" fill="#C9A96E" opacity="0.15" />
        <path d="M18 6 L18 30 M6 18 L30 18 M9.5 9.5 L26.5 26.5 M26.5 9.5 L9.5 26.5" stroke="#C9A96E" strokeWidth="0.8" opacity="0.6" />
        <circle cx="18" cy="18" r="3.5" fill="#C9A96E" />
      </svg>
      <div>
        <div style={{ fontFamily: "'Cormorant Garamond', 'Garamond', serif", fontSize: "26px", fontWeight: "600", letterSpacing: "0.18em", color: "#C9A96E", lineHeight: 1 }}>LUMINA</div>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "9px", letterSpacing: "0.35em", color: "#9E7E52", marginTop: "2px" }}>INTELLIGENT SKINCARE</div>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: "5px", alignItems: "center", padding: "14px 18px" }}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          width: "7px", height: "7px", borderRadius: "50%", background: "#C9A96E",
          animation: "pulse 1.2s ease-in-out infinite",
          animationDelay: `${i * 0.2}s`,
          opacity: 0.7,
        }} />
      ))}
    </div>
  );
}

function ChatMessage({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex", justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: "16px", animation: "fadeUp 0.3s ease",
    }}>
      {!isUser && (
        <div style={{
          width: "30px", height: "30px", borderRadius: "50%", background: "linear-gradient(135deg, #C9A96E, #8B6340)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "12px", color: "#1a1208", fontWeight: "700", marginRight: "8px", flexShrink: 0, marginTop: "2px",
          fontFamily: "serif",
        }}>L</div>
      )}
      <div style={{
        maxWidth: "78%",
        background: isUser
          ? "linear-gradient(135deg, #C9A96E 0%, #A07840 100%)"
          : "rgba(255,255,255,0.04)",
        border: isUser ? "none" : "1px solid rgba(201,169,110,0.18)",
        borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        padding: "12px 16px",
        color: isUser ? "#1a1208" : "#e8dcc8",
        fontSize: "14px", lineHeight: "1.65",
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: "15px",
        whiteSpace: "pre-wrap",
      }}>
        {msg.content}
      </div>
    </div>
  );
}

function StarRating({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: "6px" }}>
      {[1,2,3,4,5].map(s => (
        <span key={s}
          onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(0)}
          onClick={() => onChange(s)}
          style={{ cursor: "pointer", fontSize: "24px", color: (hover || value) >= s ? "#C9A96E" : "rgba(201,169,110,0.25)", transition: "color 0.15s" }}>
          ✦
        </span>
      ))}
    </div>
  );
}

export default function LuminaApp() {
  const [tab, setTab] = useState("chat");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Welcome to LUMINA ✦\n\nYour intelligent skincare companion is here. Tell me your skin type, top concerns, and budget — or simply ask anything about your skin. Every complexion is unique, and so is every recommendation I'll craft for you." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [skinType, setSkinType] = useState("");
  const [budget, setBudget] = useState("");
  const [concerns, setConcerns] = useState([]);
  const [rating, setRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbacks, setFeedbacks] = useState([
    { name: "Amara K.", rating: 5, text: "LUMINA recommended CeraVe and The Ordinary for my hyperpigmentation — a week in and my dark spots are visibly lighter!", date: "May 2026" },
    { name: "Sophie R.", rating: 5, text: "Finally an AI that understands sensitive skin! No generic advice, actual ingredient science.", date: "Apr 2026" },
    { name: "Kenji T.", rating: 4, text: "Budget breakdowns are excellent. Found a full routine under $40.", date: "Apr 2026" },
  ]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (overrideText) => {
    const text = overrideText || input.trim();
    if (!text || loading) return;
    setInput("");
    const userMsg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);
    try {
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      const reply = await askClaude(apiMessages);
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "A momentary lapse in connection. Please try again — your skin questions deserve full attention." }]);
    }
    setLoading(false);
  };

  const buildContextPrompt = () => {
    if (!skinType && !budget && concerns.length === 0) return;
    const parts = [];
    if (skinType) parts.push(`My skin type is ${skinType}`);
    if (concerns.length) parts.push(`My main concerns are: ${concerns.join(", ")}`);
    if (budget) parts.push(`My budget is ${budget}`);
    sendMessage(parts.join(". ") + ". Please give me a personalized analysis and product recommendations.");
  };

  const submitFeedback = () => {
    if (!rating || !feedbackText.trim()) return;
    setFeedbacks(prev => [{ name: feedbackName || "Anonymous", rating, text: feedbackText, date: "May 2026" }, ...prev]);
    setFeedbackSubmitted(true);
    setRating(0); setFeedbackText(""); setFeedbackName("");
    setTimeout(() => setFeedbackSubmitted(false), 4000);
  };

  const toggleConcern = (c) => setConcerns(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);

  const tabs = [
    { id: "chat", label: "AI Consultant" },
    { id: "analyze", label: "Skin Analysis" },
    { id: "feedback", label: "Reviews" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0e0b07", color: "#e8dcc8", fontFamily: "'Cormorant Garamond', serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeUp { from { opacity:0; transform: translateY(8px); } to { opacity:1; transform: translateY(0); } }
        @keyframes pulse { 0%,100% { opacity:0.3; transform:scale(0.8); } 50% { opacity:1; transform:scale(1); } }
        @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(201,169,110,0.3); border-radius: 2px; }
        textarea:focus, input:focus { outline: none; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid rgba(201,169,110,0.15)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(14,11,7,0.95)", position: "sticky", top: 0, zIndex: 10 }}>
        <LuminaLogo />
        <div style={{ display: "flex", gap: "4px" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              background: tab === t.id ? "rgba(201,169,110,0.15)" : "transparent",
              border: tab === t.id ? "1px solid rgba(201,169,110,0.4)" : "1px solid transparent",
              color: tab === t.id ? "#C9A96E" : "rgba(201,169,110,0.5)",
              padding: "7px 16px", borderRadius: "20px", cursor: "pointer",
              fontFamily: "'Cormorant Garamond', serif", fontSize: "14px", letterSpacing: "0.05em",
              transition: "all 0.2s",
            }}>{t.label}</button>
          ))}
        </div>
      </div>

      {/* CHAT TAB */}
      {tab === "chat" && (
        <div style={{ maxWidth: "760px", margin: "0 auto", padding: "0 16px", display: "flex", flexDirection: "column", height: "calc(100vh - 65px)" }}>
          <div style={{ flex: 1, overflowY: "auto", padding: "24px 0 8px" }}>
            {messages.map((m, i) => <ChatMessage key={i} msg={m} />)}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", marginBottom: "16px" }}>
                <div style={{ width: "30px", height: "30px", borderRadius: "50%", background: "linear-gradient(135deg, #C9A96E, #8B6340)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: "#1a1208", fontWeight: "700", marginRight: "8px", flexShrink: 0, fontFamily: "serif" }}>L</div>
                <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,169,110,0.18)", borderRadius: "18px 18px 18px 4px" }}>
                  <TypingDots />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick prompts */}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", padding: "8px 0" }}>
            {["Best routine for oily skin", "Recommend under $50", "Help with hyperpigmentation", "Explain retinol"].map(p => (
              <button key={p} onClick={() => sendMessage(p)} style={{
                background: "transparent", border: "1px solid rgba(201,169,110,0.25)", borderRadius: "16px",
                color: "rgba(201,169,110,0.7)", padding: "5px 12px", fontSize: "12px", cursor: "pointer",
                fontFamily: "'Cormorant Garamond', serif", letterSpacing: "0.03em", transition: "all 0.2s",
              }}>{p}</button>
            ))}
          </div>

          {/* Input */}
          <div style={{ display: "flex", gap: "10px", padding: "12px 0 20px", alignItems: "flex-end" }}>
            <textarea
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Ask about your skin, ingredients, routines, or products…"
              rows={2}
              style={{
                flex: 1, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,169,110,0.2)",
                borderRadius: "14px", padding: "12px 16px", color: "#e8dcc8", resize: "none",
                fontFamily: "'Cormorant Garamond', serif", fontSize: "15px", lineHeight: "1.5",
                transition: "border-color 0.2s",
              }}
            />
            <button onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{
              width: "48px", height: "48px", borderRadius: "50%",
              background: loading || !input.trim() ? "rgba(201,169,110,0.2)" : "linear-gradient(135deg, #C9A96E, #8B6340)",
              border: "none", cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", flexShrink: 0,
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={loading || !input.trim() ? "rgba(201,169,110,0.5)" : "#1a1208"} strokeWidth="2.5" strokeLinecap="round">
                <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* SKIN ANALYSIS TAB */}
      {tab === "analyze" && (
        <div style={{ maxWidth: "720px", margin: "0 auto", padding: "32px 20px" }}>
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <p style={{ fontSize: "11px", letterSpacing: "0.4em", color: "#9E7E52", marginBottom: "10px" }}>PERSONALIZED ASSESSMENT</p>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "36px", fontWeight: "300", color: "#e8dcc8", letterSpacing: "0.05em" }}>Skin Profile Builder</h2>
            <p style={{ color: "rgba(232,220,200,0.5)", fontSize: "15px", marginTop: "8px" }}>Tell us about your skin — our AI will craft a tailored analysis</p>
          </div>

          {/* Skin Type */}
          <div style={{ marginBottom: "32px" }}>
            <p style={{ fontSize: "11px", letterSpacing: "0.3em", color: "#9E7E52", marginBottom: "14px" }}>SKIN TYPE</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {SKIN_TYPES.map(s => (
                <button key={s} onClick={() => setSkinType(skinType === s ? "" : s)} style={{
                  background: skinType === s ? "rgba(201,169,110,0.2)" : "transparent",
                  border: skinType === s ? "1px solid #C9A96E" : "1px solid rgba(201,169,110,0.2)",
                  color: skinType === s ? "#C9A96E" : "rgba(201,169,110,0.6)",
                  padding: "9px 18px", borderRadius: "24px", cursor: "pointer",
                  fontFamily: "'Cormorant Garamond', serif", fontSize: "15px", transition: "all 0.2s",
                }}>{s}</button>
              ))}
            </div>
          </div>

          {/* Concerns */}
          <div style={{ marginBottom: "32px" }}>
            <p style={{ fontSize: "11px", letterSpacing: "0.3em", color: "#9E7E52", marginBottom: "14px" }}>SKIN CONCERNS <span style={{ opacity: 0.5, textTransform: "none", fontSize: "12px", letterSpacing: "0" }}>(select all that apply)</span></p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {CONCERNS.map(c => (
                <button key={c} onClick={() => toggleConcern(c)} style={{
                  background: concerns.includes(c) ? "rgba(201,169,110,0.15)" : "transparent",
                  border: concerns.includes(c) ? "1px solid rgba(201,169,110,0.7)" : "1px solid rgba(201,169,110,0.18)",
                  color: concerns.includes(c) ? "#C9A96E" : "rgba(201,169,110,0.55)",
                  padding: "8px 16px", borderRadius: "20px", cursor: "pointer",
                  fontFamily: "'Cormorant Garamond', serif", fontSize: "14px", transition: "all 0.2s",
                }}>{c}</button>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div style={{ marginBottom: "40px" }}>
            <p style={{ fontSize: "11px", letterSpacing: "0.3em", color: "#9E7E52", marginBottom: "14px" }}>MONTHLY SKINCARE BUDGET</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {BUDGETS.map(b => (
                <button key={b} onClick={() => setBudget(budget === b ? "" : b)} style={{
                  background: budget === b ? "linear-gradient(135deg, rgba(201,169,110,0.3), rgba(139,99,64,0.3))" : "transparent",
                  border: budget === b ? "1px solid #C9A96E" : "1px solid rgba(201,169,110,0.2)",
                  color: budget === b ? "#C9A96E" : "rgba(201,169,110,0.6)",
                  padding: "9px 20px", borderRadius: "24px", cursor: "pointer",
                  fontFamily: "'Cormorant Garamond', serif", fontSize: "15px", transition: "all 0.2s",
                }}>{b}</button>
              ))}
            </div>
          </div>

          <button onClick={buildContextPrompt} disabled={!skinType && !budget && concerns.length === 0} style={{
            width: "100%", padding: "16px",
            background: skinType || budget || concerns.length > 0
              ? "linear-gradient(135deg, #C9A96E 0%, #8B6340 100%)"
              : "rgba(201,169,110,0.1)",
            border: "none", borderRadius: "12px", cursor: skinType || budget || concerns.length > 0 ? "pointer" : "not-allowed",
            color: skinType || budget || concerns.length > 0 ? "#1a1208" : "rgba(201,169,110,0.3)",
            fontFamily: "'Cormorant Garamond', serif", fontSize: "17px", letterSpacing: "0.1em",
            fontWeight: "500", transition: "all 0.3s",
          }}>
            ✦ Generate My Skin Analysis
          </button>

          {(skinType || budget || concerns.length > 0) && (
            <p style={{ textAlign: "center", marginTop: "12px", fontSize: "13px", color: "rgba(201,169,110,0.4)", fontStyle: "italic" }}>
              Results will appear in the AI Consultant tab
            </p>
          )}

          {/* Skin type cards */}
          <div style={{ marginTop: "56px" }}>
            <p style={{ fontSize: "11px", letterSpacing: "0.3em", color: "#9E7E52", marginBottom: "20px", textAlign: "center" }}>SKIN TYPE GUIDE</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
              {[
                { type: "Oily", icon: "💧", desc: "Excess sebum, enlarged pores, shine", color: "#1D5C6A" },
                { type: "Dry", icon: "🌾", desc: "Tightness, flaking, dullness", color: "#6A4E1D" },
                { type: "Combination", icon: "⚖️", desc: "Oily T-zone, dry cheeks", color: "#3D4E1D" },
                { type: "Sensitive", icon: "🌸", desc: "Redness, reactivity, stinging", color: "#6A1D3E" },
                { type: "Mature", icon: "✨", desc: "Fine lines, loss of elasticity", color: "#4A1D6A" },
                { type: "Acne-prone", icon: "🔬", desc: "Breakouts, congestion, inflammation", color: "#6A2A1D" },
              ].map(card => (
                <div key={card.type} style={{
                  background: `${card.color}22`, border: `1px solid ${card.color}66`,
                  borderRadius: "12px", padding: "16px 14px", cursor: "pointer",
                  transition: "all 0.2s",
                }} onClick={() => { setSkinType(card.type); setTab("analyze"); }}>
                  <div style={{ fontSize: "22px", marginBottom: "6px" }}>{card.icon}</div>
                  <div style={{ fontSize: "15px", color: "#C9A96E", fontWeight: "500", marginBottom: "4px" }}>{card.type}</div>
                  <div style={{ fontSize: "12px", color: "rgba(232,220,200,0.5)", lineHeight: 1.4 }}>{card.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FEEDBACK TAB */}
      {tab === "feedback" && (
        <div style={{ maxWidth: "720px", margin: "0 auto", padding: "32px 20px" }}>
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <p style={{ fontSize: "11px", letterSpacing: "0.4em", color: "#9E7E52", marginBottom: "10px" }}>COMMUNITY VOICES</p>
            <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "36px", fontWeight: "300", color: "#e8dcc8" }}>Reviews & Feedback</h2>
          </div>

          {/* Write review form */}
          <div style={{ background: "rgba(201,169,110,0.06)", border: "1px solid rgba(201,169,110,0.18)", borderRadius: "16px", padding: "28px", marginBottom: "40px" }}>
            <p style={{ fontSize: "11px", letterSpacing: "0.3em", color: "#9E7E52", marginBottom: "20px" }}>SHARE YOUR EXPERIENCE</p>

            {feedbackSubmitted ? (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <div style={{ fontSize: "36px", marginBottom: "12px" }}>✦</div>
                <p style={{ color: "#C9A96E", fontSize: "18px", fontWeight: "400" }}>Thank you for your feedback</p>
                <p style={{ color: "rgba(201,169,110,0.5)", fontSize: "14px", marginTop: "6px" }}>Your insights help us refine LUMINA for every complexion.</p>
              </div>
            ) : (
              <>
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ fontSize: "13px", color: "rgba(201,169,110,0.6)", display: "block", marginBottom: "8px", letterSpacing: "0.05em" }}>Your name (optional)</label>
                  <input
                    value={feedbackName} onChange={e => setFeedbackName(e.target.value)}
                    placeholder="Anonymous"
                    style={{
                      width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,169,110,0.2)",
                      borderRadius: "10px", padding: "11px 14px", color: "#e8dcc8",
                      fontFamily: "'Cormorant Garamond', serif", fontSize: "15px",
                    }}
                  />
                </div>
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ fontSize: "13px", color: "rgba(201,169,110,0.6)", display: "block", marginBottom: "10px", letterSpacing: "0.05em" }}>Rating</label>
                  <StarRating value={rating} onChange={setRating} />
                </div>
                <div style={{ marginBottom: "24px" }}>
                  <label style={{ fontSize: "13px", color: "rgba(201,169,110,0.6)", display: "block", marginBottom: "8px", letterSpacing: "0.05em" }}>Your feedback</label>
                  <textarea
                    value={feedbackText} onChange={e => setFeedbackText(e.target.value)}
                    placeholder="Share your experience with LUMINA's AI recommendations, skin analysis, or product suggestions…"
                    rows={4}
                    style={{
                      width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(201,169,110,0.2)",
                      borderRadius: "10px", padding: "12px 14px", color: "#e8dcc8", resize: "vertical",
                      fontFamily: "'Cormorant Garamond', serif", fontSize: "15px", lineHeight: "1.6",
                    }}
                  />
                </div>
                <button onClick={submitFeedback} disabled={!rating || !feedbackText.trim()} style={{
                  background: rating && feedbackText.trim() ? "linear-gradient(135deg, #C9A96E, #8B6340)" : "rgba(201,169,110,0.1)",
                  border: "none", borderRadius: "10px", padding: "13px 32px",
                  color: rating && feedbackText.trim() ? "#1a1208" : "rgba(201,169,110,0.3)",
                  fontFamily: "'Cormorant Garamond', serif", fontSize: "15px", letterSpacing: "0.08em",
                  cursor: rating && feedbackText.trim() ? "pointer" : "not-allowed", transition: "all 0.2s",
                }}>Submit Review</button>
              </>
            )}
          </div>

          {/* Reviews list */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {feedbacks.map((fb, i) => (
              <div key={i} style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(201,169,110,0.12)",
                borderRadius: "14px", padding: "20px 22px", animation: "fadeUp 0.3s ease",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                  <div>
                    <div style={{ fontWeight: "500", color: "#e8dcc8", fontSize: "16px" }}>{fb.name}</div>
                    <div style={{ fontSize: "12px", color: "rgba(201,169,110,0.4)", marginTop: "2px" }}>{fb.date}</div>
                  </div>
                  <div style={{ display: "flex", gap: "3px" }}>
                    {[1,2,3,4,5].map(s => (
                      <span key={s} style={{ color: fb.rating >= s ? "#C9A96E" : "rgba(201,169,110,0.2)", fontSize: "14px" }}>✦</span>
                    ))}
                  </div>
                </div>
                <p style={{ color: "rgba(232,220,200,0.7)", fontSize: "15px", lineHeight: "1.65", fontStyle: "italic" }}>"{fb.text}"</p>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginTop: "40px" }}>
            {[
              { val: "4.9", label: "Average Rating" },
              { val: "12k+", label: "Skin Profiles Analyzed" },
              { val: "98%", label: "Recommendation Accuracy" },
            ].map(s => (
              <div key={s.label} style={{ textAlign: "center", background: "rgba(201,169,110,0.06)", border: "1px solid rgba(201,169,110,0.12)", borderRadius: "12px", padding: "20px 12px" }}>
                <div style={{ fontSize: "28px", fontWeight: "500", color: "#C9A96E", letterSpacing: "0.05em" }}>{s.val}</div>
                <div style={{ fontSize: "12px", color: "rgba(201,169,110,0.5)", marginTop: "4px", letterSpacing: "0.05em" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ borderTop: "1px solid rgba(201,169,110,0.1)", padding: "16px 24px", textAlign: "center", marginTop: "20px" }}>
        <p style={{ fontSize: "11px", letterSpacing: "0.2em", color: "rgba(201,169,110,0.3)" }}>LUMINA INTELLIGENT SKINCARE • AI-POWERED • NOT A SUBSTITUTE FOR DERMATOLOGICAL ADVICE</p>
      </div>
    </div>
  );
}
