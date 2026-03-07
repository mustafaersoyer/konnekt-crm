import { scryptSync, randomBytes, timingSafeEqual } from "crypto";
import { ConflictError, NotFoundError, UnauthorizedError } from "../../lib/errors";
import type {
  RegisterInput,
  LoginInput,
  ResetPasswordInput,
  ChangePasswordInput,
} from "@konnekt/validators";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const hashBuffer = Buffer.from(hash, "hex");
  const keyBuffer = scryptSync(password, salt, 64);
  return timingSafeEqual(hashBuffer, keyBuffer);
}

function generateToken(): string {
  return randomBytes(32).toString("hex");
}

const SESSION_EXPIRY_HOURS = 24 * 7; // 7 days
const RESET_TOKEN_EXPIRY_HOURS = 1;

export function createAuthService(
  authRepo: ReturnType<typeof import("./auth.repository").createAuthRepository>,
  workspaceService: { create: (userId: string, data: { name: string }) => Promise<{ id: string }> },
) {
  return {
    async register(data: RegisterInput) {
      const existing = await authRepo.findUserByEmail(data.email);
      if (existing) {
        throw new ConflictError("Email already registered");
      }

      const passwordHash = hashPassword(data.password);
      const user = await authRepo.createUser({
        name: data.name,
        email: data.email,
        passwordHash,
      });

      const defaultWorkspaceName = `${data.name}'s Workspace`;
      await workspaceService.create(user.id, { name: defaultWorkspaceName });

      const token = generateToken();
      const expiresAt = new Date(Date.now() + SESSION_EXPIRY_HOURS * 60 * 60 * 1000);
      await authRepo.createSession(user.id, token, expiresAt);

      return {
        user: { id: user.id, email: user.email, name: user.name },
        token,
        expiresAt: expiresAt.toISOString(),
      };
    },

    async login(data: LoginInput) {
      const user = await authRepo.findUserByEmail(data.email);
      if (!user) {
        throw new UnauthorizedError("Invalid email or password");
      }

      if (!user.passwordHash) {
        throw new UnauthorizedError("Invalid email or password");
      }

      if (!verifyPassword(data.password, user.passwordHash)) {
        throw new UnauthorizedError("Invalid email or password");
      }

      const token = generateToken();
      const expiresAt = new Date(Date.now() + SESSION_EXPIRY_HOURS * 60 * 60 * 1000);
      await authRepo.createSession(user.id, token, expiresAt);

      return {
        user: { id: user.id, email: user.email, name: user.name },
        token,
        expiresAt: expiresAt.toISOString(),
      };
    },

    async logout(token: string) {
      await authRepo.deleteSession(token);
    },

    async forgotPassword(email: string) {
      const user = await authRepo.findUserByEmail(email);
      if (!user) {
        return { message: "If the email exists, a reset link will be sent" };
      }

      const token = generateToken();
      const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);
      await authRepo.createSession(user.id, token, expiresAt);

      if (process.env.NODE_ENV === "development") {
        return { message: "Reset token (dev only)", token };
      }

      return { message: "If the email exists, a reset link will be sent" };
    },

    async resetPassword(data: ResetPasswordInput) {
      const session = await authRepo.findSessionByToken(data.token);
      if (!session || session.expiresAt < new Date()) {
        throw new UnauthorizedError("Invalid or expired reset token");
      }

      const passwordHash = hashPassword(data.password);
      await authRepo.updatePassword(session.userId, passwordHash);
      await authRepo.deleteSession(data.token);

      return { message: "Password reset successfully" };
    },

    async getProfile(userId: string) {
      const user = await authRepo.findUserById(userId);
      if (!user) {
        throw new NotFoundError("User", userId);
      }
      return { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl };
    },

    async changePassword(userId: string, data: ChangePasswordInput) {
      const user = await authRepo.findUserById(userId);
      if (!user?.passwordHash) {
        throw new NotFoundError("User", userId);
      }

      if (!verifyPassword(data.currentPassword, user.passwordHash)) {
        throw new UnauthorizedError("Current password is incorrect");
      }

      const passwordHash = hashPassword(data.newPassword);
      await authRepo.updatePassword(userId, passwordHash);

      return { message: "Password changed successfully" };
    },
  };
}
