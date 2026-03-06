export const APP_NAME = "Relate";

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 50,
  MAX_PAGE_SIZE: 100,
} as const;

export const API_PREFIX = "/api/v1" as const;

export const API_KEY_PREFIX = {
  LIVE: "rel_live_",
  TEST: "rel_test_",
} as const;

export const RATE_LIMIT = {
  WINDOW_MS: 60_000,
  MAX_REQUESTS: 1_000,
  AUTH_MAX_REQUESTS: 30,
} as const;

export const CACHE_TTL = {
  SHORT: 30,
  MEDIUM: 300,
  LONG: 3600,
} as const;

export const RABBITMQ_EXCHANGES = {
  EVENTS: "events.exchange",
  AUTOMATION: "automation.exchange",
} as const;

export const RABBITMQ_QUEUES = {
  EMAIL: "email.queue",
  WEBHOOK: "webhook.queue",
  AUTOMATION: "automation.queue",
  ANALYTICS: "analytics.queue",
  IMPORT: "import.queue",
  CLEANUP: "cleanup.queue",
} as const;

export const FILE_UPLOAD = {
  MAX_SIZE_MB: 10,
  ALLOWED_IMAGE_TYPES: [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
  ] as const,
  ALLOWED_DOCUMENT_TYPES: [
    "application/pdf",
    "text/csv",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ] as const,
} as const;
