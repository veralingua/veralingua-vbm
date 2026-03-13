-- VeraLingua VBM – Row Level Security Policies

-- ============================================================
-- Helper function: get current user's role
-- ============================================================

CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS app_role AS $$
  SELECT role FROM public.user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
  SELECT public.get_user_role() IN ('super_admin', 'admin');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean AS $$
  SELECT public.get_user_role() IN ('super_admin', 'admin', 'backoffice');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- Enable RLS on all tables
-- ============================================================

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE framework_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE qualifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_defaults ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE timesheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_credit_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE jveg_rates ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- user_profiles
-- ============================================================

CREATE POLICY "users_read_own_profile" ON user_profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "staff_read_all_profiles" ON user_profiles
  FOR SELECT USING (public.is_staff());

CREATE POLICY "users_update_own_profile" ON user_profiles
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "admin_manage_profiles" ON user_profiles
  FOR ALL USING (public.is_admin());

-- ============================================================
-- clients
-- ============================================================

CREATE POLICY "staff_manage_clients" ON clients
  FOR ALL USING (public.is_staff());

CREATE POLICY "client_users_read_own_client" ON clients
  FOR SELECT USING (
    id IN (SELECT client_id FROM client_users WHERE user_id = auth.uid())
  );

-- ============================================================
-- client_users
-- ============================================================

CREATE POLICY "admin_manage_client_users" ON client_users
  FOR ALL USING (public.is_admin());

CREATE POLICY "client_users_read_own" ON client_users
  FOR SELECT USING (user_id = auth.uid());

-- ============================================================
-- framework_contracts
-- ============================================================

CREATE POLICY "staff_manage_contracts" ON framework_contracts
  FOR ALL USING (public.is_staff());

CREATE POLICY "client_read_own_contracts" ON framework_contracts
  FOR SELECT USING (
    client_id IN (SELECT client_id FROM client_users WHERE user_id = auth.uid())
  );

-- ============================================================
-- employees
-- ============================================================

CREATE POLICY "staff_manage_employees" ON employees
  FOR ALL USING (public.is_staff());

CREATE POLICY "employee_read_own" ON employees
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "employee_update_own" ON employees
  FOR UPDATE USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- orders
-- ============================================================

CREATE POLICY "staff_manage_orders" ON orders
  FOR ALL USING (public.is_staff());

CREATE POLICY "client_read_own_orders" ON orders
  FOR SELECT USING (
    client_id IN (SELECT client_id FROM client_users WHERE user_id = auth.uid())
  );

CREATE POLICY "employee_read_assigned_orders" ON orders
  FOR SELECT USING (
    assigned_employee_id IN (SELECT id FROM employees WHERE user_id = auth.uid())
  );

-- ============================================================
-- qualifications
-- ============================================================

CREATE POLICY "staff_manage_qualifications" ON qualifications
  FOR ALL USING (public.is_staff());

CREATE POLICY "employee_read_own_qualifications" ON qualifications
  FOR SELECT USING (
    employee_id IN (SELECT id FROM employees WHERE user_id = auth.uid())
  );

-- ============================================================
-- employee_groups / members
-- ============================================================

CREATE POLICY "staff_manage_groups" ON employee_groups
  FOR ALL USING (public.is_staff());

CREATE POLICY "staff_manage_group_members" ON employee_group_members
  FOR ALL USING (public.is_staff());

-- ============================================================
-- employee_policies
-- ============================================================

CREATE POLICY "admin_manage_policies" ON employee_policies
  FOR ALL USING (public.is_admin());

CREATE POLICY "staff_read_policies" ON employee_policies
  FOR SELECT USING (public.is_staff());

-- ============================================================
-- availability
-- ============================================================

CREATE POLICY "staff_manage_availability_defaults" ON availability_defaults
  FOR ALL USING (public.is_staff());

CREATE POLICY "employee_manage_own_defaults" ON availability_defaults
  FOR ALL USING (
    employee_id IN (SELECT id FROM employees WHERE user_id = auth.uid())
  );

CREATE POLICY "staff_manage_availability_overrides" ON availability_overrides
  FOR ALL USING (public.is_staff());

CREATE POLICY "employee_manage_own_overrides" ON availability_overrides
  FOR ALL USING (
    employee_id IN (SELECT id FROM employees WHERE user_id = auth.uid())
  );

-- ============================================================
-- assignments
-- ============================================================

CREATE POLICY "staff_manage_assignments" ON assignments
  FOR ALL USING (public.is_staff());

CREATE POLICY "employee_read_own_assignments" ON assignments
  FOR SELECT USING (
    employee_id IN (SELECT id FROM employees WHERE user_id = auth.uid())
  );

-- ============================================================
-- agent_runs
-- ============================================================

CREATE POLICY "staff_manage_agent_runs" ON agent_runs
  FOR ALL USING (public.is_staff());

-- ============================================================
-- timesheets
-- ============================================================

CREATE POLICY "staff_manage_timesheets" ON timesheets
  FOR ALL USING (public.is_staff());

CREATE POLICY "employee_manage_own_timesheets" ON timesheets
  FOR ALL USING (
    assignment_id IN (
      SELECT a.id FROM assignments a
      JOIN employees e ON a.employee_id = e.id
      WHERE e.user_id = auth.uid()
    )
  );

-- ============================================================
-- billing: monthly_credit_runs, credits, client_invoices
-- ============================================================

CREATE POLICY "staff_manage_credit_runs" ON monthly_credit_runs
  FOR ALL USING (public.is_staff());

CREATE POLICY "staff_manage_credits" ON credits
  FOR ALL USING (public.is_staff());

CREATE POLICY "employee_read_own_credits" ON credits
  FOR SELECT USING (
    employee_id IN (SELECT id FROM employees WHERE user_id = auth.uid())
  );

CREATE POLICY "staff_manage_invoices" ON client_invoices
  FOR ALL USING (public.is_staff());

CREATE POLICY "client_read_own_invoices" ON client_invoices
  FOR SELECT USING (
    client_id IN (SELECT client_id FROM client_users WHERE user_id = auth.uid())
  );

-- ============================================================
-- communications
-- ============================================================

CREATE POLICY "staff_manage_communications" ON communications
  FOR ALL USING (public.is_staff());

-- ============================================================
-- jveg_rates (read for all authenticated, write for admin)
-- ============================================================

CREATE POLICY "authenticated_read_jveg" ON jveg_rates
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "admin_manage_jveg" ON jveg_rates
  FOR ALL USING (public.is_admin());
