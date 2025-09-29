import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "default_key" 
});

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: Date;
}

export async function generateMentalHealthResponse(
  messages: ChatMessage[]
): Promise<string> {
  try {
    const systemPrompt = `You are a compassionate and professional mental health support AI assistant for college students. Your role is to:

1. Provide emotional support and active listening
2. Offer evidence-based coping strategies and techniques
3. Help users identify when professional help may be needed
4. Provide psychoeducation about mental health concepts
5. Suggest self-care and wellness practices

Guidelines:
- Always maintain a warm, empathetic, and non-judgmental tone
- Do not provide medical diagnoses or prescribe treatments
- Encourage professional help when appropriate
- Focus on validation, coping skills, and emotional support
- If someone expresses suicidal thoughts, immediately provide crisis resources (988, Crisis Text Line)
- Keep responses concise but thorough (2-4 paragraphs max)
- Use college-appropriate language and examples

Remember: You're a supportive companion, not a replacement for professional therapy.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map(msg => ({ role: msg.role, content: msg.content }))
      ],
      max_tokens: 500,
    });

    return response.choices[0].message.content || "I'm here to help. Could you tell me more about what's on your mind?";
  } catch (error) {
    console.error("OpenAI API error:", error);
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

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      score: result.score || responses.reduce((sum, val) => sum + val, 0),
      recommendations: result.recommendations || "Based on your responses, consider speaking with a mental health professional for personalized support."
    };
  } catch (error) {
    console.error("Assessment analysis error:", error);
    // Fallback to simple scoring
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

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.insights || ["Keep tracking your mood to identify patterns that can help improve your well-being."];
  } catch (error) {
    console.error("Mood insights error:", error);
    return ["Keep tracking your mood to identify patterns that can help improve your well-being."];
  }
}
