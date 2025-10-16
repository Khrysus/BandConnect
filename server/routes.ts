import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertUploadSchema, insertCommentSchema, insertMessageSchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import { generateMatches } from "./ai-matcher";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const data = insertUserSchema.extend({
        email: insertUserSchema.shape.email,
        displayName: insertUserSchema.shape.displayName || insertUserSchema.shape.username,
      }).parse(req.body);

      const existingUser = await storage.getUserByUsername(data.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(data.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      const user = await storage.createUser({
        ...data,
        password: hashedPassword,
      });

      req.session.userId = user.id;
      await req.session.save();

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      await req.session.save();

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.post("/api/auth/logout", async (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out" });
    });
  });

  // User routes
  app.get("/api/users", async (req, res) => {
    const users = await storage.getAllUsers();
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);
    res.json(usersWithoutPasswords);
  });

  app.get("/api/users/:id", async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.patch("/api/users/me", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const user = await storage.updateUser(req.session.userId, req.body);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Upload routes
  app.get("/api/uploads", async (req, res) => {
    const uploads = await storage.getUploads();
    
    const uploadsWithDetails = await Promise.all(
      uploads.map(async (upload) => {
        const user = await storage.getUser(upload.userId);
        const comments = await storage.getComments(upload.id);
        const { password: _, ...userWithoutPassword } = user || {};
        return {
          ...upload,
          user: userWithoutPassword,
          commentsCount: comments.length,
        };
      })
    );

    res.json(uploadsWithDetails);
  });

  app.get("/api/uploads/:id", async (req, res) => {
    const upload = await storage.getUpload(req.params.id);
    if (!upload) {
      return res.status(404).json({ message: "Upload not found" });
    }

    const user = await storage.getUser(upload.userId);
    const { password: _, ...userWithoutPassword } = user || {};

    res.json({
      ...upload,
      user: userWithoutPassword,
    });
  });

  app.get("/api/uploads/user/:userId", async (req, res) => {
    const uploads = await storage.getUserUploads(req.params.userId);
    
    const uploadsWithDetails = await Promise.all(
      uploads.map(async (upload) => {
        const user = await storage.getUser(upload.userId);
        const comments = await storage.getComments(upload.id);
        const { password: _, ...userWithoutPassword } = user || {};
        return {
          ...upload,
          user: userWithoutPassword,
          commentsCount: comments.length,
        };
      })
    );

    res.json(uploadsWithDetails);
  });

  app.post("/api/uploads", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const data = insertUploadSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const upload = await storage.createUpload(data);
      res.json(upload);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Comment routes
  app.get("/api/uploads/:id/comments", async (req, res) => {
    const comments = await storage.getComments(req.params.id);
    
    const commentsWithUsers = await Promise.all(
      comments.map(async (comment) => {
        const user = await storage.getUser(comment.userId);
        const { password: _, ...userWithoutPassword } = user || {};
        return {
          ...comment,
          user: userWithoutPassword,
        };
      })
    );

    res.json(commentsWithUsers);
  });

  app.post("/api/comments", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const data = insertCommentSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const comment = await storage.createComment(data);
      res.json(comment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Message routes
  app.get("/api/messages/conversations", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const conversations = await storage.getConversations(req.session.userId);
    
    const formattedConversations = conversations.map((conv: any) => ({
      user: {
        id: conv.user_id,
        username: conv.username,
        displayName: conv.display_name,
        avatarUrl: conv.avatar_url,
      },
      lastMessage: {
        id: conv.id,
        senderId: conv.sender_id,
        receiverId: conv.receiver_id,
        content: conv.content,
        createdAt: conv.created_at,
        isRead: conv.is_read,
      },
      unreadCount: 0, // Could be calculated with additional query
    }));

    res.json(formattedConversations);
  });

  app.get("/api/messages/:userId", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const messages = await storage.getMessages(req.session.userId, req.params.userId);
    
    const messagesWithUsers = await Promise.all(
      messages.map(async (message) => {
        const sender = await storage.getUser(message.senderId);
        const receiver = await storage.getUser(message.receiverId);
        const { password: _1, ...senderWithoutPassword } = sender || {};
        const { password: _2, ...receiverWithoutPassword } = receiver || {};
        
        return {
          ...message,
          sender: senderWithoutPassword,
          receiver: receiverWithoutPassword,
        };
      })
    );

    res.json(messagesWithUsers);
  });

  app.post("/api/messages", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const data = insertMessageSchema.parse({
        ...req.body,
        senderId: req.session.userId,
      });

      const message = await storage.createMessage(data);
      res.json(message);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Match routes
  app.get("/api/matches", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const matches = await storage.getUserMatches(req.session.userId);
    
    const matchesWithUsers = await Promise.all(
      matches.map(async (match) => {
        const matchedUser = await storage.getUser(match.matchedUserId);
        const { password: _, ...userWithoutPassword } = matchedUser || {};
        return {
          ...match,
          matchedUser: userWithoutPassword,
        };
      })
    );

    res.json(matchesWithUsers);
  });

  app.post("/api/matches/generate", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      const currentUser = await storage.getUser(req.session.userId);
      if (!currentUser) {
        return res.status(404).json({ message: "User not found" });
      }

      const allUsers = await storage.getAllUsers();
      const potentialMatches = allUsers.filter((u) => u.id !== req.session.userId);

      const aiMatches = await generateMatches(currentUser, potentialMatches);

      // Save matches to database
      const savedMatches = await Promise.all(
        aiMatches.map((match) =>
          storage.createMatch({
            userId: req.session.userId!,
            matchedUserId: match.userId,
            score: match.score,
            reason: match.reason,
          })
        )
      );

      res.json(savedMatches);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
