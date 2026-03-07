import { and, eq } from "drizzle-orm";
import type { Database } from "@konnekt/db";
import { workspaces, workspaceMembers } from "@konnekt/db";

type MemberRole = "owner" | "admin" | "member" | "viewer";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100) || "workspace";
}

function uniqueSlug(base: string, existing: string[]): string {
  let slug = base;
  let i = 1;
  while (existing.includes(slug)) {
    slug = `${base}-${i}`;
    i++;
  }
  return slug;
}

export function createWorkspaceRepository(db: Database) {
  return {
    async findAll(userId: string) {
      return db
        .select({
          id: workspaces.id,
          name: workspaces.name,
          slug: workspaces.slug,
          logoUrl: workspaces.logoUrl,
          timezone: workspaces.timezone,
          defaultCurrency: workspaces.defaultCurrency,
          createdBy: workspaces.createdBy,
          createdAt: workspaces.createdAt,
          updatedAt: workspaces.updatedAt,
        })
        .from(workspaces)
        .innerJoin(workspaceMembers, eq(workspaceMembers.workspaceId, workspaces.id))
        .where(eq(workspaceMembers.userId, userId));
    },

    async findById(id: string) {
      const [row] = await db.select().from(workspaces).where(eq(workspaces.id, id));
      return row ?? null;
    },

    async create(data: { name: string; slug?: string; timezone?: string; defaultCurrency?: string }, ownerId: string) {
      const existingSlugs = await db.select({ slug: workspaces.slug }).from(workspaces);
      const baseSlug = slugify(data.name);
      const slug = data.slug
        ? uniqueSlug(slugify(data.slug), existingSlugs.map((r) => r.slug))
        : uniqueSlug(baseSlug, existingSlugs.map((r) => r.slug));

      const [workspace] = await db
        .insert(workspaces)
        .values({
          name: data.name,
          slug,
          timezone: data.timezone ?? "UTC",
          defaultCurrency: data.defaultCurrency ?? "EUR",
          createdBy: ownerId,
        })
        .returning();

      if (!workspace) throw new Error("Failed to create workspace");

      await db.insert(workspaceMembers).values({
        workspaceId: workspace.id,
        userId: ownerId,
        role: "owner",
        invitedBy: null,
      });

      return workspace;
    },

    async update(
      id: string,
      data: { name?: string; timezone?: string; defaultCurrency?: string },
    ) {
      const [row] = await db
        .update(workspaces)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(workspaces.id, id))
        .returning();
      return row ?? null;
    },

    async delete(id: string) {
      await db.delete(workspaces).where(eq(workspaces.id, id));
    },

    async findMembers(workspaceId: string) {
      return db
        .select({
          id: workspaceMembers.id,
          workspaceId: workspaceMembers.workspaceId,
          userId: workspaceMembers.userId,
          role: workspaceMembers.role,
          invitedBy: workspaceMembers.invitedBy,
          joinedAt: workspaceMembers.joinedAt,
        })
        .from(workspaceMembers)
        .where(eq(workspaceMembers.workspaceId, workspaceId));
    },

    async addMember(workspaceId: string, userId: string, role: MemberRole, invitedBy?: string) {
      const [row] = await db
        .insert(workspaceMembers)
        .values({
          workspaceId,
          userId,
          role,
          invitedBy: invitedBy ?? null,
        })
        .returning();
      return row!;
    },

    async updateMemberRole(workspaceId: string, userId: string, role: MemberRole) {
      const [row] = await db
        .update(workspaceMembers)
        .set({ role })
        .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId)))
        .returning();
      return row ?? null;
    },

    async removeMember(workspaceId: string, userId: string) {
      await db
        .delete(workspaceMembers)
        .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId)));
    },

    async findMemberByUserId(workspaceId: string, userId: string) {
      const [row] = await db
        .select()
        .from(workspaceMembers)
        .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, userId)));
      return row ?? null;
    },
  };
}
