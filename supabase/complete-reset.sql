-- ============================================
-- NPC BOARD GOVERNANCE & MANAGEMENT SYSTEM
-- Project: ncmbigysgiobxksvuaoj
-- ============================================
-- This script will:
-- 1. Drop ALL existing tables (including data)
-- 2. Create all tables with proper schema
-- 3. Create indexes for performance
-- 4. Enable Row Level Security
-- 5. Create RLS policies
-- 6. Create trigger for auto-creating user profiles
-- ============================================
-- WARNING: This will DELETE ALL DATA. Back up first if needed.
-- ============================================

-- STEP 1: DROP ALL EXISTING TABLES
-- ============================================

DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS compliance_actions CASCADE;
DROP TABLE IF EXISTS audit_findings CASCADE;
DROP TABLE IF EXISTS contract_variations CASCADE;
DROP TABLE IF EXISTS contract_milestones CASCADE;
DROP TABLE IF EXISTS contracts CASCADE;
DROP TABLE IF EXISTS procurement_issues CASCADE;
DROP TABLE IF EXISTS action_items CASCADE;
DROP TABLE IF EXISTS board_resolutions CASCADE;
DROP TABLE IF EXISTS board_meetings CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

-- Drop any existing types/enums
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS resolution_status CASCADE;
DROP TYPE IF EXISTS issue_status CASCADE;
DROP TYPE IF EXISTS contract_status CASCADE;
DROP TYPE IF EXISTS audit_status CASCADE;
DROP TYPE IF EXISTS meeting_status CASCADE;
DROP TYPE IF EXISTS action_status CASCADE;
DROP TYPE IF EXISTS compliance_status CASCADE;
DROP TYPE IF EXISTS priority_level CASCADE;
DROP TYPE IF EXISTS risk_level CASCADE;
DROP TYPE IF EXISTS issue_category CASCADE;
DROP TYPE IF EXISTS audit_category CASCADE;
DROP TYPE IF EXISTS document_type CASCADE;
DROP TYPE IF EXISTS escalation_status CASCADE;
DROP TYPE IF EXISTS notification_type CASCADE;

-- Drop views
DROP VIEW IF EXISTS dashboard_summary CASCADE;
DROP VIEW IF EXISTS resolutions_by_department CASCADE;

-- Drop functions
DROP FUNCTION IF EXISTS update_updated_at CASCADE;
DROP FUNCTION IF EXISTS check_overdue_resolutions CASCADE;
DROP FUNCTION IF EXISTS check_overdue_actions CASCADE;
DROP FUNCTION IF EXISTS check_expiring_contracts CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user CASCADE;

-- STEP 2: ENABLE UUID EXTENSION
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- STEP 3: CREATE ALL TABLES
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

-- Users (extends Supabase auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role TEXT NOT NULL DEFAULT 'read_only_viewer',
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

-- Board Meetings
CREATE TABLE board_meetings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  meeting_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  location VARCHAR(255),
  status TEXT DEFAULT 'scheduled',
  agenda_items JSONB DEFAULT '[]',
  attendees UUID[] DEFAULT '{}',
  apologies UUID[] DEFAULT '{}',
  decisions TEXT[] DEFAULT '{}',
  minutes_document_id UUID,
  ai_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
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
  responsible_officer_id UUID,
  responsible_division_id UUID REFERENCES departments(id),
  due_date DATE NOT NULL,
  priority TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'open',
  supporting_documents UUID[] DEFAULT '{}',
  board_comments TEXT,
  completion_notes TEXT,
  completion_date DATE,
  escalation_date DATE,
  escalation_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Action Items
CREATE TABLE action_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  source_type VARCHAR(50) NOT NULL,
  source_id UUID NOT NULL,
  responsible_officer_id UUID,
  assigned_to UUID[] DEFAULT '{}',
  due_date DATE NOT NULL,
  priority TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'pending',
  completion_notes TEXT,
  completion_date DATE,
  follow_up_required BOOLEAN DEFAULT FALSE,
  recurring BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Procurement Issues
CREATE TABLE procurement_issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  reference_number VARCHAR(50) UNIQUE NOT NULL,
  procuring_entity VARCHAR(255) NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  responsible_officer_id UUID,
  assigned_division_id UUID REFERENCES departments(id),
  date_raised DATE NOT NULL,
  due_date DATE NOT NULL,
  status TEXT DEFAULT 'open',
  risk_level TEXT DEFAULT 'moderate',
  escalation_status TEXT DEFAULT 'none',
  corrective_action TEXT,
  closure_remarks TEXT,
  closure_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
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
  status TEXT DEFAULT 'draft',
  milestones JSONB DEFAULT '[]',
  deliverables JSONB DEFAULT '[]',
  payment_stages JSONB DEFAULT '[]',
  variations JSONB DEFAULT '[]',
  sla_compliance_percentage DECIMAL(5, 2) DEFAULT 0,
  performance_rating DECIMAL(3, 2) DEFAULT 0,
  risk_status TEXT DEFAULT 'low',
  expiry_alert_sent BOOLEAN DEFAULT FALSE,
  renewal_notes TEXT,
  extension_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Audit Findings
CREATE TABLE audit_findings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reference VARCHAR(50) UNIQUE NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  related_procurement_id UUID REFERENCES procurement_issues(id),
  related_contract_id UUID REFERENCES contracts(id),
  responsible_officer_id UUID,
  corrective_action_required TEXT NOT NULL,
  due_date DATE NOT NULL,
  status TEXT DEFAULT 'open',
  compliance_status TEXT DEFAULT 'under_review',
  verification_officer_id UUID,
  evidence_documents UUID[] DEFAULT '{}',
  closure_date DATE,
  closure_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Documents
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(500) NOT NULL,
  description TEXT,
  document_type TEXT NOT NULL,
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
  created_by UUID,
  updated_by UUID,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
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
  user_id UUID,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id),
  is_internal BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ
);

-- Activity Logs
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID NOT NULL,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 4: CREATE INDEXES
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_department ON users(department_id);
CREATE INDEX idx_resolutions_status ON board_resolutions(status);
CREATE INDEX idx_resolutions_due_date ON board_resolutions(due_date);
CREATE INDEX idx_issues_status ON procurement_issues(status);
CREATE INDEX idx_issues_risk ON procurement_issues(risk_level);
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_contracts_end_date ON contracts(end_date);
CREATE INDEX idx_audit_status ON audit_findings(status);
CREATE INDEX idx_actions_status ON action_items(status);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);

-- STEP 5: ENABLE ROW LEVEL SECURITY
-- ============================================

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

-- STEP 6: CREATE RLS POLICIES
-- ============================================

-- Users policies
DROP POLICY IF EXISTS "Users can view all users" ON users;
CREATE POLICY "Users can view all users" ON users FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON users;
CREATE POLICY "Users can update own profile" ON users FOR UPDATE TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert" ON users;
CREATE POLICY "Users can insert" ON users FOR INSERT TO authenticated WITH CHECK (true);

-- Departments policies
DROP POLICY IF EXISTS "Authenticated users can view departments" ON departments;
CREATE POLICY "Authenticated users can view departments" ON departments FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage departments" ON departments;
CREATE POLICY "Authenticated users can manage departments" ON departments FOR ALL TO authenticated USING (true);

-- Board meetings policies
DROP POLICY IF EXISTS "Authenticated users can view meetings" ON board_meetings;
CREATE POLICY "Authenticated users can view meetings" ON board_meetings FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage meetings" ON board_meetings;
CREATE POLICY "Authenticated users can manage meetings" ON board_meetings FOR ALL TO authenticated USING (true);

-- Board resolutions policies
DROP POLICY IF EXISTS "Authenticated users can view resolutions" ON board_resolutions;
CREATE POLICY "Authenticated users can view resolutions" ON board_resolutions FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage resolutions" ON board_resolutions;
CREATE POLICY "Authenticated users can manage resolutions" ON board_resolutions FOR ALL TO authenticated USING (true);

-- Action items policies
DROP POLICY IF EXISTS "Authenticated users can view actions" ON action_items;
CREATE POLICY "Authenticated users can view actions" ON action_items FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage actions" ON action_items;
CREATE POLICY "Authenticated users can manage actions" ON action_items FOR ALL TO authenticated USING (true);

-- Procurement issues policies
DROP POLICY IF EXISTS "Authenticated users can view issues" ON procurement_issues;
CREATE POLICY "Authenticated users can view issues" ON procurement_issues FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage issues" ON procurement_issues;
CREATE POLICY "Authenticated users can manage issues" ON procurement_issues FOR ALL TO authenticated USING (true);

-- Contracts policies
DROP POLICY IF EXISTS "Authenticated users can view contracts" ON contracts;
CREATE POLICY "Authenticated users can view contracts" ON contracts FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage contracts" ON contracts;
CREATE POLICY "Authenticated users can manage contracts" ON contracts FOR ALL TO authenticated USING (true);

-- Audit findings policies
DROP POLICY IF EXISTS "Authenticated users can view audits" ON audit_findings;
CREATE POLICY "Authenticated users can view audits" ON audit_findings FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage audits" ON audit_findings;
CREATE POLICY "Authenticated users can manage audits" ON audit_findings FOR ALL TO authenticated USING (true);

-- Documents policies
DROP POLICY IF EXISTS "Authenticated users can view documents" ON documents;
CREATE POLICY "Authenticated users can view documents" ON documents FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can manage documents" ON documents;
CREATE POLICY "Authenticated users can manage documents" ON documents FOR ALL TO authenticated USING (true);

-- Notifications policies
DROP POLICY IF EXISTS "Users can view own notifications" ON notifications;
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "System can create notifications" ON notifications;
CREATE POLICY "System can create notifications" ON notifications FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Comments policies
DROP POLICY IF EXISTS "Authenticated users can view comments" ON comments;
CREATE POLICY "Authenticated users can view comments" ON comments FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can create comments" ON comments;
CREATE POLICY "Authenticated users can create comments" ON comments FOR INSERT TO authenticated WITH CHECK (true);

-- Activity logs policies
DROP POLICY IF EXISTS "Authenticated users can view logs" ON activity_logs;
CREATE POLICY "Authenticated users can view logs" ON activity_logs FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "System can create logs" ON activity_logs;
CREATE POLICY "System can create logs" ON activity_logs FOR INSERT TO authenticated WITH CHECK (true);

-- STEP 7: CREATE USER PROFILE AUTO-CREATE TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'read_only_viewer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create user profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- DONE! Database schema created successfully.
-- Now run the seed data to add sample records.
-- ============================================
