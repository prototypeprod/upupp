import express from "express";
import { createServer as createViteServer } from "vite";
import db from "./src/db";
import { GoogleGenAI } from "@google/genai";
import { randomUUID } from "crypto";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Auth (Simplified for demo)
  app.post("/api/auth/login", (req, res) => {
    const { email } = req.body;
    // Mock login/signup - just find or create user by email
    let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    
    if (!user) {
      const id = randomUUID();
      db.prepare(`
        INSERT INTO users (id, email, displayName, createdAt, lastResetDate)
        VALUES (?, ?, ?, datetime('now'), date('now'))
      `).run(id, email, email.split('@')[0]);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    }
    
    res.json(user);
  });

  app.get("/api/user/:id", (req, res) => {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    res.json(user);
  });

  app.post("/api/user/:id/toggle-premium", (req, res) => {
    const { id } = req.params;
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as any;
    if (user) {
      db.prepare('UPDATE users SET isPremium = ? WHERE id = ?').run(user.isPremium ? 0 : 1, id);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "User not found" });
    }
  });

  // Habits
  app.get("/api/habits", (req, res) => {
    const userId = req.query.userId as string;
    const habits = db.prepare('SELECT * FROM habits WHERE userId = ? AND archived = 0').all(userId);
    
    // Get logs for today for these habits
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const dayOfWeek = today.getDay().toString(); // 0-6

    const habitsWithStatus = habits.map((habit: any) => {
      const log = db.prepare('SELECT * FROM habit_logs WHERE habitId = ? AND date = ?').get(habit.id, todayStr) as any;
      
      // Check if due today
      let isDue = true;
      if (habit.frequency === 'weekly' && habit.daysOfWeek) {
        const days = habit.daysOfWeek.split(',');
        isDue = days.includes(dayOfWeek);
      }

      return { ...habit, completedToday: !!log?.completed, isDue };
    });

    res.json(habitsWithStatus);
  });

  app.post("/api/habits", (req, res) => {
    const { userId, name, description, icon, color, frequency, daysOfWeek, reminderTime, motivation } = req.body;
    
    // Check limits
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    const habitCount = db.prepare('SELECT COUNT(*) as count FROM habits WHERE userId = ? AND archived = 0').get(userId) as any;
    
    if (!user.isPremium && habitCount.count >= user.maxHabits) {
      return res.status(403).json({ error: "Limit reached" });
    }

    const id = randomUUID();
    db.prepare(`
      INSERT INTO habits (id, userId, name, description, icon, color, frequency, daysOfWeek, reminderTime, motivation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, userId, name, description, icon, color, frequency, daysOfWeek, reminderTime, motivation);

    res.json({ id, ...req.body });
  });

  app.put("/api/habits/:id", (req, res) => {
    const { id } = req.params;
    const { name, description, icon, color, frequency, daysOfWeek, reminderTime, motivation } = req.body;
    
    db.prepare(`
      UPDATE habits 
      SET name = ?, description = ?, icon = ?, color = ?, frequency = ?, daysOfWeek = ?, reminderTime = ?, motivation = ?
      WHERE id = ?
    `).run(name, description, icon, color, frequency, daysOfWeek, reminderTime, motivation, id);

    res.json({ success: true });
  });

  app.delete("/api/habits/:id", (req, res) => {
    const { id } = req.params;
    // Soft delete by archiving
    db.prepare('UPDATE habits SET archived = 1 WHERE id = ?').run(id);
    res.json({ success: true });
  });

  app.post("/api/habits/:id/toggle", (req, res) => {
    const { id } = req.params;
    const { date, note, mood } = req.body; // YYYY-MM-DD
    
    const existingLog = db.prepare('SELECT * FROM habit_logs WHERE habitId = ? AND date = ?').get(id, date) as any;
    const habit = db.prepare('SELECT * FROM habits WHERE id = ?').get(id) as any;
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(habit.userId) as any;
    
    let xpGained = 0;
    let newBadges = [];

    if (existingLog) {
      // Undo completion: Remove XP? (For simplicity, let's not remove XP to avoid frustration, or remove small amount)
      db.prepare('DELETE FROM habit_logs WHERE id = ?').run(existingLog.id);
      res.json({ completed: false, xpGained: 0, newBadges: [] });
    } else {
      const logId = randomUUID();
      db.prepare(`
        INSERT INTO habit_logs (id, habitId, date, completed, completedAt, note, mood)
        VALUES (?, ?, ?, 1, datetime('now'), ?, ?)
      `).run(logId, id, date, note || null, mood || null);

      // --- GAMIFICATION LOGIC ---
      
      // 1. Base XP for completion
      xpGained += 10;

      // 2. Check First Step Badge
      const totalLogs = db.prepare('SELECT COUNT(*) as count FROM habit_logs JOIN habits ON habit_logs.habitId = habits.id WHERE habits.userId = ?').get(user.id) as any;
      if (totalLogs.count === 1) {
        const badge = db.prepare('SELECT * FROM badges WHERE code = ?').get('FIRST_STEP') as any;
        if (badge) {
          db.prepare('INSERT OR IGNORE INTO user_badges (userId, badgeId) VALUES (?, ?)').run(user.id, badge.id);
          if (db.prepare('SELECT changes()').get().changes > 0) {
            xpGained += badge.xpReward;
            newBadges.push(badge);
          }
        }
      }

      // 3. Check Streaks (Simplified check for this habit)
      // ... (Streak logic reused from stats)
      // For MVP, let's just award random XP bonuses for "perfect days" or similar
      
      // Update User XP and Level
      let newXp = (user.xp || 0) + xpGained;
      let newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1; // Simple quadratic leveling curve
      
      db.prepare('UPDATE users SET xp = ?, level = ? WHERE id = ?').run(newXp, newLevel, user.id);

      res.json({ completed: true, xpGained, newBadges, newLevel, currentXp: newXp });
    }
  });

  // Get User Badges
  app.get("/api/user/:id/badges", (req, res) => {
    const { id } = req.params;
    const badges = db.prepare(`
      SELECT b.*, ub.earnedAt 
      FROM badges b 
      JOIN user_badges ub ON b.id = ub.badgeId 
      WHERE ub.userId = ?
      ORDER BY ub.earnedAt DESC
    `).all(id);
    res.json(badges);
  });

  // Stats
  app.get("/api/stats", (req, res) => {
    const userId = req.query.userId as string;
    
    // 1. Total Habits
    const totalHabits = db.prepare('SELECT COUNT(*) as count FROM habits WHERE userId = ? AND archived = 0').get(userId) as any;
    
    // 2. Total Completions
    const totalCompletions = db.prepare(`
      SELECT COUNT(*) as count FROM habit_logs 
      JOIN habits ON habit_logs.habitId = habits.id 
      WHERE habits.userId = ?
    `).get(userId) as any;

    // 3. Calculate Current Streak (Naive implementation for daily habits)
    // Get all unique dates where at least one habit was completed, ordered desc
    const logs = db.prepare(`
      SELECT DISTINCT date FROM habit_logs
      JOIN habits ON habit_logs.habitId = habits.id
      WHERE habits.userId = ?
      ORDER BY date DESC
    `).all(userId) as { date: string }[];

    let currentStreak = 0;
    let longestStreak = 0; // Placeholder, requires more complex logic to track historical max
    
    if (logs.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      
      // Check if streak is active (completed today or yesterday)
      if (logs[0].date === today || logs[0].date === yesterday) {
        currentStreak = 1;
        let currentDate = new Date(logs[0].date);
        
        for (let i = 1; i < logs.length; i++) {
          const prevDate = new Date(logs[i].date);
          const diffTime = Math.abs(currentDate.getTime() - prevDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
          
          if (diffDays === 1) {
            currentStreak++;
            currentDate = prevDate;
          } else {
            break;
          }
        }
      }
    }

    // 4. Weekly Data for Chart
    const weeklyData = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = days[d.getDay()];
      
      const count = db.prepare(`
        SELECT COUNT(*) as count FROM habit_logs
        JOIN habits ON habit_logs.habitId = habits.id
        WHERE habits.userId = ? AND habit_logs.date = ?
      `).get(userId, dateStr) as any;
      
      weeklyData.push({ name: dayName, completed: count.count });
    }

    // 5. Heatmap Data (Last 90 days)
    const heatmapData = [];
    const today = new Date();
    for (let i = 89; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const count = db.prepare(`
        SELECT COUNT(*) as count FROM habit_logs
        JOIN habits ON habit_logs.habitId = habits.id
        WHERE habits.userId = ? AND habit_logs.date = ?
      `).get(userId, dateStr) as any;
      
      if (count.count > 0) {
        heatmapData.push({ date: dateStr, count: count.count });
      }
    }

    res.json({
      totalHabits: totalHabits.count,
      totalCompletions: totalCompletions.count,
      currentStreak,
      longestStreak: currentStreak, 
      weeklyData,
      heatmapData
    });
  });

  app.get("/api/habits/:id/stats", (req, res) => {
    const { id } = req.params;
    
    // Get all completion dates
    const logs = db.prepare('SELECT date FROM habit_logs WHERE habitId = ? ORDER BY date DESC').all(id) as { date: string }[];
    
    // Calculate streak
    let currentStreak = 0;
    if (logs.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      
      if (logs[0].date === today || logs[0].date === yesterday) {
        currentStreak = 1;
        let currentDate = new Date(logs[0].date);
        for (let i = 1; i < logs.length; i++) {
          const prevDate = new Date(logs[i].date);
          const diffTime = Math.abs(currentDate.getTime() - prevDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
          if (diffDays === 1) {
            currentStreak++;
            currentDate = prevDate;
          } else {
            break;
          }
        }
      }
    }

    const totalCompletions = logs.length;
    
    res.json({
      currentStreak,
      totalCompletions,
      history: logs.map(l => l.date)
    });
  });

  // Daily Briefing
  app.get("/api/briefing", async (req, res) => {
    const userId = req.query.userId as string;
    const today = new Date().toISOString().split('T')[0];
    
    // Check if briefing already exists for today
    const existingBriefing = db.prepare('SELECT * FROM messages WHERE conversationId = ? AND role = ? AND date(timestamp) = ?').get(`briefing_${userId}`, 'assistant', today) as any;
    
    if (existingBriefing) {
      return res.json({ text: existingBriefing.content });
    }

    // Generate new briefing
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    const habits = db.prepare('SELECT * FROM habits WHERE userId = ? AND archived = 0').all(userId);
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    const yesterdayLogs = db.prepare(`
      SELECT h.name, hl.completed 
      FROM habits h 
      LEFT JOIN habit_logs hl ON h.id = hl.habitId AND hl.date = ?
      WHERE h.userId = ?
    `).all(yesterday, userId);

    const completionRate = yesterdayLogs.filter((l: any) => l.completed).length / (yesterdayLogs.length || 1);
    
    try {
      const prompt = `
        Tu es un coach personnel ultra-motivant. L'utilisateur s'appelle ${user.displayName}.
        Hier, il a complété ${Math.round(completionRate * 100)}% de ses habitudes.
        Détails d'hier : ${JSON.stringify(yesterdayLogs)}
        Habitudes d'aujourd'hui : ${habits.map((h: any) => h.name).join(', ')}.
        
        Génère un "Daily Briefing" court (max 3 phrases) pour lancer sa journée. 
        Ton : Energique, stoïque, ou bienveillant selon la performance d'hier.
        Si 100% hier : Félicite chaudement.
        Si < 50% : Encourage à ne rien lâcher.
        Inclus une citation inspirante courte à la fin.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: prompt }] }]
      });

      const text = response.text;

      // Store briefing (using a special conversation ID pattern)
      const briefingConvId = `briefing_${userId}`;
      db.prepare('INSERT OR IGNORE INTO conversations (id, userId) VALUES (?, ?)').run(briefingConvId, userId);
      db.prepare('INSERT INTO messages (id, conversationId, role, content) VALUES (?, ?, ?, ?)').run(randomUUID(), briefingConvId, 'assistant', text);

      res.json({ text });
    } catch (error) {
      console.error("Briefing Error:", error);
      res.json({ text: "Prêt à conquérir cette journée ? Fais de ton mieux aujourd'hui !" });
    }
  });

  // Leaderboard
  app.get("/api/leaderboard", (req, res) => {
    const users = db.prepare(`
      SELECT id, displayName, xp, level, photoURL 
      FROM users 
      ORDER BY xp DESC 
      LIMIT 10
    `).all();
    res.json(users);
  });

  // AI Chat
  app.post("/api/chat", async (req, res) => {
    const { userId, message, context } = req.body;

    // Check limits
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
    const today = new Date().toISOString().split('T')[0];
    
    if (user.lastResetDate !== today) {
      db.prepare('UPDATE users SET aiMessagesUsedToday = 0, lastResetDate = ? WHERE id = ?').run(today, userId);
      user.aiMessagesUsedToday = 0;
    }

    if (!user.isPremium && user.aiMessagesUsedToday >= user.dailyAIMessages) {
      return res.status(403).json({ error: "Daily limit reached" });
    }

    try {
      // Get or create conversation
      let conversation = db.prepare('SELECT * FROM conversations WHERE userId = ? ORDER BY createdAt DESC LIMIT 1').get(userId) as any;
      if (!conversation) {
        const convId = randomUUID();
        db.prepare('INSERT INTO conversations (id, userId) VALUES (?, ?)').run(convId, userId);
        conversation = { id: convId };
      }

      // Save user message
      db.prepare('INSERT INTO messages (id, conversationId, role, content) VALUES (?, ?, ?, ?)').run(randomUUID(), conversation.id, 'user', message);

      // Build prompt with context
      const systemPrompt = `
        Tu es un coach de discipline et productivité expert, spécialisé pour les jeunes francophones et maghrébins.
        Ton rôle : aider les utilisateurs à structurer leur journée, maintenir leurs habitudes, et rester motivés.
        
        Contexte utilisateur :
        - Habitudes : ${JSON.stringify(context.habits)}
        - Stats : ${JSON.stringify(context.stats)}
        
        Règles :
        - Réponds en français (ou arabe si demandé)
        - Sois concis (max 150 mots), pragmatique, encourageant
        - Donne des actions concrètes
        - Utilise des émojis avec parcimonie
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: systemPrompt + "\n\nUser: " + message }] }
        ]
      });

      const aiText = response.text;

      // Save AI message
      db.prepare('INSERT INTO messages (id, conversationId, role, content) VALUES (?, ?, ?, ?)').run(randomUUID(), conversation.id, 'assistant', aiText);

      // Increment usage
      db.prepare('UPDATE users SET aiMessagesUsedToday = aiMessagesUsedToday + 1 WHERE id = ?').run(userId);

      res.json({ text: aiText });

    } catch (error) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: "AI Service Unavailable" });
    }
  });

  app.get("/api/chat/history", (req, res) => {
    const userId = req.query.userId as string;
    const conversation = db.prepare('SELECT * FROM conversations WHERE userId = ? ORDER BY createdAt DESC LIMIT 1').get(userId) as any;
    
    if (!conversation) return res.json([]);

    const messages = db.prepare('SELECT * FROM messages WHERE conversationId = ? ORDER BY timestamp ASC').all(conversation.id);
    res.json(messages);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
