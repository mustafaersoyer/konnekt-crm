import { eq } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { users, sessions } from "@konnekt/db";

export interface CreateUserData {
  name: string;
  email: string;
  passwordHash: string;
}

export function createAuthRepository(db: Database) {
  return {
    async findUserByEmail(email: string) {
      const [row] = await db
        .select()
        .from(users)
        .where(eq(users.email, email.toLowerCase()));
      return row ?? null;
    },

    async findUserById(id: string) {
      const [row] = await db.select().from(users).where(eq(users.id, id));
      return row ?? null;
    },

    async createUser(data: CreateUserData) {
      const [row] = await db
        .insert(users)
        .values({
          name: data.name,
          email: data.email.toLowerCase(),
          passwordHash: data.passwordHash,
        })
        .returning();
      return row!;
    },

    async updatePassword(userId: string, hashedPassword: string) {
      const [row] = await db
        .update(users)
        .set({ passwordHash: hashedPassword, updatedAt: new Date() })
        .where(eq(users.id, userId))
        .returning();
      return row ?? null;
    },

    async createSession(userId: string, token: string, expiresAt: Date) {
      const [row] = await db
        .insert(sessions)
        .values({
          userId,
          sessionToken: token,
          expiresAt,
        })
        .returning();
      return row!;
    },

    async findSessionByToken(token: string) {
      const [row] = await db
        .select()
        .from(sessions)
        .where(eq(sessions.sessionToken, token));
      return row ?? null;
    },

    async deleteSession(token: string) {
      await db.delete(sessions).where(eq(sessions.sessionToken, token));
    },

    async deleteAllSessions(userId: string) {
      await db.delete(sessions).where(eq(sessions.userId, userId));
    },
  };
}
