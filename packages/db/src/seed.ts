import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { eq } from "drizzle-orm";
import { createHash } from "node:crypto";
import * as schema from "./schema/index";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL environment variable is required");
  process.exit(1);
}

const DEMO_WORKSPACE_SLUG = "demo-workspace";

function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

async function seed() {
  const pool = new pg.Pool({ connectionString: DATABASE_URL });
  const db = drizzle(pool, { schema });

  const [existing] = await db
    .select()
    .from(schema.workspaces)
    .where(eq(schema.workspaces.slug, DEMO_WORKSPACE_SLUG))
    .limit(1);

  if (existing) {
    console.log("Demo workspace already exists — skipping seed.");
    await pool.end();
    return;
  }

  console.log("Seeding demo data…");

  // --- User ---
  const [user] = await db
    .insert(schema.users)
    .values({
      email: "demo@konnekt.dev",
      name: "Demo User",
      passwordHash: hashPassword("demo1234"),
      isActive: true,
    })
    .returning();

  const userId = user!.id;

  // --- Workspace ---
  const [workspace] = await db
    .insert(schema.workspaces)
    .values({
      name: "Demo Workspace",
      slug: DEMO_WORKSPACE_SLUG,
      timezone: "UTC",
      defaultCurrency: "USD",
      createdBy: userId,
    })
    .returning();

  const workspaceId = workspace!.id;

  // --- Workspace Member (owner) ---
  await db.insert(schema.workspaceMembers).values({
    workspaceId,
    userId,
    role: "owner",
  });

  // --- Pipeline + Stages ---
  const [pipeline] = await db
    .insert(schema.pipelines)
    .values({
      workspaceId,
      name: "Sales Pipeline",
      isDefault: true,
    })
    .returning();

  const pipelineId = pipeline!.id;

  const stageDefinitions = [
    { name: "Lead", color: "#6B7280", probability: 10, position: 0 },
    { name: "Qualified", color: "#3B82F6", probability: 30, position: 1 },
    { name: "Proposal", color: "#F59E0B", probability: 60, position: 2 },
    { name: "Negotiation", color: "#8B5CF6", probability: 80, position: 3 },
    { name: "Closed Won", color: "#10B981", probability: 100, position: 4, isWon: true },
  ];

  const stages = await db
    .insert(schema.pipelineStages)
    .values(
      stageDefinitions.map((s) => ({
        pipelineId,
        name: s.name,
        color: s.color,
        probability: s.probability,
        position: s.position,
        isWon: s.isWon ?? false,
        isLost: false,
      })),
    )
    .returning();

  // --- Contacts ---
  const contactData = [
    { firstName: "Alice", lastName: "Johnson", email: "alice.johnson@example.com", phone: "+1-555-0101", title: "VP of Sales", source: "website" },
    { firstName: "Bob", lastName: "Williams", email: "bob.williams@example.com", phone: "+1-555-0102", title: "CTO", source: "referral" },
    { firstName: "Carol", lastName: "Davis", email: "carol.davis@example.com", phone: "+1-555-0103", title: "Product Manager", source: "linkedin" },
    { firstName: "Daniel", lastName: "Martinez", email: "daniel.martinez@example.com", phone: "+1-555-0104", title: "CEO", source: "conference" },
    { firstName: "Emily", lastName: "Garcia", email: "emily.garcia@example.com", phone: "+1-555-0105", title: "Head of Marketing", source: "website" },
    { firstName: "Frank", lastName: "Brown", email: "frank.brown@example.com", phone: "+1-555-0106", title: "Engineering Lead", source: "referral" },
    { firstName: "Grace", lastName: "Wilson", email: "grace.wilson@example.com", phone: "+1-555-0107", title: "CFO", source: "linkedin" },
    { firstName: "Henry", lastName: "Anderson", email: "henry.anderson@example.com", phone: "+1-555-0108", title: "Director of Ops", source: "cold-email" },
    { firstName: "Irene", lastName: "Thomas", email: "irene.thomas@example.com", phone: "+1-555-0109", title: "Account Executive", source: "website" },
    { firstName: "Jack", lastName: "Taylor", email: "jack.taylor@example.com", phone: "+1-555-0110", title: "Solutions Architect", source: "referral" },
    { firstName: "Karen", lastName: "Moore", email: "karen.moore@example.com", phone: "+1-555-0111", title: "VP of Engineering", source: "conference" },
    { firstName: "Leo", lastName: "Jackson", email: "leo.jackson@example.com", phone: "+1-555-0112", title: "Founder", source: "website" },
    { firstName: "Maria", lastName: "White", email: "maria.white@example.com", phone: "+1-555-0113", title: "Head of Design", source: "linkedin" },
    { firstName: "Nathan", lastName: "Harris", email: "nathan.harris@example.com", phone: "+1-555-0114", title: "Sales Manager", source: "referral" },
    { firstName: "Olivia", lastName: "Clark", email: "olivia.clark@example.com", phone: "+1-555-0115", title: "COO", source: "conference" },
    { firstName: "Paul", lastName: "Lewis", email: "paul.lewis@example.com", phone: "+1-555-0116", title: "Data Analyst", source: "website" },
    { firstName: "Quinn", lastName: "Robinson", email: "quinn.robinson@example.com", phone: "+1-555-0117", title: "DevOps Engineer", source: "linkedin" },
    { firstName: "Rachel", lastName: "Walker", email: "rachel.walker@example.com", phone: "+1-555-0118", title: "UX Researcher", source: "referral" },
    { firstName: "Steve", lastName: "Hall", email: "steve.hall@example.com", phone: "+1-555-0119", title: "Business Dev", source: "cold-email" },
    { firstName: "Tina", lastName: "Allen", email: "tina.allen@example.com", phone: "+1-555-0120", title: "Support Lead", source: "website" },
  ];

  const contacts = await db
    .insert(schema.contacts)
    .values(
      contactData.map((c) => ({
        workspaceId,
        firstName: c.firstName,
        lastName: c.lastName,
        email: c.email,
        phone: c.phone,
        title: c.title,
        source: c.source,
        ownerId: userId,
        customFields: {},
      })),
    )
    .returning();

  // --- Companies ---
  const companyData = [
    { name: "Acme Corp", domain: "acme.example.com", industry: "Technology", size: "51-200" },
    { name: "Globex Inc", domain: "globex.example.com", industry: "Manufacturing", size: "201-500" },
    { name: "Initech", domain: "initech.example.com", industry: "Software", size: "11-50" },
    { name: "Umbrella Corp", domain: "umbrella.example.com", industry: "Biotech", size: "501-1000" },
    { name: "Wayne Industries", domain: "wayne.example.com", industry: "Conglomerate", size: "1000+" },
    { name: "Stark Labs", domain: "stark.example.com", industry: "R&D", size: "201-500" },
    { name: "Cyberdyne Systems", domain: "cyberdyne.example.com", industry: "AI", size: "51-200" },
    { name: "Oscorp", domain: "oscorp.example.com", industry: "Science", size: "201-500" },
    { name: "Massive Dynamic", domain: "massive.example.com", industry: "Technology", size: "501-1000" },
    { name: "Pied Piper", domain: "piedpiper.example.com", industry: "Software", size: "1-10" },
  ];

  const companies = await db
    .insert(schema.companies)
    .values(
      companyData.map((c) => ({
        workspaceId,
        name: c.name,
        domain: c.domain,
        industry: c.industry,
        size: c.size,
        ownerId: userId,
        customFields: {},
      })),
    )
    .returning();

  // --- Link first contacts to companies ---
  const contactCompanyPairs = contacts.slice(0, 10).map((c, i) => ({
    contactId: c.id,
    companyId: companies[i % companies.length]!.id,
    isPrimary: true,
  }));

  await db.insert(schema.contactCompanies).values(contactCompanyPairs);

  // --- Deals ---
  const dealData = [
    { title: "Acme Enterprise License", value: "45000", stageIdx: 0, contactIdx: 0, companyIdx: 0 },
    { title: "Globex Platform Migration", value: "120000", stageIdx: 1, contactIdx: 1, companyIdx: 1 },
    { title: "Initech SaaS Subscription", value: "18000", stageIdx: 2, contactIdx: 2, companyIdx: 2 },
    { title: "Umbrella API Integration", value: "75000", stageIdx: 3, contactIdx: 3, companyIdx: 3 },
    { title: "Wayne Security Audit", value: "200000", stageIdx: 4, contactIdx: 4, companyIdx: 4 },
    { title: "Stark R&D Partnership", value: "350000", stageIdx: 1, contactIdx: 5, companyIdx: 5 },
    { title: "Cyberdyne ML Consulting", value: "60000", stageIdx: 0, contactIdx: 6, companyIdx: 6 },
    { title: "Oscorp Data Pipeline", value: "90000", stageIdx: 2, contactIdx: 7, companyIdx: 7 },
    { title: "Massive Dynamic Cloud", value: "150000", stageIdx: 3, contactIdx: 8, companyIdx: 8 },
    { title: "Pied Piper Compression", value: "25000", stageIdx: 0, contactIdx: 9, companyIdx: 9 },
    { title: "Acme Support Tier Upgrade", value: "12000", stageIdx: 1, contactIdx: 0, companyIdx: 0 },
    { title: "Globex Training Package", value: "8000", stageIdx: 4, contactIdx: 1, companyIdx: 1 },
    { title: "Initech Custom Dev", value: "55000", stageIdx: 2, contactIdx: 2, companyIdx: 2 },
    { title: "Umbrella Compliance Review", value: "40000", stageIdx: 0, contactIdx: 3, companyIdx: 3 },
    { title: "Wayne Fleet Management", value: "180000", stageIdx: 3, contactIdx: 4, companyIdx: 4 },
  ];

  const deals = await db
    .insert(schema.deals)
    .values(
      dealData.map((d, i) => ({
        workspaceId,
        pipelineId,
        stageId: stages[d.stageIdx]!.id,
        title: d.title,
        value: d.value,
        currency: "USD",
        probability: stageDefinitions[d.stageIdx]!.probability,
        position: i,
        contactId: contacts[d.contactIdx]!.id,
        companyId: companies[d.companyIdx]!.id,
        ownerId: userId,
        customFields: {},
      })),
    )
    .returning();

  // --- Tasks ---
  const taskData: Array<{
    title: string;
    status: "todo" | "in_progress" | "done" | "cancelled";
    priority: "low" | "medium" | "high" | "urgent";
    contactIdx: number | null;
    dealIdx: number | null;
  }> = [
    { title: "Follow up with Alice on Acme deal", status: "todo", priority: "high", contactIdx: 0, dealIdx: 0 },
    { title: "Prepare proposal for Globex migration", status: "in_progress", priority: "urgent", contactIdx: 1, dealIdx: 1 },
    { title: "Review Initech contract terms", status: "todo", priority: "medium", contactIdx: 2, dealIdx: 2 },
    { title: "Schedule demo with Umbrella team", status: "done", priority: "high", contactIdx: 3, dealIdx: 3 },
    { title: "Send pricing update to Wayne Industries", status: "todo", priority: "urgent", contactIdx: 4, dealIdx: 4 },
    { title: "Research Stark Labs requirements", status: "in_progress", priority: "medium", contactIdx: 5, dealIdx: 5 },
    { title: "Update CRM data for Cyberdyne", status: "todo", priority: "low", contactIdx: 6, dealIdx: 6 },
    { title: "Prepare quarterly pipeline report", status: "todo", priority: "medium", contactIdx: null, dealIdx: null },
    { title: "Onboard new sales rep", status: "cancelled", priority: "low", contactIdx: null, dealIdx: null },
    { title: "Create email sequence for leads", status: "in_progress", priority: "high", contactIdx: null, dealIdx: null },
  ];

  await db.insert(schema.tasks).values(
    taskData.map((t) => ({
      workspaceId,
      title: t.title,
      status: t.status,
      priority: t.priority,
      assigneeId: userId,
      contactId: t.contactIdx !== null ? contacts[t.contactIdx]!.id : null,
      dealId: t.dealIdx !== null ? deals[t.dealIdx]!.id : null,
      createdBy: userId,
    })),
  );

  // --- Tickets ---
  const ticketData: Array<{
    subject: string;
    description: string;
    status: "open" | "in_progress" | "waiting" | "resolved" | "closed";
    priority: "low" | "medium" | "high" | "urgent";
    contactIdx: number;
    companyIdx: number;
  }> = [
    { subject: "Login issue on production", description: "User cannot authenticate via SSO", status: "open", priority: "urgent", contactIdx: 10, companyIdx: 0 },
    { subject: "API rate limit exceeded", description: "Getting 429 errors on bulk import endpoint", status: "in_progress", priority: "high", contactIdx: 11, companyIdx: 1 },
    { subject: "Invoice discrepancy", description: "March invoice shows wrong subscription tier", status: "waiting", priority: "medium", contactIdx: 12, companyIdx: 2 },
    { subject: "Feature request: dark mode", description: "Multiple users have requested dark mode support", status: "open", priority: "low", contactIdx: 13, companyIdx: 3 },
    { subject: "Data export incomplete", description: "CSV export is missing custom field columns", status: "resolved", priority: "high", contactIdx: 14, companyIdx: 4 },
    { subject: "Webhook delivery failures", description: "Webhooks intermittently failing with timeout", status: "in_progress", priority: "urgent", contactIdx: 15, companyIdx: 5 },
    { subject: "Dashboard loading slow", description: "Analytics dashboard takes 10s+ to load", status: "open", priority: "medium", contactIdx: 16, companyIdx: 6 },
    { subject: "Email template rendering bug", description: "Variables not replaced in HTML templates", status: "closed", priority: "high", contactIdx: 17, companyIdx: 7 },
  ];

  await db.insert(schema.tickets).values(
    ticketData.map((t) => ({
      workspaceId,
      subject: t.subject,
      description: t.description,
      status: t.status,
      priority: t.priority,
      contactId: contacts[t.contactIdx]!.id,
      companyId: companies[t.companyIdx]!.id,
      assigneeId: userId,
      customFields: {},
    })),
  );

  // --- Activities ---
  const activityData: Array<{
    type: "note" | "call" | "email" | "meeting" | "task";
    title: string;
    body: string;
    contactIdx: number;
    dealIdx: number | null;
  }> = [
    { type: "note", title: "Initial call notes", body: "Alice interested in enterprise tier. Follow up next week.", contactIdx: 0, dealIdx: 0 },
    { type: "call", title: "Discovery call with Bob", body: "30-min call. Discussed migration timeline and budget.", contactIdx: 1, dealIdx: 1 },
    { type: "email", title: "Proposal sent to Carol", body: "Sent SaaS subscription proposal with annual pricing.", contactIdx: 2, dealIdx: 2 },
    { type: "meeting", title: "Onsite visit to Umbrella", body: "Met with Daniel and team. API integration scope confirmed.", contactIdx: 3, dealIdx: 3 },
    { type: "note", title: "Competitive intel", body: "Wayne Industries also evaluating two other vendors.", contactIdx: 4, dealIdx: 4 },
  ];

  await db.insert(schema.activities).values(
    activityData.map((a) => ({
      workspaceId,
      type: a.type,
      title: a.title,
      body: a.body,
      metadata: {},
      contactId: contacts[a.contactIdx]!.id,
      dealId: a.dealIdx !== null ? deals[a.dealIdx]!.id : null,
      createdBy: userId,
    })),
  );

  // --- Email Templates ---
  await db.insert(schema.emailTemplates).values([
    {
      workspaceId,
      name: "Welcome Email",
      subject: "Welcome to {{company_name}}!",
      bodyHtml: "<h1>Welcome, {{first_name}}!</h1><p>We're excited to have you on board.</p>",
      bodyText: "Welcome, {{first_name}}! We're excited to have you on board.",
      variables: ["first_name", "company_name"],
      createdBy: userId,
    },
    {
      workspaceId,
      name: "Follow-up After Demo",
      subject: "Great meeting you, {{first_name}}!",
      bodyHtml: "<p>Hi {{first_name}},</p><p>Thanks for your time today. Here's a summary of what we discussed…</p>",
      bodyText: "Hi {{first_name}}, Thanks for your time today. Here's a summary of what we discussed…",
      variables: ["first_name"],
      createdBy: userId,
    },
  ]);

  // --- Automation ---
  await db.insert(schema.automations).values({
    workspaceId,
    name: "Create task when deal moves to Negotiation",
    description: "Automatically creates a follow-up task when a deal enters the Negotiation stage",
    isActive: true,
    triggerType: "deal.stage_changed",
    triggerConfig: { toStage: stages[3]!.id },
    conditions: [],
    actions: [
      {
        type: "create_task",
        config: {
          title: "Follow up on {{deal.title}}",
          priority: "high",
          assignTo: "deal_owner",
        },
      },
    ],
    createdBy: userId,
  });

  console.log("Seed complete!");
  console.log("  - 1 workspace (Demo Workspace)");
  console.log("  - 1 user (demo@konnekt.dev / demo1234)");
  console.log("  - 1 pipeline with 5 stages");
  console.log("  - 20 contacts");
  console.log("  - 10 companies");
  console.log("  - 15 deals");
  console.log("  - 10 tasks");
  console.log("  - 8 tickets");
  console.log("  - 5 activities");
  console.log("  - 2 email templates");
  console.log("  - 1 automation");

  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
