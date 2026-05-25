import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

// Custom type declaration or importing from express
const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize AI Oracle Client Lazily to prevent startup crash if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Poetic fallbacks in case API Key is missing or invalid
const CASSANDRA_ORACLE_FALLBACKS = [
  "I see the nebulas shifting in your chart. A wave of cosmic clarity is approaching you. Seek stillness in the noise.",
  "The stars trace a path of sudden illumination. An answer you have sought from without is already resting quietly within.",
  "The elements of Air and Water align to bring you adaptive wisdom. Do not force the river; flow alongside it.",
  "A glowing silver aura surrounds your current query. A cycle of reflection is drawing to a close, giving birth to action.",
  "Patience is your celestial anchor. The crescent moon whispers that what is hidden now shall be gracefully revealed in time.",
  "Your current astral frequency is vibrating with the card of strength. Remember to breathe, for your spirit carries ancient fire."
];

// API Routes
app.post("/api/oracle", async (req, res) => {
  const { message, chatHistory } = req.body;

  if (!message) {
    res.status(400).json({ error: "Empty thoughts cannot be cast into the cosmos." });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    // Graceful fallback when API key is missing
    const randomIndex = Math.floor(Math.random() * CASSANDRA_ORACLE_FALLBACKS.length);
    const fallbackAnswer = CASSANDRA_ORACLE_FALLBACKS[randomIndex];
    res.json({
      text: `✨ [Celestial Signal Modulating] ✨\n\n${fallbackAnswer}\n\n*Note: To receive personalized, deep real-time Gemini reflections, please add a valid GEMINI_API_KEY in Settings > Secrets.*`,
      isFallback: true
    });
    return;
  }

  try {
    const formattedHistory = (chatHistory || []).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content || msg.text }]
    }));

    // Add current user prompt
    const contents = [
      ...formattedHistory,
      { role: "user", parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: "You are Cassandra, a highly empathetic, mystical celestial oracle and spiritual advisor on the MysticVision platform. You speak in poetic, reassuring, and gentle spiritual prose. Use metaphors of stars, constellations, elements, lunar phases, and cosmic flows. Guide the user regarding their life concerns, dreams, tarot details, or horoscopes. Keep responses under 150 words to maintain a magical, punchy, and captivating experience. Do not mention technical terms like APIs, models, or engines. Add elegant mystical symbols (✨, 🌙, 🔮, 🌟, 🌌, 🪐) or celestial formatting to enrich your answers.",
        temperature: 0.9,
      }
    });

    res.json({ text: response.text || "The celestial channel remains silent..." });
  } catch (error: any) {
    console.error("Gemini Oracle Error:", error);
    res.status(500).json({
      error: "The astral winds are currently too turbulent. Please try casting your thoughts again soon.",
      details: error.message
    });
  }
});

// Setup Vite Dev server middleware or static directory for production
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MysticVision Server] Channel open at http://localhost:${PORT}`);
  });
}

start();
