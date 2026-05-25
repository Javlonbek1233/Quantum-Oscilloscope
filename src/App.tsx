import React, { useState, useEffect, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Compass,
  Play,
  Pause,
  CompassIcon,
  BookOpen,
  MessageCircle,
  Moon,
  Volume2,
  Calendar,
  Layers,
  Heart,
  Briefcase,
  AlertTriangle,
  RotateCcw,
  RefreshCw,
  Send,
  Sparkle,
  Zap,
  Check,
  Eye,
  Info
} from "lucide-react";

import { ZODIAC_SIGNS } from "./data/zodiac";
import { TAROT_DECK } from "./data/tarot";
import { CosmicSolfeggioSynth } from "./utils/audio";
import CosmicBackground from "./components/CosmicBackground";
import { ZodiacSign, TarotCard, ChatMessage } from "./types";

// Keep a single instance of the synth as a global-like state
const globalSynth = new CosmicSolfeggioSynth();

export default function App() {
  const [activeTab, setActiveTab] = useState<"forecast" | "tarot" | "meditate" | "zodiac" | "oracle">("forecast");
  const [selectedSign, setSelectedSign] = useState<ZodiacSign>(ZODIAC_SIGNS[0]);
  const [forecastMode, setForecastMode] = useState<"general" | "love" | "career" | "shadow">("general");

  // Oracle Chat States
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Greetings, seeker of light and shadow. I am Cassandra, your celestial guide on this path. Describe your current dilemma, share a recent dream, or speak of your birth stars—and I shall channel the wisdom of the nebulas for you.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isOracleLoading, setIsOracleLoading] = useState(false);
  const [oracleError, setOracleError] = useState<string | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Astrological channeling state
  const [astrologyChanneling, setAstrologyChanneling] = useState<string>("");
  const [isChannelingLoading, setIsChannelingLoading] = useState(false);

  // Audio system states
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackName, setTrackName] = useState("Ethereal Echoes");
  const [solfeggioFreq, setSolfeggioFreq] = useState(432);
  const audioIntervalRef = useRef<any>(null);
  const [visualizerBars, setVisualizerBars] = useState<number[]>(Array(12).fill(10));

  // Breathing state
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold Inside" | "Exhale" | "Hold Outside">("Inhale");
  const [breathSeconds, setBreathSeconds] = useState(4);

  // Tarot Spread States
  const [tarotSpreadMode, setTarotSpreadMode] = useState<"single" | "three" | "five">("single");
  const [drawnCards, setDrawnCards] = useState<{
    card: TarotCard;
    isReversed: boolean;
    role: string;
    isRevealed: boolean;
  }[]>([]);
  const [tarotReadingText, setTarotReadingText] = useState<string>("");
  const [isTarotSynthesizing, setIsTarotSynthesizing] = useState(false);

  // Encyclopedia states
  const [searchQuery, setSearchQuery] = useState("");
  const [activeEncyclopediaSign, setActiveEncyclopediaSign] = useState<ZodiacSign | null>(null);

  // Time stamp state
  const [currentTimeStr, setCurrentTimeStr] = useState("");

  // Update current time continuously
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeStr(now.toISOString().slice(11, 19));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync Audio Play state globally for persistent footer display
  useEffect(() => {
    let animationId: number;

    const syncAudioState = () => {
      setIsPlaying(globalSynth.getIsPlaying());
      setTrackName(globalSynth.getTrackName());

      // Get real data if playing, else fallback to subtle ripple
      if (globalSynth.getIsPlaying()) {
        const rawData = globalSynth.getAnalyserData();
        const simplified = Array.from(rawData).slice(0, 12).map(v => Math.max(8, v / 6));
        setVisualizerBars(simplified.length ? simplified : Array(12).fill(10));
      } else {
        // Slow organic idle pulse when idle
        const timeFactor = Date.now() / 400;
        setVisualizerBars(Array(12).fill(0).map((_, i) => Math.sin(timeFactor + i) * 6 + 10));
      }

      animationId = requestAnimationFrame(syncAudioState);
    };

    syncAudioState();
    return () => cancelAnimationFrame(animationId);
  }, []);

  // Breath controller cycle
  useEffect(() => {
    const timer = setInterval(() => {
      setBreathSeconds(prev => {
        if (prev <= 1) {
          // Advance phase
          if (breathPhase === "Inhale") {
            setBreathPhase("Hold Inside");
            return 7;
          } else if (breathPhase === "Hold Inside") {
            setBreathPhase("Exhale");
            return 8;
          } else if (breathPhase === "Exhale") {
            setBreathPhase("Hold Outside");
            return 4;
          } else {
            setBreathPhase("Inhale");
            return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [breathPhase]);

  // Handle Cassandra Oracle Chat submission
  const handleChatSubmit = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    const query = userInput.trim();
    if (!query) return;

    setUserInput("");
    setOracleError(null);

    const newUserMsg: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory(prev => [...prev, newUserMsg]);
    setIsOracleLoading(true);

    // Scroll to bottom
    setTimeout(() => chatBottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);

    try {
      const response = await fetch("/api/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          chatHistory: chatHistory.map(msg => ({ role: msg.role, text: msg.text }))
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Astral channel disrupted unexpectedly.");
      }

      const assistantMsg: ChatMessage = {
        id: Math.random().toString(),
        role: "assistant",
        text: data.text || "The stars are quiet at this moment...",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistory(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setOracleError(err.message || "Failed to establish a stellar connection. Please try again.");
    } finally {
      setIsOracleLoading(false);
      setTimeout(() => chatBottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  };

  // Generate customized Horoscope alignment Channeling
  const handleGenerateHoroscopeChanneling = async () => {
    setIsChannelingLoading(true);
    setAstrologyChanneling("");

    try {
      const designPrompt = `I am a ${selectedSign.name} zodiac sign. Element: ${selectedSign.element}, Planet: ${selectedSign.rulingPlanet}. In our sacred oracle alignment, I want to obtain a deep cosmic channeling focus on my "${forecastMode}" path for today. Please channel a personalized poetic reading that explains the spiritual mechanics of my sign regarding this topic and guide my spirit. Keep the tone comforting, wise, and profoundly magical.`;

      const response = await fetch("/api/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: designPrompt })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setAstrologyChanneling(data.text);
    } catch (err) {
      setAstrologyChanneling("✨ The stellar winds are turbulent, but the universe whispers: 'Look inward, brace your spirit, for the outer stars are but reflection of your sovereign spark.'\n\n*Unable to connect to Cassandra API, the basic flow fallback remains active.*");
    } finally {
      setIsChannelingLoading(false);
    }
  };

  // Trigger Solfeggio sound Toggle
  const handleSoundToggle = (freq: number, type: "drone" | "space" | "solfeggio") => {
    setSolfeggioFreq(freq);
    globalSynth.toggle(freq, type);
    setIsPlaying(globalSynth.getIsPlaying());
    setTrackName(globalSynth.getTrackName());
  };

  // Draw Tarot Cards spreading
  const handleDrawTarot = () => {
    setTarotReadingText("");
    // Shuffle the deck in random indices
    const shuffledIdxAndReversed = Array.from({ length: TAROT_DECK.length }, (_, i) => i)
      .sort(() => Math.random() - 0.5);

    let spreadCount = 1;
    let roles = ["Core Focus"];
    if (tarotSpreadMode === "three") {
      spreadCount = 3;
      roles = ["Yesterday (Past Seeds)", "Today (Present Crucible)", "Tomorrow (Future Horizon)"];
    } else if (tarotSpreadMode === "five") {
      spreadCount = 5;
      roles = [
        "Present Mindset",
        "The Immediate Blockage",
        "Hidden Ancestral Counsel",
        "Immediate Action Required",
        "Ultimate Spiritual Resolution"
      ];
    }

    const compiledDraws = [];
    for (let j = 0; j < spreadCount; j++) {
      const cardIdx = shuffledIdxAndReversed[j];
      compiledDraws.push({
        card: TAROT_DECK[cardIdx],
        isReversed: Math.random() < 0.35, // 35% chance of being reversed
        role: roles[j],
        isRevealed: false
      });
    }

    setDrawnCards(compiledDraws);
  };

  const revealCard = (index: number) => {
    setDrawnCards(prev => {
      const updated = [...prev];
      if (updated[index]) {
        updated[index] = { ...updated[index], isRevealed: true };
      }
      return updated;
    });
  };

  const revealAllCards = () => {
    setDrawnCards(prev => prev.map(c => ({ ...c, isRevealed: true })));
  };

  // AI Tarot spread reading analysis
  const handleSynthesizeTarotWithAI = async () => {
    if (drawnCards.some(c => !c.isRevealed)) {
      revealAllCards();
    }

    setIsTarotSynthesizing(true);
    setTarotReadingText("");

    const cardListStr = drawnCards.map(c =>
      `- "${c.card.name}" representating the aspect of "${c.role}". Positional orientation: ${c.isReversed ? "REVERSED (Inward reflection/blocked energy)" : "UPRIGHT (Flowing/external release)"}. Element: ${c.card.element}.`
    ).join("\n");

    const analysisPrompt = `I have pulled a spiritual Tarot layout with ${drawnCards.length} cards using the '${tarotSpreadMode}' spread config. 
These are the drawn cards:
${cardListStr}

Please generate an empathetic, deep, highly mystical, and poetic spiritual analysis. Combine these cards into a single beautiful guiding message, exploring the cosmic friction between the past and present, or inner blockages. Frame this as a sacred oracle reading. Use highly soothing prose.`;

    try {
      const response = await fetch("/api/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: analysisPrompt })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setTarotReadingText(data.text);
    } catch (err: any) {
      setTarotReadingText("🔮 The Oracle of light has met a physical block, but she whispers to your heart:\n\n'Look at the sequence of cards you pulled—they represent a powerful transition. Do not worry about rigid meanings; look at the primary icons. What do they spark in your immediate awareness? Ground your breathing and trust your first intuitive thought.'");
    } finally {
      setIsTarotSynthesizing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050110] text-[#e0d7f2] font-sans relative overflow-x-hidden flex flex-col select-none">
      {/* Dynamic particles background canvas */}
      <CosmicBackground />

      {/* Radiant atmospheric background glows */}
      <div className="absolute top-[-200px] left-[-100px] w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-50px] w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header element consistent with design theme */}
      <header className="flex justify-between items-center px-12 py-6 z-30 border-b border-purple-950/20 bg-black/15 backdrop-blur-md">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab("forecast")}>
          <div className="w-10 h-10 border-2 border-purple-500 rounded-full flex items-center justify-center rotate-45 transition-transform duration-700 hover:rotate-225">
            <div className="w-4 h-4 bg-purple-400 rounded-sm"></div>
          </div>
          <div>
            <span className="text-2xl font-serif tracking-widest uppercase block text-white">MysticVision</span>
            <span className="text-[9px] font-mono tracking-[0.3em] uppercase text-purple-400/80 block -mt-1">Celestial Consciousness</span>
          </div>
        </div>

        {/* Unified Navigation Bar */}
        <nav className="flex space-x-1 sm:space-x-4 md:space-x-8 text-xs font-semibold uppercase tracking-[0.2em] text-purple-200/60 z-30">
          <button
            onClick={() => setActiveTab("forecast")}
            className={`px-3 py-2 rounded-lg transition-all ${
              activeTab === "forecast"
                ? "text-purple-300 underline underline-offset-8 decoration-purple-500 font-bold bg-purple-950/30"
                : "hover:text-purple-300 hover:bg-white/5"
            }`}
          >
            Horoscope
          </button>
          <button
            onClick={() => setActiveTab("tarot")}
            className={`px-3 py-2 rounded-lg transition-all ${
              activeTab === "tarot"
                ? "text-purple-300 underline underline-offset-8 decoration-purple-500 font-bold bg-purple-950/30"
                : "hover:text-purple-300 hover:bg-white/5"
            }`}
          >
            Tarot Reads
          </button>
          <button
            onClick={() => setActiveTab("meditate")}
            className={`px-3 py-2 rounded-lg transition-all ${
              activeTab === "meditate"
                ? "text-purple-300 underline underline-offset-8 decoration-purple-500 font-bold bg-purple-950/30"
                : "hover:text-purple-300 hover:bg-white/5"
            }`}
          >
            Meditate
          </button>
          <button
            onClick={() => setActiveTab("zodiac")}
            className={`px-3 py-2 rounded-lg transition-all ${
              activeTab === "zodiac"
                ? "text-purple-300 underline underline-offset-8 decoration-purple-500 font-bold bg-purple-950/30"
                : "hover:text-purple-300 hover:bg-white/5"
            }`}
          >
            Library
          </button>
          <button
            onClick={() => setActiveTab("oracle")}
            className={`px-3 py-2 rounded-lg transition-all ${
              activeTab === "oracle"
                ? "text-purple-400 underline underline-offset-8 decoration-purple-400 font-bold bg-purple-950/30"
                : "hover:text-purple-400 hover:bg-white/5"
            }`}
          >
            AI Oracle
          </button>
        </nav>
      </header>

      {/* Main Container Area & Tab Switcher */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 md:px-12 py-8 z-10 flex flex-col justify-start">
        <AnimatePresence mode="wait">
          {activeTab === "forecast" && (
            <motion.div
              key="forecast"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Column: Sign profile selection carousel */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-md">
                  <span className="text-purple-400 font-mono text-xs tracking-[0.2em] uppercase mb-1 block">Zodiac Key</span>
                  <h2 className="text-xl font-serif text-white mb-4">Choose Your Birth Sign</h2>

                  {/* Horoscopes Sign select dropdown/grid */}
                  <div className="grid grid-cols-4 gap-2">
                    {ZODIAC_SIGNS.map(sign => (
                      <button
                        key={sign.name}
                        onClick={() => {
                          setSelectedSign(sign);
                          setAstrologyChanneling("");
                        }}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                          selectedSign.name === sign.name
                            ? "bg-purple-500/20 border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.3)] text-white"
                            : "bg-white/5 border-white/10 hover:border-purple-500/40 hover:bg-white/10"
                        }`}
                      >
                        <span className="text-2xl">{sign.symbol}</span>
                        <span className="text-[10px] uppercase tracking-wider font-mono mt-1 mt-0.5 truncate w-full text-center">
                          {sign.name.slice(0, 5)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Celestial Dial visualizer */}
                <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-white/10 p-6 rounded-3xl backdrop-blur-xl relative overflow-hidden flex flex-col items-center text-center shadow-lg">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl"></div>
                  <div className="w-36 h-36 border border-white/10 rounded-full flex items-center justify-center relative my-4">
                    <div className="w-28 h-28 border border-purple-500/30 rounded-full flex items-center justify-center">
                      <div className="w-20 h-20 bg-purple-500/20 rounded-full flex flex-col items-center justify-center animate-pulse">
                        <span className="text-4xl text-white">{selectedSign.symbol}</span>
                      </div>
                    </div>
                    {/* Ring orbit accents */}
                    <div className="absolute inset-0 border border-indigo-400/20 rounded-full rotate-45 scale-110"></div>
                  </div>
                  <h3 className="text-2xl font-serif text-white uppercase tracking-widest">{selectedSign.name}</h3>
                  <p className="text-xs text-purple-300 font-mono tracking-wider mt-1">{selectedSign.dateRange}</p>
                  <p className="text-xs text-purple-200/50 italic mt-3 max-w-xs px-2">"{selectedSign.quote}"</p>
                </div>
              </div>

              {/* Middle/Right Column: Detailed Cosmic Forecast details */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-md relative overflow-hidden">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-6">
                    <div>
                      <p className="text-purple-400 font-mono text-xs tracking-[0.3em] uppercase mb-1">Celestial Alignment</p>
                      <h1 className="text-4xl font-serif text-white">
                        {selectedSign.name}'s daily focus
                      </h1>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-purple-900/40 border border-purple-500/30 text-purple-200 text-xs rounded-full uppercase tracking-wider font-mono">
                        Element: {selectedSign.element}
                      </span>
                      <span className="px-3 py-1 bg-indigo-900/40 border border-indigo-500/30 text-indigo-200 text-xs rounded-full uppercase tracking-wider font-mono">
                        Ruling: {selectedSign.rulingPlanet}
                      </span>
                    </div>
                  </div>

                  {/* Mode selectors for daily focus */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {[
                      { id: "general", label: "Daily Energy", icon: Sparkles, color: "from-purple-500 to-indigo-500" },
                      { id: "love", label: "Love Path", icon: Heart, color: "from-pink-500 to-rose-500" },
                      { id: "career", label: "Career Alignment", icon: Briefcase, color: "from-purple-500 to-amber-500" },
                      { id: "shadow", label: "Shadow Warning", icon: AlertTriangle, color: "from-violet-600 to-purple-950" }
                    ].map(mode => {
                      const Icon = mode.icon;
                      const isSelected = forecastMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          onClick={() => {
                            setForecastMode(mode.id as any);
                            setAstrologyChanneling("");
                          }}
                          className={`flex items-center space-x-2 px-4 py-2 rounded-full text-xs font-semibold tracking-wider transition-all border ${
                            isSelected
                              ? "bg-purple-500/20 border-purple-400 text-white shadow-md shadow-purple-500/10"
                              : "bg-white/5 border-white/10 hover:bg-white/10 text-purple-200/60"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Static Predefined Forecast description with dynamic vibes */}
                  <div className="p-6 bg-white/5 border border-white/5 rounded-2xl mb-6 space-y-4">
                    <h3 className="text-lg font-serif text-white flex items-center space-x-2">
                      <span>✦</span>
                      <span>
                        {forecastMode === "general" && "Current Astral Rhythm"}
                        {forecastMode === "love" && "Venus Synchronicity Matrix"}
                        {forecastMode === "career" && "Saturn Gravity Projection"}
                        {forecastMode === "shadow" && "Shadow Integration Focus"}
                      </span>
                    </h3>
                    <p className="text-sm leading-relaxed text-purple-100/80">
                      {forecastMode === "general" && (
                        `With the planetary ruler ${selectedSign.rulingPlanet} currently drifting in friendly alignment with your solar coordinates, ${selectedSign.name} encounters a wave of clear, creative flow. Your natural ${selectedSign.strengths[0]} is magnified. Avoid falling into standard patterns of ${selectedSign.weaknesses[0]}. This is a magical sandbox for expansion.`
                      )}
                      {forecastMode === "love" && (
                        `Stellar magnetic rays are crossing your relationship house, bringing cosmic attraction. If in search of alignment, seek souls signed with ${selectedSign.compatible.join(", ")}, as your element of ${selectedSign.element} connects deeply with their current atmospheric projection. Do not isolate your heart; express your intuitive truth.`
                      )}
                      {forecastMode === "career" && (
                        `The current transit suggests a time for solid structuring and discipline. Do not run from tasks that require analytical focus. Leverage your ${selectedSign.strengths[1] || selectedSign.strengths[0]} to dismantle obstacles. Avoid standard impulses of ${selectedSign.weaknesses[1] || selectedSign.weaknesses[0]}. Good opportunities are ripening soon.`
                      )}
                      {forecastMode === "shadow" && (
                        `Beware of subtle spiritual drains. Your celestial coordinates are currently crossing a cloud of shadow element, making you prone to ${selectedSign.weaknesses[0]}. Seek meditation to ground your auric fields, and do not make emotional commitments under sudden stellar dust waves.`
                      )}
                    </p>

                    {/* Fun Stats dials */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-4 border-t border-white/5">
                      <div>
                        <span className="block text-[10px] uppercase font-mono tracking-widest text-purple-300">Aura Focus</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="h-1.5 w-16 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-400 rounded-full" style={{ width: "84%" }}></div>
                          </div>
                          <span className="text-xs font-mono font-bold text-white">84%</span>
                        </div>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase font-mono tracking-widest text-purple-300">Chakra Sync</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="h-1.5 w-16 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-pink-400 rounded-full" style={{ width: "72%" }}></div>
                          </div>
                          <span className="text-xs font-mono font-bold text-white">72%</span>
                        </div>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase font-mono tracking-widest text-purple-300">Lunar Affinity</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="h-1.5 w-16 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-400 rounded-full" style={{ width: "95%" }}></div>
                          </div>
                          <span className="text-xs font-mono font-bold text-white">95%</span>
                        </div>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase font-mono tracking-widest text-purple-300">Cellular Fire</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="h-1.5 w-16 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-400 rounded-full" style={{ width: "65%" }}></div>
                          </div>
                          <span className="text-xs font-mono font-bold text-white">65%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* AI Divine Astrological Channeling box */}
                  <div className="relative border border-purple-800/20 bg-purple-950/20 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_10%_0%,rgba(168,85,247,0.08),transparent_60%)] pointer-events-none"></div>
                    <div className="space-y-1 relative z-10 flex-1">
                      <h4 className="text-md font-serif text-white flex items-center space-x-2">
                        <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
                        <span>Seek Personalized Oracle Channeling?</span>
                      </h4>
                      <p className="text-xs text-purple-200/50">
                        Ask Cassandra to connect with your solar elements in real-time, delivering a poetic spiritual advisory session.
                      </p>
                    </div>
                    <button
                      onClick={handleGenerateHoroscopeChanneling}
                      disabled={isChannelingLoading}
                      className="relative z-10 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-505 disabled:from-purple-900 disabled:to-indigo-900 text-white font-semibold text-xs rounded-full uppercase tracking-wider shadow-lg shadow-purple-950/40 transition-all flex items-center space-x-2 cursor-pointer"
                    >
                      {isChannelingLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Channeling Spirit...</span>
                        </>
                      ) : (
                        <>
                          <Moon className="w-3.5 h-3.5" />
                          <span>Generate Channeling</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Astrlogical Channeling Output panel */}
                  {isChannelingLoading && (
                    <div className="mt-6 p-6 border border-white/5 bg-black/40 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
                      <div className="relative flex items-center justify-center">
                        <div className="w-12 h-12 border border-purple-500/30 rounded-full animate-ping absolute"></div>
                        <div className="w-8 h-8 rounded-full border border-purple-400 flex items-center justify-center text-purple-400 rotate-180 animate-spin">
                          ✦
                        </div>
                      </div>
                      <p className="text-purple-300 font-serif italic text-xs">"The solar alignments are aligning. Please hold your peaceful aura..."</p>
                    </div>
                  )}

                  {!isChannelingLoading && astrologyChanneling && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 p-6 border border-purple-500/20 bg-[#09031c] rounded-2xl relative"
                    >
                      <button
                        onClick={() => setAstrologyChanneling("")}
                        className="absolute top-4 right-4 text-[10px] font-mono tracking-wider text-purple-400 hover:text-white uppercase"
                      >
                        Dismiss
                      </button>
                      <div className="flex items-center space-x-2 mb-3">
                        <span className="text-purple-400">🔮</span>
                        <span className="text-xs uppercase font-mono tracking-widest text-purple-300 font-bold">Stellar Oracle Response</span>
                      </div>
                      <p className="text-sm italic leading-relaxed text-purple-100/90 whitespace-pre-wrap">
                        {astrologyChanneling}
                      </p>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "tarot" && (
            <motion.div
              key="tarot"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="space-y-8"
            >
              {/* Tarot Setup Dashboard */}
              <div className="bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-md">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b border-white/10 pb-6">
                  <div>
                    <span className="text-purple-400 font-mono text-xs tracking-[0.3em] uppercase mb-1 block">Aura Draw Matrix</span>
                    <h2 className="text-3xl font-serif text-white">Interactive Sacred Tarot Spread</h2>
                    <p className="text-xs text-purple-200/50 mt-1">
                      Choose a customized spread and project your intent into the cards before initiating the draw.
                    </p>
                  </div>

                  {/* Spread mode selector buttons */}
                  <div className="flex bg-black/30 p-1 rounded-xl border border-white/5">
                    {[
                      { id: "single", label: "Single Card Draw", desc: "Immediate path clarity" },
                      { id: "three", label: "Tri-Unity Spread", desc: "Past / Present / Future" },
                      { id: "five", label: "Celestial Cross (5 Cards)", desc: "Deep Spiritual Blueprint" }
                    ].map(mode => (
                      <button
                        key={mode.id}
                        onClick={() => {
                          setTarotSpreadMode(mode.id as any);
                          setDrawnCards([]);
                          setTarotReadingText("");
                        }}
                        className={`px-4 py-2 text-xs font-semibold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                          tarotSpreadMode === mode.id
                            ? "bg-purple-500/20 text-white border-b border-purple-500"
                            : "text-purple-200/40 hover:text-purple-200/70"
                        }`}
                      >
                        {mode.id === "single" ? "Single" : mode.id === "three" ? "3-Cards" : "5-Cards"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Draw initiator button if empty */}
                {drawnCards.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-12 text-center space-y-6">
                    <div className="w-24 h-36 border border-purple-500/20 rounded-xl bg-gradient-to-br from-indigo-950/20 to-purple-950/20 flex items-center justify-center hover:scale-105 duration-300 relative group cursor-pointer" onClick={handleDrawTarot}>
                      <div className="absolute inset-2 border border-purple-500/10 rounded"></div>
                      <span className="text-4xl text-purple-400/30 group-hover:text-purple-400/80 transition-colors animate-pulse">🔮</span>
                    </div>
                    <div>
                      <h4 className="text-lg font-serif text-white">Cast Your Intent into the Deck</h4>
                      <p className="text-xs text-purple-200/50 max-w-sm mx-auto mt-1 leading-relaxed">
                        Hold a single deep question clearly in your mind, then click the button below to initiate the drawing mechanics.
                      </p>
                    </div>
                    <button
                      onClick={handleDrawTarot}
                      className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-full uppercase tracking-widest shadow-lg shadow-purple-950/40 cursor-pointer"
                    >
                      Draw Sacred Cards
                    </button>
                  </div>
                ) : (
                  <div>
                    {/* Display drawn deck cards list */}
                    <div className="flex justify-center flex-wrap gap-6 my-6 min-h-[260px]">
                      {drawnCards.map((cell, idx) => (
                        <div key={idx} className="flex flex-col items-center space-y-4">
                          <span className="text-[10px] uppercase font-mono tracking-widest text-purple-400 bg-purple-950/40 border border-purple-800/20 px-3 py-1 rounded-full text-center max-w-[160px] truncate">
                            {cell.role}
                          </span>

                          <div
                            onClick={() => revealCard(idx)}
                            className="w-40 h-60 bg-[#0c0521] border border-white/10 rounded-2xl relative overflow-hidden shadow-2xl transition-transform duration-500 hover:scale-105 cursor-pointer"
                          >
                            <AnimatePresence mode="wait">
                              {!cell.isRevealed ? (
                                <motion.div
                                  key="facedown"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="absolute inset-0 bg-gradient-to-br from-purple-900/40 to-indigo-900/40 flex flex-col items-center justify-center p-4 relative group"
                                >
                                  {/* Beautiful celestial patterns for the back of cards */}
                                  <div className="absolute inset-2 border border-white/5 rounded-xl flex items-center justify-center">
                                    <div className="absolute w-24 h-24 border border-purple-500/10 rounded-full scale-110"></div>
                                    <div className="absolute w-20 h-20 border border-purple-500/20 rounded-full rotate-45"></div>
                                    <div className="w-16 h-16 bg-purple-500/10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                      <span className="text-2xl text-purple-300/40 group-hover:text-purple-300">☾</span>
                                    </div>
                                  </div>
                                  <span className="text-[9px] uppercase font-mono tracking-[0.2em] text-purple-400 absolute bottom-6">
                                    Click to Flip
                                  </span>
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="faceup"
                                  initial={{ rotateY: 180, opacity: 0 }}
                                  animate={{ rotateY: 0, opacity: 1 }}
                                  className="absolute inset-0 bg-gradient-to-b from-[#140b30] to-[#0a041f] p-4 flex flex-col items-center justify-between text-center"
                                >
                                  <div className="absolute top-2 left-2 text-[10px] font-mono opacity-25">IP</div>
                                  <div className="absolute top-2 right-2 text-[10px] font-mono text-purple-300 uppercase">{cell.card.element}</div>

                                  <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center mt-6">
                                    <span className={`text-4xl ${cell.isReversed ? "rotate-180 inline-block" : ""}`}>{cell.card.symbol}</span>
                                  </div>

                                  <div className="flex-1 flex flex-col justify-center my-2 select-text">
                                    <h5 className="font-serif text-md text-white">{cell.card.name}</h5>
                                    <span className="text-[10px] font-mono text-violet-400/80 uppercase tracking-widest mt-0.5">
                                      {cell.isReversed ? "Reversed ↻" : "Upright ⇈"}
                                    </span>
                                    <p className="text-[10px] text-purple-200/50 leading-tight mt-2 line-clamp-3">
                                      {cell.isReversed ? cell.card.reversedMeaning : cell.card.uprightMeaning}
                                    </p>
                                  </div>

                                  <span className="text-[8px] font-mono uppercase tracking-widest text-purple-200/30">
                                    Card {idx + 1}
                                  </span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Dynamic spread details if cards are revealed */}
                    <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-black/30 p-4 rounded-xl border border-white/5">
                      <div className="text-center md:text-left">
                        <span className="text-xs text-purple-200/50 uppercase font-mono tracking-wider block">Currently Loaded</span>
                        <h4 className="text-md font-serif text-white">
                          Drawing complete. Click elements to flip and inspect full cosmic alignments.
                        </h4>
                      </div>

                      <div className="flex items-center space-x-3">
                        <button
                          onClick={handleDrawTarot}
                          className="px-4 py-2 hover:bg-white/5 border border-white/10 rounded-xl text-xs font-semibold uppercase tracking-wider text-purple-400 flex items-center space-x-2 transition-all cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Redraw Cards</span>
                        </button>
                        <button
                          onClick={handleSynthesizeTarotWithAI}
                          className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-500 hover:to-indigo-500 text-xs font-semibold uppercase tracking-widest rounded-xl flex items-center space-x-2 transition-all cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Synthesize Reading</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic Tarot Reading Synthesis panel */}
              {isTarotSynthesizing && (
                <div className="bg-[#09031c] border border-purple-500/20 p-8 rounded-3xl flex flex-col items-center text-center justify-center space-y-4">
                  <div className="w-10 h-10 border border-purple-400 rounded-full animate-spin flex items-center justify-center">
                    ✦
                  </div>
                  <h4 className="text-lg font-serif text-white">Synthesizing Spread Quantum Vibration...</h4>
                  <p className="text-xs text-purple-200/50 max-w-sm">
                    Cassandra is connecting with your pulled tarot cards, merging ancient meanings into a unified spiritual advice thread.
                  </p>
                </div>
              )}

              {!isTarotSynthesizing && tarotReadingText && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-b from-[#0e062b] to-[#060216] border border-purple-400/20 p-8 rounded-3xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>
                  <div className="flex items-center space-x-3 border-b border-white/5 pb-4 mb-4">
                    <span className="text-2xl">🔮</span>
                    <div>
                      <h4 className="text-lg font-serif text-white uppercase tracking-widest">Cassandra's Unified Tarot Synthesis</h4>
                      <p className="text-[10px] font-mono tracking-wider text-purple-400">STAR CHART DECREE</p>
                    </div>
                  </div>
                  <div className="prose prose-invert text-purple-100/95 text-sm leading-relaxed whitespace-pre-wrap italic">
                    {tarotReadingText}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === "meditate" && (
            <motion.div
              key="meditate"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Column: Healing Frequency selectors */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-md">
                  <span className="text-purple-400 font-mono text-xs tracking-[0.2em] uppercase mb-1 block">Aura Tuning</span>
                  <h2 className="text-xl font-serif text-white mb-2">Sacred Solfeggio Drones</h2>
                  <p className="text-xs text-purple-200/50 mb-6 leading-relaxed">
                    Solfeggio frequencies are ancient mathematical spiritual vibrations. Connect your focus and click any frequency to synthesize a live healing resonance.
                  </p>

                  <div className="space-y-3">
                    {[
                      { freq: 396, label: "UT - Root Vitality", effect: "Liberating Guilt & Deep Fears", type: "solfeggio" },
                      { freq: 432, label: "Cosmic Key - Crown Resonance", effect: "Inner Harmony & Quantum Alignment", type: "space" },
                      { freq: 528, label: "MI - Heart frequency", effect: "DNA Restoration, Transformation & Miracles", type: "solfeggio" },
                      { freq: 639, label: "FA - Relationship Sync", effect: "Connecting Souls & Healing Friction", type: "solfeggio" },
                      { freq: 852, label: "LA - Third Eye Focus", effect: "Awakening High Intuition & Inner Vision", type: "solfeggio" }
                    ].map(item => {
                      const isCurrent = solfeggioFreq === item.freq && isPlaying;
                      return (
                        <button
                          key={item.freq}
                          onClick={() => handleSoundToggle(item.freq, item.type as any)}
                          className={`w-full flex items-center justify-between p-4 rounded-2xl border text-left transition-all ${
                            isCurrent
                              ? "bg-purple-500/10 border-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.2)]"
                              : "bg-white/5 border-white/10 hover:border-purple-500/30 hover:bg-white/10"
                          }`}
                        >
                          <div className="space-y-0.5">
                            <span className="block text-xs font-mono font-semibold tracking-wider text-purple-300">
                              {item.freq}Hz {item.label}
                            </span>
                            <span className="block text-[11px] text-purple-200/50">
                              {item.effect}
                            </span>
                          </div>

                          <div className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-xs transition-colors">
                            {isCurrent ? (
                              <Pause className="w-4 h-4 text-purple-400 animate-pulse" />
                            ) : (
                              <Play className="w-4 h-4 text-purple-300 ml-0.5" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Audio Canvas Visualizer & Pranayama Breathing spacer */}
              <div className="lg:col-span-7 space-y-6">
                {/* Pranayama Lung Breath Pacer */}
                <div className="bg-gradient-to-br from-[#10062a] to-[#04010f] border border-white/10 p-8 rounded-3xl backdrop-blur-xl flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>

                  <span className="text-purple-400 font-mono text-xs tracking-[0.3em] uppercase mb-1">Pranayama breathing</span>
                  <h2 className="text-xl font-serif text-white mb-2">Sacred Breathing Pacer</h2>
                  <p className="text-xs text-purple-200/40 max-w-md mb-8">
                    Sync your breath with the expanding cosmic halo. This 4-7-8 breathing circle calms your autonomous nervous system to guide meditation.
                  </p>

                  {/* Animated Breath Circle elements */}
                  <div className="w-64 h-64 flex items-center justify-center relative my-4">
                    {/* Breath Orbit Halos */}
                    <div
                      className={`absolute rounded-full border border-purple-500/20 transition-all duration-1000 ${
                        breathPhase === "Inhale"
                          ? "scale-125 opacity-70 border-purple-400"
                          : breathPhase === "Hold Inside"
                          ? "scale-125 opacity-100 border-indigo-400 animate-pulse"
                          : breathPhase === "Exhale"
                          ? "scale-75 opacity-40 border-pink-500"
                          : "scale-75 opacity-20 border-purple-800"
                      }`}
                      style={{
                        width: "100%",
                        height: "100%"
                      }}
                    ></div>
                    <div
                      className={`absolute rounded-full border border-white/5 transition-all duration-1000 ${
                        breathPhase === "Inhale" ? "scale-110" : breathPhase === "Exhale" ? "scale-90" : "scale-100"
                      }`}
                      style={{ width: "80%", height: "80%" }}
                    ></div>

                    {/* Central breath node */}
                    <div
                      className={`w-32 h-32 rounded-full flex flex-col items-center justify-center text-center relative z-10 transition-all duration-[3000ms] ${
                        breathPhase === "Inhale"
                          ? "bg-purple-500/20 scale-110"
                          : breathPhase === "Hold Inside"
                          ? "bg-indigo-500/20 scale-110 shadow-[0_0_24px_rgba(129,140,248,0.3)]"
                          : breathPhase === "Exhale"
                          ? "bg-pink-500/20 scale-90"
                          : "bg-purple-950/45 scale-90"
                      }`}
                    >
                      <span className="text-white text-md font-serif block tracking-wider uppercase mb-1">
                        {breathPhase}
                      </span>
                      <span className="text-2xl font-mono text-purple-200 block">
                        {breathSeconds}s
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-purple-200/50 italic mt-6 max-w-sm">
                    {breathPhase === "Inhale" && "Draw in the pure stardust life forces slowly... (4s)"}
                    {breathPhase === "Hold Inside" && "Hold the light, letting it disperse into your aura... (7s)"}
                    {breathPhase === "Exhale" && "Release all tension, blockages, and cosmic weight completely... (8s)"}
                    {breathPhase === "Hold Outside" && "Rest in beautiful silent state of empty potential... (4s)"}
                  </p>
                </div>

                {/* Sound visualization widget */}
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-md">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest uppercase text-purple-400">Quantum Oscilloscope</span>
                      <h4 className="text-md font-serif text-white">Live Amplitude Visualizer</h4>
                    </div>
                    {isPlaying && (
                      <span className="text-[10px] font-mono tracking-wider text-green-400 uppercase bg-green-500/10 border border-green-500/30 px-2 py-0.5 rounded">
                        • ACTIVE WAVE
                      </span>
                    )}
                  </div>

                  {/* Frequency bars panel */}
                  <div className="h-16 flex items-end justify-between px-4 pb-2 bg-black/40 rounded-2xl border border-white/5 overflow-hidden">
                    {visualizerBars.map((height, i) => (
                      <div
                        key={i}
                        className="w-1.5 md:w-2 bg-gradient-to-t from-indigo-600 via-purple-500 to-pink-400 rounded-t transition-all duration-75"
                        style={{ height: `${Math.max(4, height * 1.5)}%` }}
                      ></div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "zodiac" && (
            <motion.div
              key="zodiac"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              {/* Search filter banner element */}
              <div className="bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-purple-400 font-mono text-xs tracking-[0.2em] uppercase mb-1 block">Spiritual Archive</span>
                  <h2 className="text-2xl font-serif text-white">Astrological Encyclopedia</h2>
                  <p className="text-xs text-purple-200/50 mt-1">
                    Explore the modalities, kompatibilities, traits, and governing planets of the twelve star channels.
                  </p>
                </div>
                <div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search specific traits, elements, or sign names..."
                    className="px-4 py-2 bg-black/40 border border-white/10 rounded-xl text-purple-200 placeholder-purple-400/35 text-xs focus:outline-none focus:border-purple-500 w-full md:w-64 tracking-wide"
                  />
                </div>
              </div>

              {/* Grid of signs */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ZODIAC_SIGNS.filter(sign => {
                  const match = sign.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                sign.element.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                sign.rulingPlanet.toLowerCase().includes(searchQuery.toLowerCase());
                  return match;
                }).map(sign => (
                  <div
                    key={sign.name}
                    className="bg-white/5 border border-white/10 p-6 rounded-3xl hover:border-purple-500/20 transition-all backdrop-blur-sm group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-purple-950/40 border border-purple-800/30 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                            {sign.symbol}
                          </div>
                          <div>
                            <h4 className="text-lg font-serif text-white group-hover:text-purple-300 transition-colors">{sign.name}</h4>
                            <span className="text-[10px] font-mono text-purple-300/60 uppercase tracking-widest">{sign.dateRange}</span>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-white/5 border border-white/5 text-[9px] font-mono uppercase tracking-wider text-purple-200/50 rounded-full">
                          {sign.element}
                        </span>
                      </div>

                      <p className="text-xs text-purple-200/60 leading-relaxed mb-6 line-clamp-3">
                        {sign.description}
                      </p>

                      <div className="grid grid-cols-2 gap-2 mb-6">
                        <div className="p-2.5 bg-black/20 rounded-xl border border-white/5">
                          <span className="block text-[9px] uppercase font-mono tracking-wider text-purple-400">Planet</span>
                          <span className="block text-xs text-white uppercase font-serif mt-0.5">{sign.rulingPlanet}</span>
                        </div>
                        <div className="p-2.5 bg-black/20 rounded-xl border border-white/5">
                          <span className="block text-[9px] uppercase font-mono tracking-wider text-purple-400">Modality</span>
                          <span className="block text-xs text-white uppercase font-serif mt-0.5">{sign.modality}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono text-purple-200/40 border-t border-white/5 pt-4">
                      <span>Compatible: {sign.compatible[0]}</span>
                      <button
                        onClick={() => {
                          setSelectedSign(sign);
                          setActiveTab("forecast");
                        }}
                        className="text-purple-400 uppercase tracking-widest hover:text-white transition-colors"
                      >
                        Inspect forecast →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "oracle" && (
            <motion.div
              key="oracle"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-3xl backdrop-blur-md flex flex-col md:h-[600px] max-w-4xl mx-auto overflow-hidden relative"
            >
              {/* Header profile of Assistant */}
              <div className="flex justify-between items-center pb-6 border-b border-white/10 mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 border border-purple-500 rounded-full bg-gradient-to-br from-[#12073d] to-[#04010f] flex items-center justify-center relative">
                    <span className="text-xl">🔮</span>
                    {/* Pulsing online indicator */}
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-[#050110] shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                  </div>
                  <div>
                    <h3 className="text-md font-serif text-white tracking-widest uppercase">Cassandra the AI Oracle</h3>
                    <p className="text-[10px] font-mono text-purple-300 uppercase tracking-[0.2em]">Spiritual Advisor is always Online</p>
                  </div>
                </div>

                <button
                  onClick={() => setChatHistory([chatHistory[0]])}
                  className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] uppercase font-mono text-purple-300 rounded-lg tracking-wider"
                  title="Purge mental logs of this session"
                >
                  Clear logs
                </button>
              </div>

              {/* Chat conversations terminal */}
              <div className="flex-1 overflow-y-auto px-2 space-y-4 mb-4 select-text max-h-[400px] scrollbar-thin scrollbar-thumb-purple-950">
                {chatHistory.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-start gap-2 max-w-[85%] ${
                      msg.role === "user" ? "ml-auto" : "mr-auto"
                    }`}
                  >
                    {msg.role !== "user" && (
                      <div className="w-8 h-8 rounded-full border border-purple-500/20 bg-[#0e0626] flex items-center justify-center text-xs shrink-0 mt-0.5">
                        🌙
                      </div>
                    )}
                    <div
                      className={`p-4 rounded-2xl relative ${
                        msg.role === "user"
                          ? "bg-purple-900/30 border border-purple-500/30 text-purple-100 rounded-tr-none"
                          : "bg-white/5 border border-white/5 text-purple-100 rounded-tl-none whitespace-pre-wrap"
                      } text-xs leading-relaxed`}
                    >
                      <p>{msg.text}</p>
                      <span className="block text-[8px] font-mono text-purple-200/30 text-right mt-2">
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                ))}

                {isOracleLoading && (
                  <div className="flex justify-start items-center space-x-2 text-xs text-purple-400">
                    <div className="w-6 h-6 rounded-full border border-purple-500/10 bg-black/40 flex items-center justify-center animate-spin">
                      ⏳
                    </div>
                    <span className="font-serif italic animate-pulse">Cassandra is channeling...</span>
                  </div>
                )}

                {oracleError && (
                  <div className="p-3 bg-red-950/30 border border-red-500/30 text-red-200 text-xs rounded-xl text-center font-mono">
                    ⚠️ {oracleError}
                  </div>
                )}

                <div ref={chatBottomRef}></div>
              </div>

              {/* Form Input submit panel */}
              <form onSubmit={handleChatSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={userInput}
                  onChange={e => setUserInput(e.target.value)}
                  placeholder="Describe a recurring dream, ask your daily alignment theme, or share your birth month concerns..."
                  className="flex-1 px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-purple-200 placeholder-purple-400/35 text-xs focus:outline-none focus:border-purple-500/60"
                  disabled={isOracleLoading}
                />
                <button
                  type="submit"
                  className="px-5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl shadow-lg transition-all flex items-center justify-center cursor-pointer"
                  disabled={isOracleLoading || !userInput.trim()}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Persistent Audio soundtrack widget and system details footer */}
      <footer className="px-12 py-6 flex flex-col md:flex-row justify-between items-center bg-black/25 border-t border-purple-950/20 backdrop-blur-md z-30 text-xs space-y-4 md:space-y-0 text-center md:text-left">
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-8 items-center justify-center">
          {/* AI assistant online state indicator */}
          <div className="flex space-x-6 items-center">
            <div className="flex items-center space-x-2">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></div>
              <span className="text-[10px] text-purple-200/60 uppercase tracking-widest font-mono">AI Oracle Synced</span>
            </div>
            <div className="w-px h-3 bg-white/10"></div>
            <span className="text-[10px] text-purple-200/60 uppercase tracking-widest font-mono">Moon in Sagittarius</span>
          </div>

          {/* Quick Sound Controller Widget */}
          <div className="flex space-x-4">
            <div
              className={`h-10 bg-white/5 border rounded-full flex items-center px-4 justify-between space-x-3 min-w-[190px] transition-all ${
                isPlaying ? "border-purple-500/50 bg-purple-950/10 shadow-[0_0_8px_rgba(168,85,247,0.1)]" : "border-white/10"
              }`}
            >
              <span className="text-[10px] text-purple-200/60 truncate max-w-[100px] font-mono uppercase">
                {isPlaying ? trackName : "Music: Silent"}
              </span>

              <div className="flex items-center space-x-2 shrink-0">
                {/* Visualizer bars */}
                <div className="flex space-x-0.5 items-end h-3">
                  <div
                    className={`w-0.5 bg-purple-400 rounded-t ${isPlaying ? "animate-[bounce_0.6s_infinite_alternate]" : ""}`}
                    style={{ height: isPlaying ? "8px" : "3px", animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className={`w-0.5 bg-indigo-400 rounded-t ${isPlaying ? "animate-[bounce_0.4s_infinite_alternate]" : ""}`}
                    style={{ height: isPlaying ? "11px" : "4px", animationDelay: "0.3s" }}
                  ></div>
                  <div
                    className={`w-0.5 bg-pink-400 rounded-t ${isPlaying ? "animate-[bounce_0.7s_infinite_alternate]" : ""}`}
                    style={{ height: isPlaying ? "6px" : "2px", animationDelay: "0.2s" }}
                  ></div>
                </div>

                <button
                  onClick={() => handleSoundToggle(solfeggioFreq, "space")}
                  className="w-5 h-5 rounded-full bg-white/5 hover:bg-white/10 text-purple-300 flex items-center justify-center font-bold text-[9px] cursor-pointer"
                  title="Toggle sacred drone soundtrack player"
                >
                  {isPlaying ? "❚❚" : "▶"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Spiritual Decree Quote */}
        <div className="text-center md:text-right">
          <p className="text-[10px] text-purple-200/40 italic mb-1 font-mono">"As above, so below. Align your focus."</p>
          <p className="text-[10px] text-purple-300/35 font-mono">
            COSMIC TIME: UTC {currentTimeStr || "13:26:50"}
          </p>
        </div>
      </footer>
    </div>
  );
}
