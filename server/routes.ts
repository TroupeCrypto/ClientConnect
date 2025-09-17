import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertClientSchema, insertCompanySchema, insertFollowupSchema, insertCommunicationSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Company routes
  app.get("/api/companies", isAuthenticated, async (req: any, res) => {
    try {
      const companies = await storage.getCompanies();
      res.json(companies);
    } catch (error) {
      console.error("Error fetching companies:", error);
      res.status(500).json({ message: "Failed to fetch companies" });
    }
  });

  app.post("/api/companies", isAuthenticated, async (req: any, res) => {
    try {
      const company = insertCompanySchema.parse(req.body);
      const newCompany = await storage.createCompany(company);
      res.json(newCompany);
    } catch (error) {
      console.error("Error creating company:", error);
      res.status(500).json({ message: "Failed to create company" });
    }
  });

  // Client routes
  app.get("/api/clients", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { search } = req.query;
      
      let clients;
      if (search) {
        clients = await storage.searchClients(userId, search as string);
      } else {
        clients = await storage.getClients(userId);
      }
      
      res.json(clients);
    } catch (error) {
      console.error("Error fetching clients:", error);
      res.status(500).json({ message: "Failed to fetch clients" });
    }
  });

  app.get("/api/clients/:id", isAuthenticated, async (req: any, res) => {
    try {
      const client = await storage.getClient(req.params.id);
      if (!client) {
        return res.status(404).json({ message: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      console.error("Error fetching client:", error);
      res.status(500).json({ message: "Failed to fetch client" });
    }
  });

  app.post("/api/clients", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const clientData = insertClientSchema.parse({
        ...req.body,
        ownerId: userId,
      });
      const client = await storage.createClient(clientData);
      res.json(client);
    } catch (error) {
      console.error("Error creating client:", error);
      res.status(500).json({ message: "Failed to create client" });
    }
  });

  app.put("/api/clients/:id", isAuthenticated, async (req: any, res) => {
    try {
      const updates = insertClientSchema.partial().parse(req.body);
      const client = await storage.updateClient(req.params.id, updates);
      res.json(client);
    } catch (error) {
      console.error("Error updating client:", error);
      res.status(500).json({ message: "Failed to update client" });
    }
  });

  app.delete("/api/clients/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteClient(req.params.id);
      res.json({ message: "Client deleted successfully" });
    } catch (error) {
      console.error("Error deleting client:", error);
      res.status(500).json({ message: "Failed to delete client" });
    }
  });

  // Followup routes
  app.get("/api/followups", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { type } = req.query;
      
      let followups;
      if (type === "upcoming") {
        followups = await storage.getUpcomingFollowups(userId);
      } else if (type === "overdue") {
        followups = await storage.getOverdueFollowups(userId);
      } else {
        followups = await storage.getFollowups(userId);
      }
      
      res.json(followups);
    } catch (error) {
      console.error("Error fetching followups:", error);
      res.status(500).json({ message: "Failed to fetch followups" });
    }
  });

  app.post("/api/followups", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const followupData = insertFollowupSchema.parse({
        ...req.body,
        ownerId: userId,
      });
      const followup = await storage.createFollowup(followupData);
      res.json(followup);
    } catch (error) {
      console.error("Error creating followup:", error);
      res.status(500).json({ message: "Failed to create followup" });
    }
  });

  app.put("/api/followups/:id", isAuthenticated, async (req: any, res) => {
    try {
      const updates = insertFollowupSchema.partial().parse(req.body);
      const followup = await storage.updateFollowup(req.params.id, updates);
      res.json(followup);
    } catch (error) {
      console.error("Error updating followup:", error);
      res.status(500).json({ message: "Failed to update followup" });
    }
  });

  app.delete("/api/followups/:id", isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteFollowup(req.params.id);
      res.json({ message: "Followup deleted successfully" });
    } catch (error) {
      console.error("Error deleting followup:", error);
      res.status(500).json({ message: "Failed to delete followup" });
    }
  });

  // Communication routes
  app.get("/api/communications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { clientId } = req.query;
      
      let communications;
      if (clientId) {
        communications = await storage.getClientCommunications(clientId as string);
      } else {
        communications = await storage.getCommunications(userId);
      }
      
      res.json(communications);
    } catch (error) {
      console.error("Error fetching communications:", error);
      res.status(500).json({ message: "Failed to fetch communications" });
    }
  });

  app.post("/api/communications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const communicationData = insertCommunicationSchema.parse({
        ...req.body,
        ownerId: userId,
      });
      const communication = await storage.createCommunication(communicationData);
      res.json(communication);
    } catch (error) {
      console.error("Error creating communication:", error);
      res.status(500).json({ message: "Failed to create communication" });
    }
  });

  // Dashboard metrics
  app.get("/api/dashboard/metrics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const metrics = await storage.getDashboardMetrics(userId);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching dashboard metrics:", error);
      res.status(500).json({ message: "Failed to fetch dashboard metrics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
