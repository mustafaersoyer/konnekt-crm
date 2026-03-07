export interface WorkspaceContext {
  workspaceId: string;
  userId: string;
  role: UserRole;
}

export type UserRole = "owner" | "admin" | "member" | "viewer";

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface CursorPaginationParams {
  cursor?: string;
  limit?: number;
}

export interface CursorPaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface ApiErrorResponse {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  requestId?: string;
}

export type EntityType =
  | "contact"
  | "company"
  | "deal"
  | "task"
  | "ticket"
  | "activity";

export type DealStageType = "open" | "won" | "lost";

export type TaskStatus = "todo" | "in_progress" | "done" | "cancelled";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export type TicketStatus = "open" | "in_progress" | "waiting" | "resolved" | "closed";

export type TicketPriority = "low" | "medium" | "high" | "urgent";

export type ActivityType =
  | "note"
  | "email_sent"
  | "email_received"
  | "call"
  | "meeting"
  | "task_created"
  | "task_completed"
  | "deal_created"
  | "deal_stage_changed"
  | "deal_won"
  | "deal_lost";
