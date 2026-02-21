import { Database } from 'better-sqlite3';
import DatabaseConstructor from 'better-sqlite3';

let db: Database;

try {
  db = new DatabaseConstructor('app.db');
  db.pragma('journal_mode = WAL');
  
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      displayName TEXT,
      photoURL TEXT,
      isPremium BOOLEAN DEFAULT 0,
      maxHabits INTEGER DEFAULT 5,
      dailyAIMessages INTEGER DEFAULT 5,
      aiMessagesUsedToday INTEGER DEFAULT 0,
      lastResetDate TEXT,
      xp INTEGER DEFAULT 0,
      level INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ... (Habits table remains same)

  // Habit Logs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS habit_logs (
      id TEXT PRIMARY KEY,
      habitId TEXT,
      date TEXT,
      completed BOOLEAN DEFAULT 0,
      completedAt DATETIME,
      note TEXT, -- Journal entry for this completion
      mood TEXT, -- 'happy', 'neutral', 'sad', etc.
      FOREIGN KEY(habitId) REFERENCES habits(id)
    )
  `);

  // Badges System
  db.exec(`
    CREATE TABLE IF NOT EXISTS badges (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE, -- e.g., 'STREAK_7'
      name TEXT,
      description TEXT,
      icon TEXT,
      xpReward INTEGER
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS user_badges (
      userId TEXT,
      badgeId TEXT,
      earnedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY(userId, badgeId),
      FOREIGN KEY(userId) REFERENCES users(id),
      FOREIGN KEY(badgeId) REFERENCES badges(id)
    )
  `);

  // ... (Conversations & Messages remain same)

  // Migrations
  try { db.prepare("ALTER TABLE users ADD COLUMN xp INTEGER DEFAULT 0").run(); } catch (e) {}
  try { db.prepare("ALTER TABLE users ADD COLUMN level INTEGER DEFAULT 1").run(); } catch (e) {}
  try { db.prepare("ALTER TABLE habit_logs ADD COLUMN note TEXT").run(); } catch (e) {}
  try { db.prepare("ALTER TABLE habit_logs ADD COLUMN mood TEXT").run(); } catch (e) {}

  // Seed Badges
  const badges = [
    { id: '1', code: 'FIRST_STEP', name: 'First Step', description: 'Complete your first habit', icon: '🌱', xpReward: 50 },
    { id: '2', code: 'STREAK_3', name: 'Consistency is Key', description: 'Reach a 3-day streak', icon: '🔥', xpReward: 100 },
    { id: '3', code: 'STREAK_7', name: 'Unstoppable', description: 'Reach a 7-day streak', icon: '🚀', xpReward: 300 },
    { id: '4', code: 'EARLY_BIRD', name: 'Early Bird', description: 'Complete a habit before 8 AM', icon: '🌅', xpReward: 150 },
    { id: '5', code: 'NIGHT_OWL', name: 'Night Owl', description: 'Complete a habit after 10 PM', icon: '🦉', xpReward: 150 },
    { id: '6', code: 'WEEKEND_WARRIOR', name: 'Weekend Warrior', description: 'Complete habits on Saturday and Sunday', icon: '⚔️', xpReward: 200 },
  ];

  const insertBadge = db.prepare('INSERT OR IGNORE INTO badges (id, code, name, description, icon, xpReward) VALUES (?, ?, ?, ?, ?, ?)');
  badges.forEach(b => insertBadge.run(b.id, b.code, b.name, b.description, b.icon, b.xpReward));


  console.log('Database initialized successfully');
} catch (error) {
  console.error('Failed to initialize database:', error);
}

export default db!;
