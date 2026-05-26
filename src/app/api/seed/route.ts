import { createAdminClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Helper to generate proper UUIDs using crypto
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Pre-generate UUIDs for relationships
const deptIds = {
  ceo: generateUUID(),
  bsec: generateUUID(),
  proc: generateUUID(),
  cont: generateUUID(),
  legal: generateUUID(),
  audit: generateUUID(),
  fin: generateUUID(),
  it: generateUUID(),
};

const meetingIds = {
  meeting1: generateUUID(),
  meeting2: generateUUID(),
};

const resolutionIds = {
  res1: generateUUID(),
  res2: generateUUID(),
  res3: generateUUID(),
};

const issueIds = {
  issue1: generateUUID(),
  issue2: generateUUID(),
};

const contractIds = {
  contract1: generateUUID(),
  contract2: generateUUID(),
  contract3: generateUUID(),
};

const auditIds = {
  audit1: generateUUID(),
  audit2: generateUUID(),
};

const actionIds = {
  action1: generateUUID(),
  action2: generateUUID(),
};

// Sample data
const departments = [
  { id: deptIds.ceo, name: 'Office of the CEO', code: 'CEO', description: 'Executive leadership and strategic direction' },
  { id: deptIds.bsec, name: 'Board Secretariat', code: 'BSEC', description: 'Board administration and governance' },
  { id: deptIds.proc, name: 'Procurement Services', code: 'PROC', description: 'Procurement policy and compliance' },
  { id: deptIds.cont, name: 'Contract Management', code: 'CONT', description: 'Contract administration and monitoring' },
  { id: deptIds.legal, name: 'Legal Services', code: 'LEGAL', description: 'Legal advisory and compliance' },
  { id: deptIds.audit, name: 'Audit & Compliance', code: 'AUDIT', description: 'Internal audit and regulatory compliance' },
  { id: deptIds.fin, name: 'Finance Division', code: 'FIN', description: 'Financial management and reporting' },
  { id: deptIds.it, name: 'Information Technology', code: 'IT', description: 'Technology and systems management' },
];

const boardMeetings = [
  {
    id: meetingIds.meeting1,
    title: 'Regular Board Meeting Q2 2026',
    meeting_date: '2026-05-15',
    start_time: '09:00',
    end_time: '13:00',
    location: 'NPC Board Room',
    status: 'completed',
    agenda_items: [
      { id: 'a1', order: 1, title: 'Confirmation of Previous Minutes', status: 'discussed' },
      { id: 'a2', order: 2, title: 'CEO Quarterly Report', status: 'discussed' },
    ],
    decisions: ['Approved revised procurement policy', 'Directed management to resolve pending contract disputes'],
  },
  {
    id: meetingIds.meeting2,
    title: 'Special Board Meeting - NEC Approvals',
    meeting_date: '2026-05-28',
    start_time: '14:00',
    end_time: '16:00',
    location: 'NPC Board Room',
    status: 'scheduled',
    agenda_items: [{ id: 'a5', order: 1, title: 'NEC Submission Review', status: 'pending' }],
    decisions: [],
  },
];

const boardResolutions = [
  {
    id: resolutionIds.res1,
    resolution_number: 'BR/2026/001',
    meeting_id: meetingIds.meeting1,
    meeting_date: '2026-05-15',
    title: 'Approval of Revised Procurement Policy Framework',
    description: 'The Board resolved to approve the revised National Procurement Policy Framework with immediate effect.',
    responsible_division_id: deptIds.proc,
    due_date: '2026-06-15',
    priority: 'high',
    status: 'in_progress',
    board_comments: 'Ensure all stakeholders are notified within 14 days',
  },
  {
    id: resolutionIds.res2,
    resolution_number: 'BR/2026/002',
    meeting_id: meetingIds.meeting1,
    meeting_date: '2026-05-15',
    title: 'Resolution of Ministry of Health Contract Dispute',
    description: 'The Board directed management to resolve the ongoing contract dispute within 30 days.',
    responsible_division_id: deptIds.cont,
    due_date: '2026-06-14',
    priority: 'critical',
    status: 'in_progress',
    board_comments: 'Engage legal team for mediation if necessary',
  },
  {
    id: resolutionIds.res3,
    resolution_number: 'BR/2025/045',
    meeting_id: null,
    meeting_date: '2025-12-10',
    title: 'Digital Procurement System Upgrade',
    description: 'Approved the upgrade of the national e-procurement system.',
    responsible_division_id: deptIds.it,
    due_date: '2026-03-31',
    priority: 'high',
    status: 'overdue',
    board_comments: 'Coordinate with IT department',
  },
];

const procurementIssues = [
  {
    id: issueIds.issue1,
    title: 'Delayed Evaluation - Ministry of Education ICT Equipment',
    reference_number: 'PI/2026/001',
    procuring_entity: 'Ministry of Education',
    category: 'delayed_evaluation',
    description: 'Tender evaluation has exceeded the stipulated 30-day period.',
    assigned_division_id: deptIds.proc,
    date_raised: '2026-05-10',
    due_date: '2026-05-30',
    status: 'in_progress',
    risk_level: 'high',
    escalation_status: 'escalated_to_management',
    corrective_action: 'Emergency evaluation committee meeting scheduled',
  },
  {
    id: issueIds.issue2,
    title: 'Pending NEC Approval - State House Security Contract',
    reference_number: 'PI/2026/004',
    procuring_entity: 'State House',
    category: 'pending_approval',
    description: 'High-value security contract awaiting NEC approval for over 60 days.',
    assigned_division_id: deptIds.proc,
    date_raised: '2026-03-25',
    due_date: '2026-04-25',
    status: 'escalated',
    risk_level: 'critical',
    escalation_status: 'escalated_to_board',
    corrective_action: 'Board to discuss at special meeting',
  },
];

const contracts = [
  {
    id: contractIds.contract1,
    title: 'National Road Rehabilitation Project - Phase 2',
    contract_number: 'NPC/CONT/2025/001',
    supplier_contractor: 'ABC Construction Ltd',
    procuring_entity: 'Ministry of Works',
    contract_value: 45000000.00,
    currency: 'USD',
    start_date: '2025-06-01',
    end_date: '2027-05-31',
    status: 'active',
    milestones: [{ id: 'm1', title: 'Phase 1 Completion', due_date: '2025-12-31', status: 'completed' }],
    payment_stages: [{ id: 'p1', stage_name: 'Advance Payment', amount: 4500000, status: 'paid' }],
    sla_compliance_percentage: 85.00,
    performance_rating: 3.80,
    risk_status: 'moderate',
  },
  {
    id: contractIds.contract2,
    title: 'Medical Equipment Supply - National Hospitals',
    contract_number: 'NPC/CONT/2025/015',
    supplier_contractor: 'XYZ Medical Supplies',
    procuring_entity: 'Ministry of Health',
    contract_value: 8500000.00,
    currency: 'USD',
    start_date: '2025-09-01',
    end_date: '2026-08-31',
    status: 'active',
    milestones: [],
    payment_stages: [],
    sla_compliance_percentage: 70.00,
    performance_rating: 2.80,
    risk_status: 'high',
  },
  {
    id: contractIds.contract3,
    title: 'IT Infrastructure Upgrade',
    contract_number: 'NPC/CONT/2024/042',
    supplier_contractor: 'TechSolutions Inc',
    procuring_entity: 'Ministry of Information',
    contract_value: 12000000.00,
    currency: 'USD',
    start_date: '2024-10-01',
    end_date: '2026-06-30',
    status: 'expiring',
    milestones: [],
    payment_stages: [],
    sla_compliance_percentage: 92.00,
    performance_rating: 4.20,
    risk_status: 'low',
    renewal_notes: 'Consider 2-year extension for maintenance',
  },
];

const auditFindings = [
  {
    id: auditIds.audit1,
    reference: 'AF/2026/001',
    category: 'procurement',
    description: 'Procurement documentation incomplete for 3 high-value tenders.',
    corrective_action_required: 'Complete all missing documentation.',
    due_date: '2026-06-15',
    status: 'in_progress',
    compliance_status: 'partially_compliant',
  },
  {
    id: auditIds.audit2,
    reference: 'AF/2026/002',
    category: 'contract',
    description: 'Contract variations approved without proper authorization.',
    corrective_action_required: 'Implement variation approval workflow.',
    due_date: '2026-05-31',
    status: 'open',
    compliance_status: 'non_compliant',
  },
];

const actionItems = [
  {
    id: actionIds.action1,
    title: 'Distribute revised procurement policy',
    description: 'Send official communication with the revised policy document.',
    source_type: 'resolution',
    source_id: resolutionIds.res1,
    due_date: '2026-05-30',
    priority: 'high',
    status: 'in_progress',
    follow_up_required: true,
    recurring: false,
  },
  {
    id: actionIds.action2,
    title: 'Complete documentation for Audit Finding',
    description: 'Gather and submit all missing tender documentation.',
    source_type: 'audit',
    source_id: auditIds.audit1,
    due_date: '2026-05-20',
    priority: 'high',
    status: 'overdue',
    follow_up_required: true,
    recurring: false,
  },
];

export async function POST() {
  try {
    const supabase = createAdminClient();

    // Use type assertion to bypass strict type checking
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any;

    // Insert departments
    const { error: deptError } = await db
      .from('departments')
      .upsert(departments, { onConflict: 'code' });
    if (deptError) throw new Error(`Departments: ${deptError.message}`);

    // Insert board meetings
    const { error: meetingError } = await db
      .from('board_meetings')
      .upsert(boardMeetings, { onConflict: 'id' });
    if (meetingError) throw new Error(`Meetings: ${meetingError.message}`);

    // Insert board resolutions
    const { error: resError } = await db
      .from('board_resolutions')
      .upsert(boardResolutions, { onConflict: 'resolution_number' });
    if (resError) throw new Error(`Resolutions: ${resError.message}`);

    // Insert procurement issues
    const { error: issueError } = await db
      .from('procurement_issues')
      .upsert(procurementIssues, { onConflict: 'reference_number' });
    if (issueError) throw new Error(`Issues: ${issueError.message}`);

    // Insert contracts
    const { error: contractError } = await db
      .from('contracts')
      .upsert(contracts, { onConflict: 'contract_number' });
    if (contractError) throw new Error(`Contracts: ${contractError.message}`);

    // Insert audit findings
    const { error: auditError } = await db
      .from('audit_findings')
      .upsert(auditFindings, { onConflict: 'reference' });
    if (auditError) throw new Error(`Audits: ${auditError.message}`);

    // Insert action items
    const { error: actionError } = await db
      .from('action_items')
      .upsert(actionItems, { onConflict: 'id' });
    if (actionError) throw new Error(`Actions: ${actionError.message}`);

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      counts: {
        departments: departments.length,
        meetings: boardMeetings.length,
        resolutions: boardResolutions.length,
        issues: procurementIssues.length,
        contracts: contracts.length,
        audits: auditFindings.length,
        actions: actionItems.length,
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
