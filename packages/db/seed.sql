-- Relate CRM — Seed Data
-- Requires: user 00..01, workspace 00..10, member 00..20

DO $$
DECLARE
  ws_id  uuid := '00000000-0000-0000-0000-000000000010';
  usr_id uuid := '00000000-0000-0000-0000-000000000001';

  -- company ids
  c_acme    uuid := gen_random_uuid();
  c_globex  uuid := gen_random_uuid();
  c_initech uuid := gen_random_uuid();
  c_stark   uuid := gen_random_uuid();
  c_wayne   uuid := gen_random_uuid();
  c_umbrella uuid := gen_random_uuid();
  c_cyberdyne uuid := gen_random_uuid();
  c_oscorp  uuid := gen_random_uuid();

  -- contact ids
  ct_john   uuid := gen_random_uuid();
  ct_jane   uuid := gen_random_uuid();
  ct_bob    uuid := gen_random_uuid();
  ct_alice  uuid := gen_random_uuid();
  ct_carlos uuid := gen_random_uuid();
  ct_emma   uuid := gen_random_uuid();
  ct_mike   uuid := gen_random_uuid();
  ct_sarah  uuid := gen_random_uuid();
  ct_david  uuid := gen_random_uuid();
  ct_lisa   uuid := gen_random_uuid();
  ct_tom    uuid := gen_random_uuid();
  ct_nina   uuid := gen_random_uuid();
  ct_james  uuid := gen_random_uuid();
  ct_olivia uuid := gen_random_uuid();
  ct_henry  uuid := gen_random_uuid();

  -- pipeline & stages
  pip_id     uuid := gen_random_uuid();
  stg_lead   uuid := gen_random_uuid();
  stg_qual   uuid := gen_random_uuid();
  stg_prop   uuid := gen_random_uuid();
  stg_nego   uuid := gen_random_uuid();
  stg_won    uuid := gen_random_uuid();
  stg_lost   uuid := gen_random_uuid();

  -- deal ids
  d1 uuid := gen_random_uuid();
  d2 uuid := gen_random_uuid();
  d3 uuid := gen_random_uuid();
  d4 uuid := gen_random_uuid();
  d5 uuid := gen_random_uuid();
  d6 uuid := gen_random_uuid();
  d7 uuid := gen_random_uuid();
  d8 uuid := gen_random_uuid();
  d9 uuid := gen_random_uuid();
  d10 uuid := gen_random_uuid();

BEGIN

-- ═══════════════════════════════════════════
-- COMPANIES
-- ═══════════════════════════════════════════
INSERT INTO companies (id, workspace_id, name, domain, industry, size, phone, tags, custom_fields) VALUES
  (c_acme,     ws_id, 'Acme Corporation',     'acme.com',      'Technology',    '51-200',  '+1-555-0100', ARRAY['enterprise','tech'], '{}'),
  (c_globex,   ws_id, 'Globex International', 'globex.io',     'Finance',       '201-500', '+1-555-0200', ARRAY['enterprise','finance'], '{}'),
  (c_initech,  ws_id, 'Initech Solutions',    'initech.dev',   'SaaS',          '11-50',   '+1-555-0300', ARRAY['startup','saas'], '{}'),
  (c_stark,    ws_id, 'Stark Industries',     'stark.tech',    'Manufacturing', '1001-5000', '+1-555-0400', ARRAY['enterprise','manufacturing'], '{}'),
  (c_wayne,    ws_id, 'Wayne Enterprises',    'wayne.co',      'Conglomerate',  '5001+',   '+1-555-0500', ARRAY['enterprise'], '{}'),
  (c_umbrella, ws_id, 'Umbrella Labs',        'umbrella.bio',  'Biotech',       '201-500', '+1-555-0600', ARRAY['biotech','research'], '{}'),
  (c_cyberdyne, ws_id, 'Cyberdyne Systems',   'cyberdyne.ai',  'AI/ML',         '51-200',  '+1-555-0700', ARRAY['tech','ai'], '{}'),
  (c_oscorp,   ws_id, 'Oscorp Technologies',  'oscorp.com',    'Healthcare',    '501-1000', '+1-555-0800', ARRAY['healthcare','enterprise'], '{}');

-- ═══════════════════════════════════════════
-- CONTACTS
-- ═══════════════════════════════════════════
INSERT INTO contacts (id, workspace_id, first_name, last_name, email, phone, title, source, tags, custom_fields, owner_id) VALUES
  (ct_john,   ws_id, 'John',    'Mitchell',  'john@acme.com',        '+1-555-1001', 'CTO',              'website',  ARRAY['decision-maker'], '{}', usr_id),
  (ct_jane,   ws_id, 'Jane',    'Cooper',    'jane@globex.io',       '+1-555-1002', 'VP of Sales',      'referral', ARRAY['decision-maker','vip'], '{}', usr_id),
  (ct_bob,    ws_id, 'Bob',     'Williams',  'bob@initech.dev',      '+1-555-1003', 'CEO',              'linkedin', ARRAY['founder'], '{}', usr_id),
  (ct_alice,  ws_id, 'Alice',   'Johnson',   'alice@stark.tech',     '+1-555-1004', 'Head of Product',  'website',  ARRAY['product'], '{}', usr_id),
  (ct_carlos, ws_id, 'Carlos',  'Rivera',    'carlos@wayne.co',      '+1-555-1005', 'Procurement Lead', 'cold-outbound', ARRAY['procurement'], '{}', usr_id),
  (ct_emma,   ws_id, 'Emma',    'Chen',      'emma@umbrella.bio',    '+1-555-1006', 'Research Director','conference', ARRAY['research'], '{}', usr_id),
  (ct_mike,   ws_id, 'Mike',    'Thompson',  'mike@cyberdyne.ai',    '+1-555-1007', 'Engineering Lead', 'website',  ARRAY['technical'], '{}', usr_id),
  (ct_sarah,  ws_id, 'Sarah',   'Davis',     'sarah@oscorp.com',     '+1-555-1008', 'CFO',              'referral', ARRAY['decision-maker','finance'], '{}', usr_id),
  (ct_david,  ws_id, 'David',   'Kim',       'david@acme.com',       '+1-555-1009', 'Engineering Manager','website', ARRAY['technical'], '{}', usr_id),
  (ct_lisa,   ws_id, 'Lisa',    'Anderson',  'lisa@globex.io',       '+1-555-1010', 'Operations Manager','linkedin', ARRAY['operations'], '{}', usr_id),
  (ct_tom,    ws_id, 'Tom',     'Baker',     'tom@initech.dev',      '+1-555-1011', 'CTO',              'website',  ARRAY['technical','decision-maker'], '{}', usr_id),
  (ct_nina,   ws_id, 'Nina',    'Patel',     'nina@stark.tech',      '+1-555-1012', 'VP Engineering',   'conference', ARRAY['technical','vip'], '{}', usr_id),
  (ct_james,  ws_id, 'James',   'Wilson',    'james@wayne.co',       '+1-555-1013', 'IT Director',      'referral', ARRAY['it'], '{}', usr_id),
  (ct_olivia, ws_id, 'Olivia',  'Martinez',  'olivia@umbrella.bio',  '+1-555-1014', 'Lab Manager',      'website',  ARRAY['research'], '{}', usr_id),
  (ct_henry,  ws_id, 'Henry',   'Taylor',    'henry@cyberdyne.ai',   '+1-555-1015', 'CEO',              'cold-outbound', ARRAY['decision-maker','founder'], '{}', usr_id);

-- link contacts to companies
INSERT INTO contact_companies (contact_id, company_id, is_primary) VALUES
  (ct_john,   c_acme,     true),
  (ct_david,  c_acme,     true),
  (ct_jane,   c_globex,   true),
  (ct_lisa,   c_globex,   true),
  (ct_bob,    c_initech,  true),
  (ct_tom,    c_initech,  true),
  (ct_alice,  c_stark,    true),
  (ct_nina,   c_stark,    true),
  (ct_carlos, c_wayne,    true),
  (ct_james,  c_wayne,    true),
  (ct_emma,   c_umbrella, true),
  (ct_olivia, c_umbrella, true),
  (ct_mike,   c_cyberdyne, true),
  (ct_henry,  c_cyberdyne, true),
  (ct_sarah,  c_oscorp,   true);

-- ═══════════════════════════════════════════
-- PIPELINE & STAGES
-- ═══════════════════════════════════════════
INSERT INTO pipelines (id, workspace_id, name, is_default) VALUES
  (pip_id, ws_id, 'Sales Pipeline', true);

INSERT INTO pipeline_stages (id, pipeline_id, name, color, probability, position, is_won, is_lost) VALUES
  (stg_lead, pip_id, 'Lead',         '#6B7280', 10, 0, false, false),
  (stg_qual, pip_id, 'Qualified',    '#3B82F6', 30, 1, false, false),
  (stg_prop, pip_id, 'Proposal',     '#8B5CF6', 60, 2, false, false),
  (stg_nego, pip_id, 'Negotiation',  '#F59E0B', 80, 3, false, false),
  (stg_won,  pip_id, 'Won',          '#10B981', 100, 4, true,  false),
  (stg_lost, pip_id, 'Lost',         '#EF4444', 0,   5, false, true);

-- ═══════════════════════════════════════════
-- DEALS
-- ═══════════════════════════════════════════
INSERT INTO deals (id, workspace_id, pipeline_id, stage_id, title, value, currency, expected_close, probability, position, contact_id, company_id, owner_id, won_at, lost_at, lost_reason, custom_fields, created_at) VALUES
  -- Won deals (various dates for revenue chart)
  (d1, ws_id, pip_id, stg_won, 'Acme Enterprise License',     45000.00, 'EUR', '2026-01-15', 100, 0, ct_john,   c_acme,     usr_id, NOW() - interval '60 days', NULL, NULL, '{}', NOW() - interval '75 days'),
  (d2, ws_id, pip_id, stg_won, 'Globex Annual Contract',      78000.00, 'EUR', '2026-02-01', 100, 1, ct_jane,   c_globex,   usr_id, NOW() - interval '35 days', NULL, NULL, '{}', NOW() - interval '50 days'),
  (d3, ws_id, pip_id, stg_won, 'Stark Pilot Program',         25000.00, 'EUR', '2026-02-20', 100, 2, ct_alice,  c_stark,    usr_id, NOW() - interval '15 days', NULL, NULL, '{}', NOW() - interval '30 days'),
  (d4, ws_id, pip_id, stg_won, 'Oscorp Integration Package',  32000.00, 'EUR', '2026-03-01', 100, 3, ct_sarah,  c_oscorp,   usr_id, NOW() - interval '6 days',  NULL, NULL, '{}', NOW() - interval '20 days'),

  -- Lost deals
  (d5, ws_id, pip_id, stg_lost, 'Wayne Corp RFP',             120000.00, 'EUR', '2026-02-15', 0, 0, ct_carlos, c_wayne,    usr_id, NULL, NOW() - interval '20 days', 'Went with competitor', '{}', NOW() - interval '45 days'),
  (d6, ws_id, pip_id, stg_lost, 'Umbrella Research Tools',     18000.00, 'EUR', '2026-02-28', 0, 1, ct_emma,   c_umbrella, usr_id, NULL, NOW() - interval '10 days', 'Budget cut', '{}', NOW() - interval '40 days'),

  -- Active deals in various stages
  (d7,  ws_id, pip_id, stg_lead, 'Cyberdyne AI Platform',      55000.00, 'EUR', '2026-04-15', 10, 0, ct_henry,  c_cyberdyne, usr_id, NULL, NULL, NULL, '{}', NOW() - interval '5 days'),
  (d8,  ws_id, pip_id, stg_qual, 'Initech SaaS Migration',     35000.00, 'EUR', '2026-04-01', 30, 0, ct_bob,    c_initech,  usr_id, NULL, NULL, NULL, '{}', NOW() - interval '12 days'),
  (d9,  ws_id, pip_id, stg_prop, 'Globex Expansion Deal',      92000.00, 'EUR', '2026-04-20', 60, 0, ct_lisa,   c_globex,   usr_id, NULL, NULL, NULL, '{}', NOW() - interval '8 days'),
  (d10, ws_id, pip_id, stg_nego, 'Stark Full Deployment',     150000.00, 'EUR', '2026-03-30', 80, 0, ct_nina,   c_stark,    usr_id, NULL, NULL, NULL, '{}', NOW() - interval '18 days');

-- ═══════════════════════════════════════════
-- TASKS
-- ═══════════════════════════════════════════
INSERT INTO tasks (workspace_id, title, description, status, priority, due_date, assignee_id, contact_id, deal_id, created_by) VALUES
  -- Upcoming tasks
  (ws_id, 'Follow up with Cyberdyne on AI Platform proposal', NULL, 'todo', 'high',   NOW() + interval '1 day',  usr_id, ct_henry, d7,   usr_id),
  (ws_id, 'Prepare Initech migration roadmap',                NULL, 'todo', 'medium', NOW() + interval '2 days', usr_id, ct_bob,   d8,   usr_id),
  (ws_id, 'Send revised pricing to Globex',                   NULL, 'todo', 'urgent', NOW() + interval '3 hours',usr_id, ct_lisa,  d9,   usr_id),
  (ws_id, 'Schedule demo with Stark engineering team',         NULL, 'in_progress', 'high', NOW() + interval '3 days', usr_id, ct_nina, d10, usr_id),
  (ws_id, 'Review contract terms for Stark deployment',        NULL, 'todo', 'high',   NOW() + interval '5 days', usr_id, ct_nina,  d10,  usr_id),
  (ws_id, 'Update CRM contact info for Oscorp',               NULL, 'todo', 'low',    NOW() + interval '7 days', usr_id, ct_sarah, NULL, usr_id),
  (ws_id, 'Quarterly pipeline review meeting',                 NULL, 'todo', 'medium', NOW() + interval '10 days',usr_id, NULL,     NULL, usr_id),

  -- Overdue tasks
  (ws_id, 'Send follow-up email to Wayne Enterprises',         NULL, 'todo', 'high',   NOW() - interval '2 days', usr_id, ct_carlos, d5, usr_id),
  (ws_id, 'Complete Umbrella Labs post-mortem',                 NULL, 'todo', 'medium', NOW() - interval '3 days', usr_id, ct_emma,   d6, usr_id),

  -- Completed tasks
  (ws_id, 'Close Acme Enterprise License deal',                NULL, 'done', 'high',   NOW() - interval '62 days', usr_id, ct_john, d1, usr_id),
  (ws_id, 'Negotiate Globex annual pricing',                   NULL, 'done', 'urgent', NOW() - interval '36 days', usr_id, ct_jane, d2, usr_id),
  (ws_id, 'Finalize Stark pilot scope',                        NULL, 'done', 'medium', NOW() - interval '16 days', usr_id, ct_alice, d3, usr_id),
  (ws_id, 'Prepare Oscorp integration documentation',          NULL, 'done', 'high',   NOW() - interval '7 days',  usr_id, ct_sarah, d4, usr_id);

-- ═══════════════════════════════════════════
-- TICKETS
-- ═══════════════════════════════════════════
INSERT INTO tickets (workspace_id, subject, description, status, priority, contact_id, company_id, assignee_id, tags, custom_fields, created_at) VALUES
  (ws_id, 'API rate limiting issue',                'Getting 429 errors when syncing contacts via API',    'open',        'high',   ct_john,   c_acme,     usr_id, ARRAY['api','bug'], '{}', NOW() - interval '1 day'),
  (ws_id, 'SSO configuration not working',          'SAML SSO setup fails during metadata exchange',       'in_progress', 'urgent', ct_jane,   c_globex,   usr_id, ARRAY['sso','config'], '{}', NOW() - interval '2 days'),
  (ws_id, 'Data export taking too long',            'CSV export for 50k contacts times out after 30s',     'open',        'medium', ct_bob,    c_initech,  usr_id, ARRAY['export','performance'], '{}', NOW() - interval '3 days'),
  (ws_id, 'Dashboard charts not loading on Safari', 'Revenue chart blank on Safari 17',                    'waiting',     'low',    ct_alice,  c_stark,    usr_id, ARRAY['ui','browser'], '{}', NOW() - interval '5 days'),
  (ws_id, 'Webhook delivery failures',              'Webhooks to our endpoint returning 500 intermittently','in_progress','high',   ct_mike,   c_cyberdyne,usr_id, ARRAY['webhook','integration'], '{}', NOW() - interval '4 days'),
  (ws_id, 'Custom field dropdown not saving',       'Select type custom field resets after page reload',    'resolved',    'medium', ct_tom,    c_initech,  usr_id, ARRAY['custom-fields','bug'], '{}', NOW() - interval '7 days'),
  (ws_id, 'Request: bulk contact merge',            'Would like to merge duplicate contacts in bulk',       'open',        'low',    ct_lisa,   c_globex,   NULL,   ARRAY['feature-request'], '{}', NOW() - interval '10 days'),
  (ws_id, 'Email template variables not resolving',  'Template shows raw {{contact.name}} in sent emails', 'closed',      'high',   ct_sarah,  c_oscorp,   usr_id, ARRAY['email','bug'], '{}', NOW() - interval '14 days');

-- ═══════════════════════════════════════════
-- ACTIVITIES
-- ═══════════════════════════════════════════
INSERT INTO activities (workspace_id, type, title, body, metadata, contact_id, company_id, deal_id, created_by, created_at) VALUES
  (ws_id, 'note',    'Initial discovery call notes',        'Discussed requirements. They need 50+ seats with SSO integration. Budget approved for Q1.', '{}', ct_john,   c_acme,     d1,   usr_id, NOW() - interval '75 days'),
  (ws_id, 'meeting', 'Product demo — Acme team',            'Presented full platform demo. CTO very impressed with the pipeline automation feature.', '{}', ct_john,   c_acme,     d1,   usr_id, NOW() - interval '68 days'),
  (ws_id, 'email',   'Sent proposal to Acme',               'Sent enterprise license proposal. 45k EUR for 1 year.', '{}', ct_john,   c_acme,     d1,   usr_id, NOW() - interval '65 days'),
  (ws_id, 'system',  'Deal won: Acme Enterprise License',   NULL, '{"action":"deal_won","value":45000}', ct_john, c_acme, d1, usr_id, NOW() - interval '60 days'),

  (ws_id, 'call',    'Intro call with Jane Cooper',         'Jane reached out about upgrading their current plan. 200+ users.', '{}', ct_jane, c_globex, d2, usr_id, NOW() - interval '50 days'),
  (ws_id, 'email',   'Globex annual pricing proposal',      'Sent custom pricing. 78k EUR annual contract.', '{}', ct_jane, c_globex, d2, usr_id, NOW() - interval '42 days'),
  (ws_id, 'system',  'Deal won: Globex Annual Contract',    NULL, '{"action":"deal_won","value":78000}', ct_jane, c_globex, d2, usr_id, NOW() - interval '35 days'),

  (ws_id, 'note',    'Stark pilot requirements gathered',   'Need API access, custom fields, and Slack integration. Pilot scope: 3 months.', '{}', ct_alice, c_stark, d3, usr_id, NOW() - interval '28 days'),
  (ws_id, 'meeting', 'Stark engineering review',            'Met with VP Engineering. Approved the technical architecture.', '{}', ct_nina, c_stark, d3, usr_id, NOW() - interval '22 days'),
  (ws_id, 'system',  'Deal won: Stark Pilot Program',       NULL, '{"action":"deal_won","value":25000}', ct_alice, c_stark, d3, usr_id, NOW() - interval '15 days'),

  (ws_id, 'email',   'Oscorp integration kickoff',          'Sent onboarding guide and API docs. Integration sprint starts next week.', '{}', ct_sarah, c_oscorp, d4, usr_id, NOW() - interval '10 days'),
  (ws_id, 'system',  'Deal won: Oscorp Integration',        NULL, '{"action":"deal_won","value":32000}', ct_sarah, c_oscorp, d4, usr_id, NOW() - interval '6 days'),

  (ws_id, 'call',    'Cyberdyne initial outreach',          'Henry is interested in AI-powered CRM features. Wants a demo.', '{}', ct_henry, c_cyberdyne, d7, usr_id, NOW() - interval '5 days'),
  (ws_id, 'meeting', 'Initech migration scoping session',   'Reviewed current system. 12k contacts, 3 pipelines to migrate.', '{}', ct_bob, c_initech, d8, usr_id, NOW() - interval '10 days'),
  (ws_id, 'email',   'Sent expansion proposal to Globex',   'Lisa requested expansion to APAC team. 92k EUR proposal sent.', '{}', ct_lisa, c_globex, d9, usr_id, NOW() - interval '6 days'),
  (ws_id, 'meeting', 'Stark deployment planning',           'Full deployment scope: 150k EUR. Discussing SLA terms.', '{}', ct_nina, c_stark, d10, usr_id, NOW() - interval '14 days'),
  (ws_id, 'note',    'Wayne RFP post-mortem',               'Lost to competitor. Key factor: they had existing integration with Wayne''s ERP system.', '{}', ct_carlos, c_wayne, d5, usr_id, NOW() - interval '18 days'),
  (ws_id, 'system',  'Deal lost: Wayne Corp RFP',           NULL, '{"action":"deal_lost","reason":"Went with competitor"}', ct_carlos, c_wayne, d5, usr_id, NOW() - interval '20 days'),
  (ws_id, 'note',    'Umbrella budget update',              'Research division budget was cut by 40%. Deal postponed indefinitely.', '{}', ct_emma, c_umbrella, d6, usr_id, NOW() - interval '11 days'),
  (ws_id, 'system',  'Deal lost: Umbrella Research Tools',  NULL, '{"action":"deal_lost","reason":"Budget cut"}', ct_emma, c_umbrella, d6, usr_id, NOW() - interval '10 days'),

  -- Recent activities
  (ws_id, 'call',    'Quick check-in with Stark',           'Nina confirmed deployment timeline. On track for March 30.', '{}', ct_nina, c_stark, d10, usr_id, NOW() - interval '1 day'),
  (ws_id, 'email',   'Cyberdyne demo scheduling',           'Sent calendar invite for AI Platform demo next Tuesday.', '{}', ct_henry, c_cyberdyne, d7, usr_id, NOW() - interval '12 hours'),
  (ws_id, 'note',    'Pipeline review notes',               'Q1 target: 500k. Current: 180k won + 332k in pipeline. On track.', '{}', NULL, NULL, NULL, usr_id, NOW() - interval '3 hours');

-- ═══════════════════════════════════════════
-- AUTOMATIONS
-- ═══════════════════════════════════════════
INSERT INTO automations (workspace_id, name, description, is_active, trigger_type, trigger_config, conditions, actions, execution_count, last_executed_at, created_by) VALUES
  (ws_id, 'Welcome email on new contact',    'Sends a welcome email when a new contact is created',                     true,  'contact.created',     '{"entity":"contact"}', '[]', '[{"type":"send_email","config":{"templateId":"welcome","to":"{{contact.email}}"}}]', 47, NOW() - interval '2 hours', usr_id),
  (ws_id, 'Assign task on deal stage change', 'Creates a follow-up task when a deal moves to Proposal stage',            true,  'deal.stage_changed',  '{"entity":"deal"}', '[{"field":"stage.name","operator":"equals","value":"Proposal"}]', '[{"type":"create_task","config":{"title":"Send proposal to {{deal.contact.name}}","priority":"high"}}]', 12, NOW() - interval '8 hours', usr_id),
  (ws_id, 'Notify on urgent ticket',          'Sends webhook notification when an urgent ticket is created',             true,  'ticket.created',      '{"entity":"ticket"}', '[{"field":"priority","operator":"equals","value":"urgent"}]', '[{"type":"send_webhook","config":{"url":"https://hooks.slack.com/example"}}]', 5, NOW() - interval '2 days', usr_id),
  (ws_id, 'Auto-assign new deals to owner',   'Automatically assigns new deals to the workspace owner',                  false, 'deal.created',        '{"entity":"deal"}', '[]', '[{"type":"assign_owner","config":{"userId":"auto"}}]', 0, NULL, usr_id);

END $$;
