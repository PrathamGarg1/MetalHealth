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
        name: "Campus Counseling Center",
        type: "counseling",
        description: "Specializing in anxiety, depression, and academic stress for Indian college students. Free counseling available.",
        address: "Campus Health Center, Ground Floor",
        phone: "+91-9876543210",
        website: "https://campuscounseling.edu.in",
        rating: 5,
        reviewCount: 234,
        isInNetwork: true,
        isFree: true,
        isOnline: false,
        availability: "Mon-Sat 9AM-5PM",
        specialties: ["anxiety", "depression", "exam stress", "career guidance", "family issues"]
      },
      {
        name: "Student Peer Support Circle",
        type: "support_group",
        description: "Weekly peer support meetings for managing exam stress, placement pressure, and family expectations.",
        address: "Student Activity Center, Room 302",
        phone: "+91-9123456789",
        website: null,
        rating: 4,
        reviewCount: 89,
        isInNetwork: false,
        isFree: true,
        isOnline: false,
        availability: "Fridays 5:00 PM",
        specialties: ["peer support", "exam stress", "career anxiety", "relationship issues"]
      },
      {
        name: "Mann Talks - Online Therapy",
        type: "online",
        description: "Affordable online therapy with RCI-registered psychologists. Sessions in Hindi and English.",
        address: null,
        phone: "+91-8765432109",
        website: "https://manntalks.in",
        rating: 4,
        reviewCount: 156,
        isInNetwork: true,
        isFree: false,
        isOnline: true,
        availability: "Available 7 days/week",
        specialties: ["individual therapy", "family counseling", "career guidance", "relationship counseling"]
      },
      {
        name: "YourDOST - Student Mental Health",
        type: "online",
        description: "Free online counseling platform for college students. Chat with counselors anonymously.",
        address: null,
        phone: "+91-8448448822",
        website: "https://yourdost.com",
        rating: 5,
        reviewCount: 312,
        isInNetwork: true,
        isFree: true,
        isOnline: true,
        availability: "24/7",
        specialties: ["student counseling", "career stress", "relationships", "anxiety", "depression"]
      },
      {
        name: "AASRA - Suicide Prevention Helpline",
        type: "crisis",
        description: "24/7 free and confidential support in English and Hindi for people in crisis.",
        address: null,
        phone: "9820466726",
        website: "http://www.aasra.info",
        rating: 5,
        reviewCount: 890,
        isInNetwork: false,
        isFree: true,
        isOnline: true,
        availability: "24/7",
        specialties: ["crisis intervention", "suicide prevention", "emotional support"]
      },
      {
        name: "Vandrevala Foundation Helpline",
        type: "crisis",
        description: "24/7 mental health support and crisis intervention. Free calls from any network.",
        address: null,
        phone: "1860-2662-345",
        website: "https://vandrevalafoundation.com",
        rating: 5,
        reviewCount: 567,
        isInNetwork: false,
        isFree: true,
        isOnline: true,
        availability: "24/7",
        specialties: ["crisis intervention", "mental health support", "counseling"]
      },
      {
        name: "iCall Psychosocial Helpline",
        type: "crisis",
        description: "Free counseling service by TISS. Email and phone support available.",
        address: null,
        phone: "9152987821",
        website: "https://icallhelpline.org",
        rating: 5,
        reviewCount: 423,
        isInNetwork: false,
        isFree: true,
        isOnline: true,
        availability: "Mon-Sat 8AM-10PM",
        specialties: ["psychosocial support", "student counseling", "family issues", "relationship problems"]
      }
    ];

    defaultResources.forEach(resource => {
      const id = randomUUID();
      this.resources.set(id, { ...resource, id });
    });
  }
}

export const storage = new MemStorage();
