// Core types for NPC Governance System

// User Roles
export type UserRole =
  | 'board_member'
  | 'board_secretary'
  | 'ceo'
  | 'executive_manager'
  | 'procurement_officer'
  | 'contract_manager'
  | 'legal_officer'
  | 'audit_compliance_officer'
  | 'system_administrator'
  | 'read_only_viewer';

// Status Types
export type ResolutionStatus = 'open' | 'in_progress' | 'completed' | 'overdue' | 'escalated' | 'closed';
export type IssueStatus = 'open' | 'in_progress' | 'resolved' | 'escalated' | 'closed';
export type ContractStatus = 'draft' | 'active' | 'expiring' | 'expired' | 'terminated' | 'renewed';
export type AuditStatus = 'open' | 'in_progress' | 'pending_verification' | 'closed';
export type MeetingStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
export type ActionStatus = 'pending' | 'in_progress' | 'completed' | 'overdue';
export type ComplianceStatus = 'compliant' | 'non_compliant' | 'partially_compliant' | 'under_review';

// Priority Levels
export type Priority = 'low' | 'medium' | 'high' | 'critical';

// Risk Levels
export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

// Issue Categories
export type IssueCategory =
  | 'delayed_evaluation'
  | 'pending_approval'
  | 'legal_issue'
  | 'contract_dispute'
  | 'supplier_complaint'
  | 'audit_finding'
  | 'compliance_breach';

// Audit Finding Categories
export type AuditCategory =
  | 'financial'
  | 'compliance'
  | 'operational'
  | 'procurement'
  | 'contract'
  | 'governance'
  | 'risk_management';

// Document Types
export type DocumentType =
  | 'board_paper'
  | 'board_minutes'
  | 'resolution'
  | 'contract_document'
  | 'legal_opinion'
  | 'audit_report'
  | 'compliance_document'
  | 'procurement_submission'
  | 'supporting_attachment';

// Base interfaces
export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
  is_deleted?: boolean;
  deleted_at?: string;
}

// User
export interface User extends BaseEntity {
  email: string;
  full_name: string;
  role: UserRole;
  department_id: string;
  title: string;
  phone?: string;
  avatar_url?: string;
  is_active: boolean;
  last_login?: string;
}

// Department
export interface Department extends BaseEntity {
  name: string;
  code: string;
  description?: string;
  head_id?: string;
  parent_id?: string;
}

// Board Meeting
export interface BoardMeeting extends BaseEntity {
  title: string;
  meeting_date: string;
  start_time: string;
  end_time?: string;
  location?: string;
  status: MeetingStatus;
  agenda_items: AgendaItem[];
  attendees: string[];
  apologies: string[];
  decisions: string[];
  minutes_document_id?: string;
  ai_summary?: string;
}

export interface AgendaItem {
  id: string;
  order: number;
  title: string;
  description?: string;
  presenter?: string;
  duration_minutes?: number;
  status: 'pending' | 'discussed' | 'deferred';
}

// Board Resolution
export interface BoardResolution extends BaseEntity {
  resolution_number: string;
  meeting_id: string;
  meeting_date: string;
  title: string;
  description: string;
  responsible_officer_id: string;
  responsible_division_id: string;
  due_date: string;
  priority: Priority;
  status: ResolutionStatus;
  supporting_documents: string[];
  board_comments?: string;
  completion_notes?: string;
  completion_date?: string;
  escalation_date?: string;
  escalation_reason?: string;
}

// Action Item
export interface ActionItem extends BaseEntity {
  title: string;
  description: string;
  source_type: 'meeting' | 'resolution' | 'audit' | 'issue';
  source_id: string;
  responsible_officer_id: string;
  assigned_to: string[];
  due_date: string;
  priority: Priority;
  status: ActionStatus;
  completion_notes?: string;
  completion_date?: string;
  follow_up_required: boolean;
  recurring: boolean;
}

// Procurement Issue
export interface ProcurementIssue extends BaseEntity {
  title: string;
  reference_number: string;
  procuring_entity: string;
  category: IssueCategory;
  description: string;
  responsible_officer_id: string;
  assigned_division_id: string;
  date_raised: string;
  due_date: string;
  status: IssueStatus;
  risk_level: RiskLevel;
  escalation_status: 'none' | 'escalated_to_management' | 'escalated_to_board' | 'escalated_to_nec';
  corrective_action?: string;
  closure_remarks?: string;
  closure_date?: string;
}

// Contract
export interface Contract extends BaseEntity {
  title: string;
  contract_number: string;
  supplier_contractor: string;
  procuring_entity: string;
  contract_value: number;
  currency: string;
  start_date: string;
  end_date: string;
  status: ContractStatus;
  milestones: ContractMilestone[];
  deliverables: ContractDeliverable[];
  payment_stages: PaymentStage[];
  variations: ContractVariation[];
  sla_compliance_percentage: number;
  performance_rating: number;
  risk_status: RiskLevel;
  expiry_alert_sent: boolean;
  renewal_notes?: string;
  extension_date?: string;
}

export interface ContractMilestone {
  id: string;
  title: string;
  description?: string;
  due_date: string;
  completion_date?: string;
  status: 'pending' | 'completed' | 'delayed';
  delay_days?: number;
}

export interface ContractDeliverable {
  id: string;
  title: string;
  description?: string;
  due_date: string;
  delivery_date?: string;
  status: 'pending' | 'delivered' | 'accepted' | 'rejected';
  acceptance_notes?: string;
}

export interface PaymentStage {
  id: string;
  stage_name: string;
  amount: number;
  due_date: string;
  payment_date?: string;
  status: 'pending' | 'invoiced' | 'paid' | 'overdue';
  invoice_number?: string;
}

export interface ContractVariation {
  id: string;
  variation_number: string;
  description: string;
  value_change: number;
  date_approved: string;
  approved_by: string;
  reason: string;
}

// Audit Finding
export interface AuditFinding extends BaseEntity {
  reference: string;
  category: AuditCategory;
  description: string;
  related_procurement_id?: string;
  related_contract_id?: string;
  responsible_officer_id: string;
  corrective_action_required: string;
  due_date: string;
  status: AuditStatus;
  compliance_status: ComplianceStatus;
  verification_officer_id?: string;
  evidence_documents: string[];
  closure_date?: string;
  closure_notes?: string;
}

// Document
export interface Document extends BaseEntity {
  title: string;
  description?: string;
  document_type: DocumentType;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  version: number;
  parent_id?: string;
  tags: string[];
  related_entity_type?: string;
  related_entity_id?: string;
}

// Notification
export interface Notification extends BaseEntity {
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  entity_type?: string;
  entity_id?: string;
  is_read: boolean;
  read_at?: string;
}

// Activity Log
export interface ActivityLog extends BaseEntity {
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_values?: Record<string, unknown>;
  new_values?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
}

// Comment
export interface Comment extends BaseEntity {
  entity_type: string;
  entity_id: string;
  user_id: string;
  content: string;
  parent_id?: string;
  is_internal: boolean;
}

// Dashboard Statistics
export interface DashboardStats {
  total_resolutions: number;
  open_resolutions: number;
  overdue_resolutions: number;
  total_issues: number;
  open_issues: number;
  high_risk_issues: number;
  total_contracts: number;
  contracts_at_risk: number;
  expiring_contracts: number;
  pending_nec_approvals: number;
  pending_legal_clearances: number;
  open_audit_findings: number;
  overdue_actions: number;
}

export interface TrendData {
  month: string;
  resolutions: number;
  issues: number;
  contracts: number;
  audits: number;
}

export interface DepartmentStats {
  department: string;
  open: number;
  in_progress: number;
  completed: number;
  overdue: number;
}

// Filter Options
export interface FilterOptions {
  dateRange?: { start: string; end: string };
  status?: string[];
  responsible_officer?: string[];
  division?: string[];
  risk_level?: RiskLevel[];
  category?: string[];
  contract_value_range?: { min: number; max: number };
  procuring_entity?: string[];
}

// Report Types
export type ReportType =
  | 'board_resolution_status'
  | 'outstanding_issues'
  | 'contract_risk'
  | 'audit_compliance'
  | 'overdue_action'
  | 'executive_summary'
  | 'monthly_board_performance';
