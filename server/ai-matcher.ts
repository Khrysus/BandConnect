import OpenAI from "openai";
import type { User } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface MatchResult {
  score: number;
  reason: string;
}

export async function generateMatches(currentUser: User, potentialMatches: User[]): Promise<Array<{ userId: string; score: number; reason: string }>> {
  if (potentialMatches.length === 0) {
    return [];
  }

  const prompt = `You are a music matching expert. Analyze the following musician's profile and determine compatibility scores with potential matches.

Current User:
- Instruments: ${currentUser.instruments.join(", ")}
- Genres: ${currentUser.genres.join(", ")}
- Looking for: ${currentUser.lookingFor.join(", ")}
- Bio: ${currentUser.bio || "Not provided"}

Potential Matches:
${potentialMatches.map((user, idx) => `
${idx + 1}. User ID: ${user.id}
   - Instruments: ${user.instruments.join(", ")}
   - Genres: ${user.genres.join(", ")}
   - Looking for: ${user.lookingFor.join(", ")}
   - Bio: ${user.bio || "Not provided"}
`).join("")}

For each potential match, provide:
1. A compatibility score (0-100)
2. A brief reason explaining why they match (focus on shared genres, complementary instruments, or aligned goals)

Return your response as a JSON array with this structure:
[
  {
    "userId": "user-id",
    "score": 85,
    "reason": "Both play rock music and you're looking for band members while they play complementary instruments (guitar and drums)."
  }
]

Only include matches with a score of 50 or higher.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a music collaboration expert. Analyze musician profiles and provide compatibility scores with detailed reasoning. Always respond with valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      return [];
    }

    const parsed = JSON.parse(content);
    
    // Handle both array and object with matches array
    const matches = Array.isArray(parsed) ? parsed : (parsed.matches || []);
    
    return matches
      .filter((m: any) => m.score >= 50)
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 10); // Top 10 matches
  } catch (error) {
    console.error("AI matching error:", error);
    // Fallback to simple matching based on shared genres/instruments
    return potentialMatches
      .map((user) => {
        const sharedGenres = user.genres.filter((g) => currentUser.genres.includes(g));
        const sharedInstruments = user.instruments.filter((i) => currentUser.instruments.includes(i));
        const score = (sharedGenres.length * 20) + (sharedInstruments.length * 15);
        
        if (score >= 50) {
          return {
            userId: user.id,
            score: Math.min(score, 100),
            reason: `You share ${sharedGenres.length} genres and ${sharedInstruments.length} instruments in common.`,
          };
        }
        return null;
      })
      .filter((m): m is { userId: string; score: number; reason: string } => m !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }
}
