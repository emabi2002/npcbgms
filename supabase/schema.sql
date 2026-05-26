-- NPC Governance & Board Resolution Management System
-- Supabase/PostgreSQL Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE user_role AS ENUM (
  'board_member',
  'board_secretary',
  'ceo',
  'executive_manager',
  'procurement_officer',
  'contract_manager',
  'legal_officer',
  'audit_compliance_officer',
  'system_administrator',
  'read_only_viewer'
);

CREATE TYPE resolution_status AS ENUM (
  'open',
  'in_progress',
  'completed',
  'overdue',
  'escalated',
  'closed'
);

CREATE TYPE issue_status AS ENUM (
  'open',
  'in_progress',
  'resolved',
  'escalated',
  'closed'
);

CREATE TYPE contract_status AS ENUM (
  'draft',
  'active',
  'expiring',
  'expired',
  'terminated',
  'renewed'
);

CREATE TYPE audit_status AS ENUM (
  'open',
  'in_progress',
  'pending_verification',
  'closed'
);

CREATE TYPE meeting_status AS ENUM (
  'scheduled',
  'in_progress',
  'completed',
  'cancelled'
);

CREATE TYPE action_status AS ENUM (
  'pending',
  'in_progress',
  'completed',
  'overdue'
);

CREATE TYPE compliance_status AS ENUM (
  'compliant',
  'non_compliant',
  'partially_compliant',
  'under_review'
);

CREATE TYPE priority_level AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);

CREATE TYPE risk_level AS ENUM (
  'low',
  'moderate',
  'high',
  'critical'
);

CREATE TYPE issue_category AS ENUM (
  'delayed_evaluation',
  'pending_approval',
  'legal_issue',
  'contract_dispute',
  'supplier_complaint',
  'audit_finding',
  'compliance_breach'
);

CREATE TYPE audit_category AS ENUM (
  'financial',
  'compliance',
  'operational',
  'procurement',
  'contract',
  'governance',
  'risk_management'
);

CREATE TYPE document_type AS ENUM (
  'board_paper',
  'board_minutes',
  'resolution',
  'contract_document',
  'legal_opinion',
  'audit_report',
  'compliance_document',
  'procurement_submission',
  'supporting_attachment'
);

CREATE TYPE escalation_status AS ENUM (
  'none',
  'escalated_to_management',
  'escalated_to_board',
  'escalated_to_nec'
);

CREATE TYPE notification_type AS ENUM (
  'info',
  'warning',
  'error',
  'success'
);

-- ============================================
-- TABLES
-- ============================================

-- Departments
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  head_id UUID,
  parent_id UUID REFERENCES departments(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role user_role NOT NULL,
  department_id UUID REFERENCES departments(id),
  title VARCHAR(255),
  phone VARCHAR(50),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Add foreign key for department head
ALTER TABLE departments ADD CONSTRAINT fk_department_head FOREIGN KEY (head_id) REFERENCES users(id);

-- Board Meetings
CREATE TABLE board_meetings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  meeting_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  location VARCHAR(255),
  status meeting_status DEFAULT 'scheduled',
  agenda_items JSONB DEFAULT '[]',
  attendees UUID[] DEFAULT '{}',
  apologies UUID[] DEFAULT '{}',
  decisions TEXT[] DEFAULT '{}',
  minutes_document_id UUID,
  ai_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Board Resolutions
CREATE TABLE board_resolutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  resolution_number VARCHAR(50) UNIQUE NOT NULL,
  meeting_id UUID REFERENCES board_meetings(id),
  meeting_date DATE NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  responsible_officer_id UUID REFERENCES users(id),
  responsible_division_id UUID REFERENCES departments(id),
  due_date DATE NOT NULL,
  priority priority_level DEFAULT 'medium',
  status resolution_status DEFAULT 'open',
  supporting_documents UUID[] DEFAULT '{}',
  board_comments TEXT,
  completion_notes TEXT,
  completion_date DATE,
  escalation_date DATE,
  escalation_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Action Items
CREATE TABLE action_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  source_type VARCHAR(50) NOT NULL, -- 'meeting', 'resolution', 'audit', 'issue'
  source_id UUID NOT NULL,
  responsible_officer_id UUID REFERENCES users(id),
  assigned_to UUID[] DEFAULT '{}',
  due_date DATE NOT NULL,
  priority priority_level DEFAULT 'medium',
  status action_status DEFAULT 'pending',
  completion_notes TEXT,
  completion_date DATE,
  follow_up_required BOOLEAN DEFAULT FALSE,
  recurring BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Procurement Issues
CREATE TABLE procurement_issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  reference_number VARCHAR(50) UNIQUE NOT NULL,
  procuring_entity VARCHAR(255) NOT NULL,
  category issue_category NOT NULL,
  description TEXT NOT NULL,
  responsible_officer_id UUID REFERENCES users(id),
  assigned_division_id UUID REFERENCES departments(id),
  date_raised DATE NOT NULL,
  due_date DATE NOT NULL,
  status issue_status DEFAULT 'open',
  risk_level risk_level DEFAULT 'moderate',
  escalation_status escalation_status DEFAULT 'none',
  corrective_action TEXT,
  closure_remarks TEXT,
  closure_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Contracts
CREATE TABLE contracts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  contract_number VARCHAR(50) UNIQUE NOT NULL,
  supplier_contractor VARCHAR(255) NOT NULL,
  procuring_entity VARCHAR(255) NOT NULL,
  contract_value DECIMAL(18, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status contract_status DEFAULT 'draft',
  milestones JSONB DEFAULT '[]',
  deliverables JSONB DEFAULT '[]',
  payment_stages JSONB DEFAULT '[]',
  variations JSONB DEFAULT '[]',
  sla_compliance_percentage DECIMAL(5, 2) DEFAULT 0,
  performance_rating DECIMAL(3, 2) DEFAULT 0,
  risk_status risk_level DEFAULT 'low',
  expiry_alert_sent BOOLEAN DEFAULT FALSE,
  renewal_notes TEXT,
  extension_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Contract Milestones (separate table for better querying)
CREATE TABLE contract_milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  due_date DATE NOT NULL,
  completion_date DATE,
  status VARCHAR(50) DEFAULT 'pending',
  delay_days INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contract Variations (separate table)
CREATE TABLE contract_variations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contract_id UUID REFERENCES contracts(id) ON DELETE CASCADE,
  variation_number VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  value_change DECIMAL(18, 2) NOT NULL,
  date_approved DATE NOT NULL,
  approved_by UUID REFERENCES users(id),
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Findings
CREATE TABLE audit_findings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference VARCHAR(50) UNIQUE NOT NULL,
  category audit_category NOT NULL,
  description TEXT NOT NULL,
  related_procurement_id UUID REFERENCES procurement_issues(id),
  related_contract_id UUID REFERENCES contracts(id),
  responsible_officer_id UUID REFERENCES users(id),
  corrective_action_required TEXT NOT NULL,
  due_date DATE NOT NULL,
  status audit_status DEFAULT 'open',
  compliance_status compliance_status DEFAULT 'under_review',
  verification_officer_id UUID REFERENCES users(id),
  evidence_documents UUID[] DEFAULT '{}',
  closure_date DATE,
  closure_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Compliance Actions
CREATE TABLE compliance_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  audit_finding_id UUID REFERENCES audit_findings(id) ON DELETE CASCADE,
  action_description TEXT NOT NULL,
  responsible_officer_id UUID REFERENCES users(id),
  due_date DATE NOT NULL,
  completion_date DATE,
  status action_status DEFAULT 'pending',
  evidence_document_id UUID,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id)
);

-- Documents
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  document_type document_type NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  version INTEGER DEFAULT 1,
  parent_id UUID REFERENCES documents(id),
  tags TEXT[] DEFAULT '{}',
  related_entity_type VARCHAR(50),
  related_entity_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type notification_type DEFAULT 'info',
  entity_type VARCHAR(50),
  entity_id UUID,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID
);

-- Comments
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID NOT NULL,
  user_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id),
  is_internal BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Activity Logs
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID NOT NULL,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_department ON users(department_id);

CREATE INDEX idx_resolutions_status ON board_resolutions(status);
CREATE INDEX idx_resolutions_due_date ON board_resolutions(due_date);
CREATE INDEX idx_resolutions_responsible ON board_resolutions(responsible_officer_id);

CREATE INDEX idx_issues_status ON procurement_issues(status);
CREATE INDEX idx_issues_risk ON procurement_issues(risk_level);
CREATE INDEX idx_issues_category ON procurement_issues(category);

CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_contracts_end_date ON contracts(end_date);
CREATE INDEX idx_contracts_risk ON contracts(risk_status);

CREATE INDEX idx_audit_status ON audit_findings(status);
CREATE INDEX idx_audit_due_date ON audit_findings(due_date);

CREATE INDEX idx_actions_status ON action_items(status);
CREATE INDEX idx_actions_due_date ON action_items(due_date);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at);

-- ============================================
-- FUNCTIONS
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Check for overdue resolutions and update status
CREATE OR REPLACE FUNCTION check_overdue_resolutions()
RETURNS void AS $$
BEGIN
  UPDATE board_resolutions
  SET status = 'overdue'
  WHERE due_date < CURRENT_DATE
    AND status NOT IN ('completed', 'closed', 'overdue');
END;
$$ LANGUAGE plpgsql;

-- Check for overdue actions and update status
CREATE OR REPLACE FUNCTION check_overdue_actions()
RETURNS void AS $$
BEGIN
  UPDATE action_items
  SET status = 'overdue'
  WHERE due_date < CURRENT_DATE
    AND status NOT IN ('completed', 'overdue');
END;
$$ LANGUAGE plpgsql;

-- Check for expiring contracts
CREATE OR REPLACE FUNCTION check_expiring_contracts()
RETURNS void AS $$
BEGIN
  UPDATE contracts
  SET status = 'expiring'
  WHERE end_date <= CURRENT_DATE + INTERVAL '60 days'
    AND end_date > CURRENT_DATE
    AND status = 'active';

  UPDATE contracts
  SET status = 'expired'
  WHERE end_date < CURRENT_DATE
    AND status NOT IN ('expired', 'terminated', 'renewed');
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGERS
-- ============================================

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_departments_updated_at
  BEFORE UPDATE ON departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_board_meetings_updated_at
  BEFORE UPDATE ON board_meetings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_board_resolutions_updated_at
  BEFORE UPDATE ON board_resolutions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_action_items_updated_at
  BEFORE UPDATE ON action_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_procurement_issues_updated_at
  BEFORE UPDATE ON procurement_issues
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_audit_findings_updated_at
  BEFORE UPDATE ON audit_findings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- ROW LEVEL SECURITY (RLS) - Prepared Structure
-- ============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE board_meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE board_resolutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE action_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE procurement_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Example RLS policies (customize based on requirements)

-- Users can read their own data
CREATE POLICY users_read_own ON users
  FOR SELECT USING (auth.uid() = id);

-- Users can read notifications addressed to them
CREATE POLICY notifications_read_own ON notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Activity logs can be read by admins
CREATE POLICY activity_logs_admin_read ON activity_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND role = 'system_administrator'
    )
  );

-- ============================================
-- VIEWS
-- ============================================

-- Dashboard summary view
CREATE VIEW dashboard_summary AS
SELECT
  (SELECT COUNT(*) FROM board_resolutions WHERE is_deleted = FALSE) AS total_resolutions,
  (SELECT COUNT(*) FROM board_resolutions WHERE status = 'open' AND is_deleted = FALSE) AS open_resolutions,
  (SELECT COUNT(*) FROM board_resolutions WHERE status = 'overdue' AND is_deleted = FALSE) AS overdue_resolutions,
  (SELECT COUNT(*) FROM procurement_issues WHERE is_deleted = FALSE) AS total_issues,
  (SELECT COUNT(*) FROM procurement_issues WHERE status = 'open' AND is_deleted = FALSE) AS open_issues,
  (SELECT COUNT(*) FROM procurement_issues WHERE risk_level IN ('high', 'critical') AND is_deleted = FALSE) AS high_risk_issues,
  (SELECT COUNT(*) FROM contracts WHERE is_deleted = FALSE) AS total_contracts,
  (SELECT COUNT(*) FROM contracts WHERE risk_status IN ('high', 'critical') AND is_deleted = FALSE) AS contracts_at_risk,
  (SELECT COUNT(*) FROM contracts WHERE status = 'expiring' AND is_deleted = FALSE) AS expiring_contracts,
  (SELECT COUNT(*) FROM audit_findings WHERE status IN ('open', 'in_progress') AND is_deleted = FALSE) AS open_audit_findings,
  (SELECT COUNT(*) FROM action_items WHERE status = 'overdue' AND is_deleted = FALSE) AS overdue_actions;

-- Resolutions by department view
CREATE VIEW resolutions_by_department AS
SELECT
  d.name AS department_name,
  COUNT(*) FILTER (WHERE r.status = 'open') AS open_count,
  COUNT(*) FILTER (WHERE r.status = 'in_progress') AS in_progress_count,
  COUNT(*) FILTER (WHERE r.status = 'completed') AS completed_count,
  COUNT(*) FILTER (WHERE r.status = 'overdue') AS overdue_count
FROM departments d
LEFT JOIN board_resolutions r ON r.responsible_division_id = d.id AND r.is_deleted = FALSE
WHERE d.is_deleted = FALSE
GROUP BY d.id, d.name;

COMMENT ON VIEW dashboard_summary IS 'Real-time dashboard statistics';
COMMENT ON VIEW resolutions_by_department IS 'Resolution counts grouped by department';
