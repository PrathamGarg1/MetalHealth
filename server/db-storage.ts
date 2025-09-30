import { and, eq, desc, gte, lte } from 'drizzle-orm';
import { db } from './db';
import { 
  users, assessments as assessmentsTable, 
  moodEntries as moodEntriesTable, resources as resourcesTable,
  chatSessions as chatSessionsTable
} from '@shared/schema';
import type { 
  User, InsertUser, 
  Assessment, InsertAssessment,
  MoodEntry, InsertMoodEntry,
  Resource, InsertResource,
  ChatSession, InsertChatSession,
  IStorage
} from '@shared/schema';

export class DbStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  // Assessment methods
  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const result = await db.insert(assessmentsTable).values(assessment).returning();
    return result[0];
  }

  async getAssessmentsByUser(userId: string): Promise<Assessment[]> {
    return db
      .select()
      .from(assessmentsTable)
      .where(eq(assessmentsTable.userId, userId))
      .orderBy(desc(assessmentsTable.completedAt));
  }

  async getAssessment(id: string): Promise<Assessment | undefined> {
    const result = await db.select().from(assessmentsTable).where(eq(assessmentsTable.id, id));
    return result[0];
  }

  // Mood entry methods
  async createMoodEntry(entry: InsertMoodEntry): Promise<MoodEntry> {
    const result = await db.insert(moodEntriesTable).values(entry).returning();
    return result[0];
  }

  async getMoodEntriesByUser(userId: string): Promise<MoodEntry[]> {
    return db
      .select()
      .from(moodEntriesTable)
      .where(eq(moodEntriesTable.userId, userId))
      .orderBy(desc(moodEntriesTable.createdAt));
  }

  async getMoodEntriesByUserAndDateRange(userId: string, startDate: Date, endDate: Date): Promise<MoodEntry[]> {
    return db
      .select()
      .from(moodEntriesTable)
      .where(
        and(
          eq(moodEntriesTable.userId, userId),
          gte(moodEntriesTable.createdAt, startDate),
          lte(moodEntriesTable.createdAt, endDate)
        )
      )
      .orderBy(desc(moodEntriesTable.createdAt));
  }

  // Resource methods
  async getResources(): Promise<Resource[]> {
    return db.select().from(resourcesTable);
  }

  async getResourcesByType(type: string): Promise<Resource[]> {
    return db.select().from(resourcesTable).where(eq(resourcesTable.type, type));
  }

  async createResource(resource: InsertResource): Promise<Resource> {
    const result = await db.insert(resourcesTable).values(resource).returning();
    return result[0];
  }

  // Chat session methods
  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const result = await db.insert(chatSessionsTable).values(session).returning();
    return result[0];
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    const result = await db.select().from(chatSessionsTable).where(eq(chatSessionsTable.id, id));
    return result[0];
  }

  async updateChatSession(id: string, messages: any[]): Promise<ChatSession | undefined> {
    const result = await db
      .update(chatSessionsTable)
      .set({ messages, updatedAt: new Date() })
      .where(eq(chatSessionsTable.id, id))
      .returning();
    return result[0];
  }

  async getChatSessionsByUser(userId: string): Promise<ChatSession[]> {
    return db
      .select()
      .from(chatSessionsTable)
      .where(eq(chatSessionsTable.userId, userId))
      .orderBy(desc(chatSessionsTable.updatedAt));
  }
}

export const dbStorage = new DbStorage();
