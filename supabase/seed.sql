-- NPC Governance System - Seed Data
-- Run this AFTER running setup.sql

-- ============================================
-- DEPARTMENTS
-- ============================================

INSERT INTO departments (id, name, code, description) VALUES
  ('d1000001-0000-0000-0000-000000000001', 'Office of the CEO', 'CEO', 'Executive leadership and strategic direction'),
  ('d1000001-0000-0000-0000-000000000002', 'Board Secretariat', 'BSEC', 'Board administration and governance'),
  ('d1000001-0000-0000-0000-000000000003', 'Procurement Services', 'PROC', 'Procurement policy and compliance'),
  ('d1000001-0000-0000-0000-000000000004', 'Contract Management', 'CONT', 'Contract administration and monitoring'),
  ('d1000001-0000-0000-0000-000000000005', 'Legal Services', 'LEGAL', 'Legal advisory and compliance'),
  ('d1000001-0000-0000-0000-000000000006', 'Audit & Compliance', 'AUDIT', 'Internal audit and regulatory compliance'),
  ('d1000001-0000-0000-0000-000000000007', 'Finance Division', 'FIN', 'Financial management and reporting'),
  ('d1000001-0000-0000-0000-000000000008', 'Information Technology', 'IT', 'Technology and systems management')
ON CONFLICT (code) DO NOTHING;

-- ============================================
-- BOARD MEETINGS
-- ============================================

INSERT INTO board_meetings (id, title, meeting_date, start_time, end_time, location, status, agenda_items, decisions) VALUES
  (
    'bm000001-0000-0000-0000-000000000001',
    'Regular Board Meeting Q2 2026',
    '2026-05-15',
    '09:00',
    '13:00',
    'NPC Board Room',
    'completed',
    '[{"id": "a1", "order": 1, "title": "Confirmation of Previous Minutes", "status": "discussed"}, {"id": "a2", "order": 2, "title": "CEO Quarterly Report", "status": "discussed"}, {"id": "a3", "order": 3, "title": "Procurement Policy Review", "status": "discussed"}]',
    ARRAY['Approved revised procurement policy', 'Directed management to resolve pending contract disputes', 'Approved Q3 budget allocation']
  ),
  (
    'bm000001-0000-0000-0000-000000000002',
    'Special Board Meeting - NEC Approvals',
    '2026-05-28',
    '14:00',
    '16:00',
    'NPC Board Room',
    'scheduled',
    '[{"id": "a5", "order": 1, "title": "NEC Submission Review", "status": "pending"}, {"id": "a6", "order": 2, "title": "High-Value Contract Approvals", "status": "pending"}]',
    ARRAY[]::TEXT[]
  ),
  (
    'bm000001-0000-0000-0000-000000000003',
    'Regular Board Meeting Q1 2026',
    '2026-02-20',
    '09:00',
    '12:30',
    'NPC Board Room',
    'completed',
    '[{"id": "a7", "order": 1, "title": "Annual Report Review", "status": "discussed"}]',
    ARRAY['Approved 2025 Annual Report', 'Approved staff training budget']
  )
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- BOARD RESOLUTIONS
-- ============================================

INSERT INTO board_resolutions (id, resolution_number, meeting_id, meeting_date, title, description, responsible_division_id, due_date, priority, status, board_comments) VALUES
  (
    'br000001-0000-0000-0000-000000000001',
    'BR/2026/001',
    'bm000001-0000-0000-0000-000000000001',
    '2026-05-15',
    'Approval of Revised Procurement Policy Framework',
    'The Board resolved to approve the revised National Procurement Policy Framework with immediate effect.',
    'd1000001-0000-0000-0000-000000000003',
    '2026-06-15',
    'high',
    'in_progress',
    'Ensure all stakeholders are notified within 14 days'
  ),
  (
    'br000001-0000-0000-0000-000000000002',
    'BR/2026/002',
    'bm000001-0000-0000-0000-000000000001',
    '2026-05-15',
    'Resolution of Ministry of Health Contract Dispute',
    'The Board directed management to resolve the ongoing contract dispute with XYZ Medical Supplies within 30 days.',
    'd1000001-0000-0000-0000-000000000004',
    '2026-06-14',
    'critical',
    'in_progress',
    'Engage legal team for mediation if necessary'
  ),
  (
    'br000001-0000-0000-0000-000000000003',
    'BR/2026/003',
    'bm000001-0000-0000-0000-000000000001',
    '2026-05-15',
    'Audit Recommendations Implementation',
    'The Board resolved that all pending audit recommendations must be implemented by end of Q3 2026.',
    'd1000001-0000-0000-0000-000000000006',
    '2026-09-30',
    'high',
    'open',
    NULL
  ),
  (
    'br000001-0000-0000-0000-000000000004',
    'BR/2025/045',
    'bm000001-0000-0000-0000-000000000003',
    '2025-12-10',
    'Digital Procurement System Upgrade',
    'Approved the upgrade of the national e-procurement system.',
    'd1000001-0000-0000-0000-000000000008',
    '2026-03-31',
    'high',
    'overdue',
    'Coordinate with IT department'
  ),
  (
    'br000001-0000-0000-0000-000000000005',
    'BR/2025/042',
    'bm000001-0000-0000-0000-000000000003',
    '2025-11-20',
    'Staff Training Program Implementation',
    'Approved comprehensive training program for procurement officers.',
    'd1000001-0000-0000-0000-000000000001',
    '2026-02-28',
    'medium',
    'completed',
    NULL
  )
ON CONFLICT (resolution_number) DO NOTHING;

-- ============================================
-- PROCUREMENT ISSUES
-- ============================================

INSERT INTO procurement_issues (id, title, reference_number, procuring_entity, category, description, assigned_division_id, date_raised, due_date, status, risk_level, escalation_status, corrective_action) VALUES
  (
    'pi000001-0000-0000-0000-000000000001',
    'Delayed Evaluation - Ministry of Education ICT Equipment',
    'PI/2026/001',
    'Ministry of Education',
    'delayed_evaluation',
    'Tender evaluation has exceeded the stipulated 30-day period. Currently at 45 days.',
    'd1000001-0000-0000-0000-000000000003',
    '2026-05-10',
    '2026-05-30',
    'in_progress',
    'high',
    'escalated_to_management',
    'Emergency evaluation committee meeting scheduled for May 25'
  ),
  (
    'pi000001-0000-0000-0000-000000000002',
    'Supplier Complaint - Ministry of Health Pharmaceuticals',
    'PI/2026/002',
    'Ministry of Health',
    'supplier_complaint',
    'Supplier alleging unfair disqualification during technical evaluation.',
    'd1000001-0000-0000-0000-000000000003',
    '2026-05-15',
    '2026-06-05',
    'open',
    'moderate',
    'none',
    NULL
  ),
  (
    'pi000001-0000-0000-0000-000000000003',
    'Legal Issue - Ministry of Works Contract Terms',
    'PI/2026/003',
    'Ministry of Works',
    'legal_issue',
    'Contract terms dispute requiring legal interpretation.',
    'd1000001-0000-0000-0000-000000000005',
    '2026-05-08',
    '2026-05-25',
    'in_progress',
    'high',
    'none',
    'Legal opinion being drafted'
  ),
  (
    'pi000001-0000-0000-0000-000000000004',
    'Pending NEC Approval - State House Security Contract',
    'PI/2026/004',
    'State House',
    'pending_approval',
    'High-value security contract awaiting NEC approval for over 60 days.',
    'd1000001-0000-0000-0000-000000000003',
    '2026-03-25',
    '2026-04-25',
    'escalated',
    'critical',
    'escalated_to_board',
    'Board to discuss at special meeting on May 28'
  ),
  (
    'pi000001-0000-0000-0000-000000000005',
    'Compliance Breach - Ministry of Finance IT Procurement',
    'PI/2026/005',
    'Ministry of Finance',
    'compliance_breach',
    'Procurement conducted without proper authorization thresholds.',
    'd1000001-0000-0000-0000-000000000006',
    '2026-05-18',
    '2026-06-18',
    'open',
    'high',
    'none',
    NULL
  )
ON CONFLICT (reference_number) DO NOTHING;

-- ============================================
-- CONTRACTS
-- ============================================

INSERT INTO contracts (id, title, contract_number, supplier_contractor, procuring_entity, contract_value, currency, start_date, end_date, status, milestones, payment_stages, sla_compliance_percentage, performance_rating, risk_status, renewal_notes) VALUES
  (
    'ct000001-0000-0000-0000-000000000001',
    'National Road Rehabilitation Project - Phase 2',
    'NPC/CONT/2025/001',
    'ABC Construction Ltd',
    'Ministry of Works',
    45000000.00,
    'USD',
    '2025-06-01',
    '2027-05-31',
    'active',
    '[{"id": "m1", "title": "Phase 1 Completion", "due_date": "2025-12-31", "completion_date": "2026-01-15", "status": "completed", "delay_days": 15}, {"id": "m2", "title": "Phase 2 Completion", "due_date": "2026-06-30", "status": "pending"}]',
    '[{"id": "p1", "stage_name": "Advance Payment", "amount": 4500000, "due_date": "2025-06-15", "payment_date": "2025-06-12", "status": "paid"}, {"id": "p2", "stage_name": "Milestone 1", "amount": 9000000, "due_date": "2026-01-31", "payment_date": "2026-02-10", "status": "paid"}]',
    85.00,
    3.80,
    'moderate',
    NULL
  ),
  (
    'ct000001-0000-0000-0000-000000000002',
    'Medical Equipment Supply - National Hospitals',
    'NPC/CONT/2025/015',
    'XYZ Medical Supplies',
    'Ministry of Health',
    8500000.00,
    'USD',
    '2025-09-01',
    '2026-08-31',
    'active',
    '[{"id": "m5", "title": "Initial Delivery", "due_date": "2025-11-30", "completion_date": "2025-12-15", "status": "completed", "delay_days": 15}]',
    '[{"id": "p4", "stage_name": "Advance Payment", "amount": 850000, "due_date": "2025-09-15", "payment_date": "2025-09-14", "status": "paid"}]',
    70.00,
    2.80,
    'high',
    NULL
  ),
  (
    'ct000001-0000-0000-0000-000000000003',
    'IT Infrastructure Upgrade - Government Data Center',
    'NPC/CONT/2024/042',
    'TechSolutions Inc',
    'Ministry of Information',
    12000000.00,
    'USD',
    '2024-10-01',
    '2026-06-30',
    'expiring',
    '[]',
    '[]',
    92.00,
    4.20,
    'low',
    'Consider 2-year extension for maintenance'
  ),
  (
    'ct000001-0000-0000-0000-000000000004',
    'Security Services - State House',
    'NPC/CONT/2025/028',
    'National Security Corp',
    'State House',
    3500000.00,
    'USD',
    '2025-07-01',
    '2026-06-30',
    'active',
    '[]',
    '[{"id": "p7", "stage_name": "Monthly Payment - May", "amount": 291666, "due_date": "2026-05-31", "status": "pending"}]',
    98.00,
    4.50,
    'low',
    NULL
  )
ON CONFLICT (contract_number) DO NOTHING;

-- ============================================
-- AUDIT FINDINGS
-- ============================================

INSERT INTO audit_findings (id, reference, category, description, corrective_action_required, due_date, status, compliance_status) VALUES
  (
    'af000001-0000-0000-0000-000000000001',
    'AF/2026/001',
    'procurement',
    'Procurement documentation incomplete for 3 high-value tenders.',
    'Complete all missing documentation and implement checklist verification process.',
    '2026-06-15',
    'in_progress',
    'partially_compliant'
  ),
  (
    'af000001-0000-0000-0000-000000000002',
    'AF/2026/002',
    'contract',
    'Contract variations approved without proper authorization.',
    'Implement variation approval workflow with proper authorization levels.',
    '2026-05-31',
    'open',
    'non_compliant'
  ),
  (
    'af000001-0000-0000-0000-000000000003',
    'AF/2025/015',
    'financial',
    'Delayed payment processing affecting supplier relationships.',
    'Streamline payment approval process and reduce processing time to 14 days.',
    '2026-02-28',
    'closed',
    'compliant'
  ),
  (
    'af000001-0000-0000-0000-000000000004',
    'AF/2026/003',
    'governance',
    'Board meeting minutes not properly documented and distributed.',
    'Implement standard minute-taking template and distribution process within 5 days of meeting.',
    '2026-05-20',
    'pending_verification',
    'under_review'
  )
ON CONFLICT (reference) DO NOTHING;

-- ============================================
-- ACTION ITEMS
-- ============================================

INSERT INTO action_items (id, title, description, source_type, source_id, due_date, priority, status, follow_up_required, recurring) VALUES
  (
    'ai000001-0000-0000-0000-000000000001',
    'Distribute revised procurement policy to all procuring entities',
    'Send official communication with the revised policy document to all government departments.',
    'resolution',
    'br000001-0000-0000-0000-000000000001',
    '2026-05-30',
    'high',
    'in_progress',
    true,
    false
  ),
  (
    'ai000001-0000-0000-0000-000000000002',
    'Schedule mediation meeting with XYZ Medical Supplies',
    'Coordinate with legal team and contractor to schedule mediation session.',
    'resolution',
    'br000001-0000-0000-0000-000000000002',
    '2026-05-28',
    'critical',
    'in_progress',
    true,
    false
  ),
  (
    'ai000001-0000-0000-0000-000000000003',
    'Prepare NEC submission package',
    'Compile all required documents for State House security contract NEC approval.',
    'issue',
    'pi000001-0000-0000-0000-000000000004',
    '2026-05-25',
    'critical',
    'pending',
    true,
    false
  ),
  (
    'ai000001-0000-0000-0000-000000000004',
    'Monthly compliance report preparation',
    'Prepare monthly compliance status report for board review.',
    'meeting',
    'bm000001-0000-0000-0000-000000000001',
    '2026-05-31',
    'medium',
    'pending',
    false,
    true
  ),
  (
    'ai000001-0000-0000-0000-000000000005',
    'Complete documentation for Audit Finding AF/2026/001',
    'Gather and submit all missing tender documentation.',
    'audit',
    'af000001-0000-0000-0000-000000000001',
    '2026-05-20',
    'high',
    'overdue',
    true,
    false
  )
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- VERIFICATION
-- ============================================

-- Check counts
SELECT 'departments' as table_name, COUNT(*) as count FROM departments
UNION ALL
SELECT 'board_meetings', COUNT(*) FROM board_meetings
UNION ALL
SELECT 'board_resolutions', COUNT(*) FROM board_resolutions
UNION ALL
SELECT 'procurement_issues', COUNT(*) FROM procurement_issues
UNION ALL
SELECT 'contracts', COUNT(*) FROM contracts
UNION ALL
SELECT 'audit_findings', COUNT(*) FROM audit_findings
UNION ALL
SELECT 'action_items', COUNT(*) FROM action_items;
