import { 
  type User, 
  type InsertUser, 
  type Assessment, 
  type InsertAssessment,
  type MoodEntry,
  type InsertMoodEntry,
  type Resource,
  type InsertResource,
  type ChatSession,
  type InsertChatSession
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessmentsByUser(userId: string): Promise<Assessment[]>;
  getAssessment(id: string): Promise<Assessment | undefined>;
  
  createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry>;
  getMoodEntriesByUser(userId: string): Promise<MoodEntry[]>;
  getMoodEntriesByUserAndDateRange(userId: string, startDate: Date, endDate: Date): Promise<MoodEntry[]>;
  
  getResources(): Promise<Resource[]>;
  getResourcesByType(type: string): Promise<Resource[]>;
  createResource(resource: InsertResource): Promise<Resource>;
  
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSession(id: string): Promise<ChatSession | undefined>;
  updateChatSession(id: string, messages: any[]): Promise<ChatSession | undefined>;
  getChatSessionsByUser(userId: string): Promise<ChatSession[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private assessments: Map<string, Assessment>;
  private moodEntries: Map<string, MoodEntry>;
  private resources: Map<string, Resource>;
  private chatSessions: Map<string, ChatSession>;

  constructor() {
    this.users = new Map();
    this.assessments = new Map();
    this.moodEntries = new Map();
    this.resources = new Map();
    this.chatSessions = new Map();
    
    // Initialize with some default resources
    this.initializeDefaultResources();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createAssessment(insertAssessment: InsertAssessment): Promise<Assessment> {
    const id = randomUUID();
    const assessment: Assessment = { 
      ...insertAssessment, 
      id, 
      completedAt: new Date() 
    };
    this.assessments.set(id, assessment);
    return assessment;
  }

  async getAssessmentsByUser(userId: string): Promise<Assessment[]> {
    return Array.from(this.assessments.values()).filter(
      (assessment) => assessment.userId === userId
    );
  }

  async getAssessment(id: string): Promise<Assessment | undefined> {
    return this.assessments.get(id);
  }

  async createMoodEntry(insertEntry: InsertMoodEntry): Promise<MoodEntry> {
    const id = randomUUID();
    const entry: MoodEntry = { 
      ...insertEntry, 
      id, 
      createdAt: new Date() 
    };
    this.moodEntries.set(id, entry);
    return entry;
  }

  async getMoodEntriesByUser(userId: string): Promise<MoodEntry[]> {
    return Array.from(this.moodEntries.values())
      .filter((entry) => entry.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getMoodEntriesByUserAndDateRange(userId: string, startDate: Date, endDate: Date): Promise<MoodEntry[]> {
    return Array.from(this.moodEntries.values())
      .filter((entry) => 
        entry.userId === userId && 
        entry.createdAt && 
        entry.createdAt >= startDate && 
        entry.createdAt <= endDate
      )
      .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
  }

  async getResources(): Promise<Resource[]> {
    return Array.from(this.resources.values());
  }

  async getResourcesByType(type: string): Promise<Resource[]> {
    return Array.from(this.resources.values()).filter(
      (resource) => resource.type === type
    );
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const id = randomUUID();
    const resource: Resource = { ...insertResource, id };
    this.resources.set(id, resource);
    return resource;
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = randomUUID();
    const now = new Date();
    const session: ChatSession = { 
      ...insertSession, 
      id, 
      createdAt: now,
      updatedAt: now 
    };
    this.chatSessions.set(id, session);
    return session;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    return this.chatSessions.get(id);
  }

  async updateChatSession(id: string, messages: any[]): Promise<ChatSession | undefined> {
    const session = this.chatSessions.get(id);
    if (session) {
      session.messages = messages;
      session.updatedAt = new Date();
      this.chatSessions.set(id, session);
      return session;
    }
    return undefined;
  }

  async getChatSessionsByUser(userId: string): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values())
      .filter((session) => session.userId === userId)
      .sort((a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0));
  }

  private initializeDefaultResources() {
    const defaultResources: InsertResource[] = [
      {
        name: "Downtown Counseling Center",
        type: "counseling",
        description: "Specializing in anxiety, depression, and trauma therapy for college students.",
        address: "123 Main St, Downtown Campus",
        phone: "(555) 123-4567",
        website: "https://downtowncounseling.edu",
        rating: 5,
        reviewCount: 127,
        isInNetwork: true,
        isFree: false,
        isOnline: false,
        availability: "Mon-Fri 8AM-6PM",
        specialties: ["anxiety", "depression", "trauma", "college students"]
      },
      {
        name: "Student Support Group",
        type: "support_group",
        description: "Weekly peer support meetings for stress management and academic pressure.",
        address: "Student Union Building, Room 205",
        phone: "(555) 234-5678",
        website: null,
        rating: 4,
        reviewCount: 45,
        isInNetwork: false,
        isFree: true,
        isOnline: false,
        availability: "Wednesdays 6:00 PM",
        specialties: ["peer support", "stress management", "academic pressure"]
      },
      {
        name: "TeleHealth Therapy",
        type: "online",
        description: "Convenient online therapy sessions with licensed professionals.",
        address: null,
        phone: "(555) 345-6789",
        website: "https://teletherapy.com",
        rating: 4,
        reviewCount: 89,
        isInNetwork: true,
        isFree: false,
        isOnline: true,
        availability: "Available 7 days/week",
        specialties: ["individual therapy", "group therapy", "crisis support"]
      },
      {
        name: "National Suicide Prevention Lifeline",
        type: "crisis",
        description: "24/7 free and confidential support for people in distress.",
        address: null,
        phone: "988",
        website: "https://suicidepreventionlifeline.org",
        rating: 5,
        reviewCount: 1000,
        isInNetwork: false,
        isFree: true,
        isOnline: true,
        availability: "24/7",
        specialties: ["crisis intervention", "suicide prevention", "emotional support"]
      },
      {
        name: "Crisis Text Line",
        type: "crisis",
        description: "24/7 crisis support via text message.",
        address: null,
        phone: "741741",
        website: "https://crisistextline.org",
        rating: 5,
        reviewCount: 500,
        isInNetwork: false,
        isFree: true,
        isOnline: true,
        availability: "24/7",
        specialties: ["crisis intervention", "text support", "immediate help"]
      }
    ];

    defaultResources.forEach(resource => {
      const id = randomUUID();
      this.resources.set(id, { ...resource, id });
    });
  }
}

export const storage = new MemStorage();
