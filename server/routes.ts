import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertAssessmentSchema, 
  insertMoodEntrySchema,
  insertChatSessionSchema 
} from "@shared/schema";
import { 
  generateMentalHealthResponse, 
  analyzeAssessmentResponses,
  generateMoodInsights,
  type ChatMessage 
} from "./openai";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Assessment routes
  app.post("/api/assessments", async (req, res) => {
    try {
      const validatedData = insertAssessmentSchema.parse(req.body);
      
      // Analyze responses using AI
      const analysis = await analyzeAssessmentResponses(
        validatedData.type,
        validatedData.responses as number[]
      );
      
      const assessment = await storage.createAssessment({
        ...validatedData,
        score: analysis.score,
        recommendations: analysis.recommendations
      });
      
      res.json(assessment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/assessments", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }
      
      const assessments = await storage.getAssessmentsByUser(userId);
      res.json(assessments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Mood tracking routes
  app.post("/api/mood-entries", async (req, res) => {
    try {
      const validatedData = insertMoodEntrySchema.parse(req.body);
      const entry = await storage.createMoodEntry(validatedData);
      res.json(entry);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/mood-entries", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;
      
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }
      
      let entries;
      if (startDate && endDate) {
        entries = await storage.getMoodEntriesByUserAndDateRange(
          userId,
          new Date(startDate),
          new Date(endDate)
        );
      } else {
        entries = await storage.getMoodEntriesByUser(userId);
      }
      
      res.json(entries);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/mood-insights", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }
      
      const entries = await storage.getMoodEntriesByUser(userId);
      const moodData = entries.slice(0, 30).map(entry => ({
        date: entry.createdAt?.toISOString().split('T')[0] || '',
        mood: entry.moodRating,
        energy: entry.energyLevel
      }));
      
      const insights = await generateMoodInsights(moodData);
      res.json({ insights });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Resources routes
  app.get("/api/resources", async (req, res) => {
    try {
      const type = req.query.type as string;
      
      let resources;
      if (type) {
        resources = await storage.getResourcesByType(type);
      } else {
        resources = await storage.getResources();
      }
      
      res.json(resources);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Chat routes
  app.post("/api/chat", async (req, res) => {
    try {
      const { sessionId, message, userId } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      let session;
      if (sessionId) {
        session = await storage.getChatSession(sessionId);
      }

      const messages: ChatMessage[] = session?.messages as ChatMessage[] || [];
      messages.push({
        role: "user",
        content: message,
        timestamp: new Date()
      });

      // Generate AI response
      const aiResponse = await generateMentalHealthResponse(messages);
      
      messages.push({
        role: "assistant",
        content: aiResponse,
        timestamp: new Date()
      });

      if (session) {
        session = await storage.updateChatSession(sessionId, messages);
      } else {
        session = await storage.createChatSession({
          userId: userId || null,
          messages: messages as any
        });
      }

      res.json({
        sessionId: session?.id,
        response: aiResponse,
        messages: messages
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/chat/:sessionId", async (req, res) => {
    try {
      const session = await storage.getChatSession(req.params.sessionId);
      if (!session) {
        return res.status(404).json({ message: "Chat session not found" });
      }
      res.json(session);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
