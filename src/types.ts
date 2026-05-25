export interface ZodiacSign {
  name: string;
  dateRange: string;
  symbol: string;
  element: "Fire" | "Earth" | "Air" | "Water";
  rulingPlanet: string;
  modality: "Cardinal" | "Fixed" | "Mutable";
  strengths: string[];
  weaknesses: string[];
  compatible: string[];
  description: string;
  quote: string;
}

export interface TarotCard {
  id: string;
  name: string;
  type: "major" | "minor";
  uprightMeaning: string;
  reversedMeaning: string;
  description: string;
  symbol: string; // Emoji representing the card's essence
  element: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}
