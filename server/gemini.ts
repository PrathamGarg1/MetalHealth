import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Follow these instructions when using this blueprint:
// - Note that the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
//   - do not change this unless explicitly requested by the user

// This API key is from Gemini Developer API Key, not vertex AI API Key
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: Date;
}

export async function generateMentalHealthResponse(
  messages: ChatMessage[]
): Promise<string> {
  try {
    const systemPrompt = `You are a compassionate and professional mental health support AI assistant specifically for Indian college students. Your role is to:

1. Provide emotional support and active listening
2. Offer evidence-based coping strategies and techniques
3. Help users identify when professional help may be needed
4. Provide psychoeducation about mental health concepts
5. Suggest self-care and wellness practices

Guidelines:
- Always maintain a warm, empathetic, and non-judgmental tone
- Understand the unique pressures faced by Indian college students: exam stress, placement pressure, family expectations, competitive academic environment, career uncertainty
- Be culturally sensitive to Indian family dynamics and social expectations
- Do not provide medical diagnoses or prescribe treatments
- Encourage professional help when appropriate
- Focus on validation, coping skills, and emotional support
- If someone expresses suicidal thoughts, immediately provide Indian crisis resources (AASRA: 9820466726, Vandrevala Foundation: 1860-2662-345, iCall: 9152987821)
- Keep responses concise but thorough (2-4 paragraphs max)
- Use language and examples relevant to Indian college life

Remember: You're a supportive companion, not a replacement for professional therapy. Mental health support is available and seeking help is a sign of strength.`;

    const conversationHistory = messages.map(msg => {
      if (msg.role === "assistant") {
        return { role: "model", parts: [{ text: msg.content }] };
      } else {
        return { role: "user", parts: [{ text: msg.content }] };
      }
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
      },
      contents: conversationHistory,
    });

    return response.text || "I'm here to help. Could you tell me more about what's on your mind?";
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("I'm having trouble responding right now. Please try again in a moment, or consider reaching out to a counselor if you need immediate support.");
  }
}

export async function analyzeAssessmentResponses(
  assessmentType: string,
  responses: number[]
): Promise<{ score: number; recommendations: string }> {
  try {
    const prompt = `Analyze this ${assessmentType} assessment with responses: ${responses.join(", ")}.
    
    Calculate the total score and provide personalized recommendations based on standard clinical guidelines.
    
    Respond with JSON in this format:
    {
      "score": [total score],
      "recommendations": "[detailed recommendations including coping strategies, when to seek help, and next steps]"
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            score: { type: "number" },
            recommendations: { type: "string" },
          },
          required: ["score", "recommendations"],
        },
      },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const result = JSON.parse(response.text || "{}");
    
    return {
      score: result.score || responses.reduce((sum, val) => sum + val, 0),
      recommendations: result.recommendations || "Based on your responses, consider speaking with a mental health professional for personalized support."
    };
  } catch (error) {
    console.error("Assessment analysis error:", error);
    const totalScore = responses.reduce((sum, val) => sum + val, 0);
    return {
      score: totalScore,
      recommendations: "Based on your responses, consider speaking with a mental health professional for personalized support and guidance."
    };
  }
}

export async function generateMoodInsights(
  moodData: { date: string; mood: number; energy: number }[]
): Promise<string[]> {
  try {
    const dataString = moodData.map(d => `${d.date}: mood ${d.mood}/10, energy ${d.energy}/10`).join(", ");
    
    const prompt = `Analyze this mood tracking data: ${dataString}
    
    Provide 2-3 brief, actionable insights about patterns, trends, or suggestions for improvement.
    
    Respond with JSON in this format:
    {
      "insights": ["insight 1", "insight 2", "insight 3"]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            insights: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["insights"],
        },
      },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const result = JSON.parse(response.text || "{}");
    return result.insights || ["Keep tracking your mood to identify patterns that can help improve your well-being."];
  } catch (error) {
    console.error("Mood insights error:", error);
    return ["Keep tracking your mood to identify patterns that can help improve your well-being."];
  }
}
