import {
  users,
  companies,
  clients,
  followups,
  communications,
  type User,
  type UpsertUser,
  type Company,
  type InsertCompany,
  type Client,
  type InsertClient,
  type ClientWithRelations,
  type Followup,
  type InsertFollowup,
  type FollowupWithRelations,
  type Communication,
  type InsertCommunication,
  type CommunicationWithRelations,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, or, ilike, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Company operations
  getCompanies(): Promise<Company[]>;
  getCompany(id: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company>;
  deleteCompany(id: string): Promise<void>;

  // Client operations
  getClients(ownerId: string): Promise<ClientWithRelations[]>;
  getClient(id: string): Promise<ClientWithRelations | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client>;
  deleteClient(id: string): Promise<void>;
  searchClients(ownerId: string, query: string): Promise<ClientWithRelations[]>;

  // Followup operations
  getFollowups(ownerId: string): Promise<FollowupWithRelations[]>;
  getFollowup(id: string): Promise<FollowupWithRelations | undefined>;
  createFollowup(followup: InsertFollowup): Promise<Followup>;
  updateFollowup(id: string, followup: Partial<InsertFollowup>): Promise<Followup>;
  deleteFollowup(id: string): Promise<void>;
  getUpcomingFollowups(ownerId: string): Promise<FollowupWithRelations[]>;
  getOverdueFollowups(ownerId: string): Promise<FollowupWithRelations[]>;

  // Communication operations
  getCommunications(ownerId: string): Promise<CommunicationWithRelations[]>;
  getClientCommunications(clientId: string): Promise<CommunicationWithRelations[]>;
  createCommunication(communication: InsertCommunication): Promise<Communication>;
  updateCommunication(id: string, communication: Partial<InsertCommunication>): Promise<Communication>;
  deleteCommunication(id: string): Promise<void>;

  // Dashboard metrics
  getDashboardMetrics(ownerId: string): Promise<{
    totalClients: number;
    activeDeals: number;
    followupsDue: number;
    overdueFollowups: number;
    revenuePipeline: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Company operations
  async getCompanies(): Promise<Company[]> {
    return await db.select().from(companies).orderBy(desc(companies.createdAt));
  }

  async getCompany(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const [newCompany] = await db.insert(companies).values(company).returning();
    return newCompany;
  }

  async updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company> {
    const [updatedCompany] = await db
      .update(companies)
      .set({ ...company, updatedAt: new Date() })
      .where(eq(companies.id, id))
      .returning();
    return updatedCompany;
  }

  async deleteCompany(id: string): Promise<void> {
    await db.delete(companies).where(eq(companies.id, id));
  }

  // Client operations
  async getClients(ownerId: string): Promise<ClientWithRelations[]> {
    return await db
      .select()
      .from(clients)
      .leftJoin(companies, eq(clients.companyId, companies.id))
      .leftJoin(users, eq(clients.ownerId, users.id))
      .where(eq(clients.ownerId, ownerId))
      .orderBy(desc(clients.updatedAt))
      .then(rows =>
        rows.map(row => ({
          ...row.clients,
          company: row.companies || undefined,
          owner: row.users || undefined,
        }))
      );
  }

  async getClient(id: string): Promise<ClientWithRelations | undefined> {
    const [result] = await db
      .select()
      .from(clients)
      .leftJoin(companies, eq(clients.companyId, companies.id))
      .leftJoin(users, eq(clients.ownerId, users.id))
      .where(eq(clients.id, id));

    if (!result) return undefined;

    return {
      ...result.clients,
      company: result.companies || undefined,
      owner: result.users || undefined,
    };
  }

  async createClient(client: InsertClient): Promise<Client> {
    const [newClient] = await db.insert(clients).values(client).returning();
    return newClient;
  }

  async updateClient(id: string, client: Partial<InsertClient>): Promise<Client> {
    const [updatedClient] = await db
      .update(clients)
      .set({ ...client, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return updatedClient;
  }

  async deleteClient(id: string): Promise<void> {
    await db.delete(clients).where(eq(clients.id, id));
  }

  async searchClients(ownerId: string, query: string): Promise<ClientWithRelations[]> {
    return await db
      .select()
      .from(clients)
      .leftJoin(companies, eq(clients.companyId, companies.id))
      .leftJoin(users, eq(clients.ownerId, users.id))
      .where(
        and(
          eq(clients.ownerId, ownerId),
          or(
            ilike(clients.firstName, `%${query}%`),
            ilike(clients.lastName, `%${query}%`),
            ilike(clients.email, `%${query}%`),
            ilike(companies.name, `%${query}%`)
          )
        )
      )
      .orderBy(desc(clients.updatedAt))
      .then(rows =>
        rows.map(row => ({
          ...row.clients,
          company: row.companies || undefined,
          owner: row.users || undefined,
        }))
      );
  }

  // Followup operations
  async getFollowups(ownerId: string): Promise<FollowupWithRelations[]> {
    return await db
      .select()
      .from(followups)
      .leftJoin(clients, eq(followups.clientId, clients.id))
      .leftJoin(companies, eq(clients.companyId, companies.id))
      .leftJoin(users, eq(followups.ownerId, users.id))
      .where(eq(followups.ownerId, ownerId))
      .orderBy(desc(followups.dueDate))
      .then(rows =>
        rows.map(row => ({
          ...row.followups,
          client: row.clients ? {
            ...row.clients,
            company: row.companies || undefined,
          } : undefined,
          owner: row.users || undefined,
        }))
      );
  }

  async getFollowup(id: string): Promise<FollowupWithRelations | undefined> {
    const [result] = await db
      .select()
      .from(followups)
      .leftJoin(clients, eq(followups.clientId, clients.id))
      .leftJoin(companies, eq(clients.companyId, companies.id))
      .leftJoin(users, eq(followups.ownerId, users.id))
      .where(eq(followups.id, id));

    if (!result) return undefined;

    return {
      ...result.followups,
      client: result.clients ? {
        ...result.clients,
        company: result.companies || undefined,
      } : undefined,
      owner: result.users || undefined,
    };
  }

  async createFollowup(followup: InsertFollowup): Promise<Followup> {
    const [newFollowup] = await db.insert(followups).values(followup).returning();
    return newFollowup;
  }

  async updateFollowup(id: string, followup: Partial<InsertFollowup>): Promise<Followup> {
    const [updatedFollowup] = await db
      .update(followups)
      .set({ ...followup, updatedAt: new Date() })
      .where(eq(followups.id, id))
      .returning();
    return updatedFollowup;
  }

  async deleteFollowup(id: string): Promise<void> {
    await db.delete(followups).where(eq(followups.id, id));
  }

  async getUpcomingFollowups(ownerId: string): Promise<FollowupWithRelations[]> {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    return await db
      .select()
      .from(followups)
      .leftJoin(clients, eq(followups.clientId, clients.id))
      .leftJoin(companies, eq(clients.companyId, companies.id))
      .leftJoin(users, eq(followups.ownerId, users.id))
      .where(
        and(
          eq(followups.ownerId, ownerId),
          eq(followups.completed, false),
          gte(followups.dueDate, now),
          lte(followups.dueDate, nextWeek)
        )
      )
      .orderBy(followups.dueDate)
      .then(rows =>
        rows.map(row => ({
          ...row.followups,
          client: row.clients ? {
            ...row.clients,
            company: row.companies || undefined,
          } : undefined,
          owner: row.users || undefined,
        }))
      );
  }

  async getOverdueFollowups(ownerId: string): Promise<FollowupWithRelations[]> {
    const now = new Date();

    return await db
      .select()
      .from(followups)
      .leftJoin(clients, eq(followups.clientId, clients.id))
      .leftJoin(companies, eq(clients.companyId, companies.id))
      .leftJoin(users, eq(followups.ownerId, users.id))
      .where(
        and(
          eq(followups.ownerId, ownerId),
          eq(followups.completed, false),
          lte(followups.dueDate, now)
        )
      )
      .orderBy(followups.dueDate)
      .then(rows =>
        rows.map(row => ({
          ...row.followups,
          client: row.clients ? {
            ...row.clients,
            company: row.companies || undefined,
          } : undefined,
          owner: row.users || undefined,
        }))
      );
  }

  // Communication operations
  async getCommunications(ownerId: string): Promise<CommunicationWithRelations[]> {
    return await db
      .select()
      .from(communications)
      .leftJoin(clients, eq(communications.clientId, clients.id))
      .leftJoin(companies, eq(clients.companyId, companies.id))
      .leftJoin(users, eq(communications.ownerId, users.id))
      .where(eq(communications.ownerId, ownerId))
      .orderBy(desc(communications.createdAt))
      .then(rows =>
        rows.map(row => ({
          ...row.communications,
          client: row.clients ? {
            ...row.clients,
            company: row.companies || undefined,
          } : undefined,
          owner: row.users || undefined,
        }))
      );
  }

  async getClientCommunications(clientId: string): Promise<CommunicationWithRelations[]> {
    return await db
      .select()
      .from(communications)
      .leftJoin(clients, eq(communications.clientId, clients.id))
      .leftJoin(companies, eq(clients.companyId, companies.id))
      .leftJoin(users, eq(communications.ownerId, users.id))
      .where(eq(communications.clientId, clientId))
      .orderBy(desc(communications.createdAt))
      .then(rows =>
        rows.map(row => ({
          ...row.communications,
          client: row.clients ? {
            ...row.clients,
            company: row.companies || undefined,
          } : undefined,
          owner: row.users || undefined,
        }))
      );
  }

  async createCommunication(communication: InsertCommunication): Promise<Communication> {
    const [newCommunication] = await db.insert(communications).values(communication).returning();
    return newCommunication;
  }

  async updateCommunication(id: string, communication: Partial<InsertCommunication>): Promise<Communication> {
    const [updatedCommunication] = await db
      .update(communications)
      .set({ ...communication, updatedAt: new Date() })
      .where(eq(communications.id, id))
      .returning();
    return updatedCommunication;
  }

  async deleteCommunication(id: string): Promise<void> {
    await db.delete(communications).where(eq(communications.id, id));
  }

  // Dashboard metrics
  async getDashboardMetrics(ownerId: string): Promise<{
    totalClients: number;
    activeDeals: number;
    followupsDue: number;
    overdueFollowups: number;
    revenuePipeline: number;
  }> {
    const now = new Date();

    const [totalClientsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(clients)
      .where(eq(clients.ownerId, ownerId));

    const [activeDealsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(clients)
      .where(and(eq(clients.ownerId, ownerId), eq(clients.status, "active")));

    const [followupsDueResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(followups)
      .where(
        and(
          eq(followups.ownerId, ownerId),
          eq(followups.completed, false),
          gte(followups.dueDate, now)
        )
      );

    const [overdueFollowupsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(followups)
      .where(
        and(
          eq(followups.ownerId, ownerId),
          eq(followups.completed, false),
          lte(followups.dueDate, now)
        )
      );

    const [revenuePipelineResult] = await db
      .select({ sum: sql<number>`coalesce(sum(deal_value), 0)` })
      .from(clients)
      .where(
        and(
          eq(clients.ownerId, ownerId),
          or(eq(clients.status, "active"), eq(clients.status, "prospect"))
        )
      );

    return {
      totalClients: totalClientsResult.count || 0,
      activeDeals: activeDealsResult.count || 0,
      followupsDue: followupsDueResult.count || 0,
      overdueFollowups: overdueFollowupsResult.count || 0,
      revenuePipeline: revenuePipelineResult.sum || 0,
    };
  }
}

export const storage = new DatabaseStorage();
