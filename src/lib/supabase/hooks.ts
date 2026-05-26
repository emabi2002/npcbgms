'use client';

import { useState, useEffect, useCallback } from 'react';
import { getSupabaseClient } from './client';

// Generic hook for fetching data from any table
export function useSupabaseQuery<T>(
  table: string,
  options?: {
    select?: string;
    filter?: { column: string; value: unknown }[];
    orderBy?: { column: string; ascending?: boolean };
    limit?: number;
  }
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const supabase = getSupabaseClient();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from(table)
        .select(options?.select || '*');

      // Apply filters
      if (options?.filter) {
        for (const f of options.filter) {
          query = query.eq(f.column as string, f.value as string | number | boolean);
        }
      }

      // Apply ordering
      if (options?.orderBy) {
        query = query.order(options.orderBy.column, {
          ascending: options.orderBy.ascending ?? true,
        });
      }

      // Apply limit
      if (options?.limit) {
        query = query.limit(options.limit);
      }

      const { data: result, error: queryError } = await query;

      if (queryError) throw queryError;
      setData((result as T[]) || []);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [supabase, table, options?.select, options?.filter, options?.orderBy, options?.limit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// Hook for dashboard statistics
export function useDashboardStats() {
  const [stats, setStats] = useState({
    total_resolutions: 0,
    open_resolutions: 0,
    overdue_resolutions: 0,
    total_issues: 0,
    open_issues: 0,
    high_risk_issues: 0,
    total_contracts: 0,
    contracts_at_risk: 0,
    expiring_contracts: 0,
    pending_nec_approvals: 0,
    pending_legal_clearances: 0,
    open_audit_findings: 0,
    overdue_actions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const supabase = getSupabaseClient();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch counts from each table
        const [
          resolutions,
          issues,
          contracts,
          audits,
          actions,
        ] = await Promise.all([
          supabase.from('board_resolutions').select('id, status'),
          supabase.from('procurement_issues').select('id, status, risk_level, escalation_status, category'),
          supabase.from('contracts').select('id, status, risk_status'),
          supabase.from('audit_findings').select('id, status'),
          supabase.from('action_items').select('id, status'),
        ]);

        interface ResolutionRow { id: string; status: string }
        interface IssueRow { id: string; status: string; risk_level: string; escalation_status: string; category: string }
        interface ContractRow { id: string; status: string; risk_status: string }
        interface AuditRow { id: string; status: string }
        interface ActionRow { id: string; status: string }

        const resolutionData = (resolutions.data || []) as ResolutionRow[];
        const issueData = (issues.data || []) as IssueRow[];
        const contractData = (contracts.data || []) as ContractRow[];
        const auditData = (audits.data || []) as AuditRow[];
        const actionData = (actions.data || []) as ActionRow[];

        setStats({
          total_resolutions: resolutionData.length,
          open_resolutions: resolutionData.filter(r => r.status === 'open' || r.status === 'in_progress').length,
          overdue_resolutions: resolutionData.filter(r => r.status === 'overdue').length,
          total_issues: issueData.length,
          open_issues: issueData.filter(i => i.status === 'open').length,
          high_risk_issues: issueData.filter(i => i.risk_level === 'high' || i.risk_level === 'critical').length,
          total_contracts: contractData.length,
          contracts_at_risk: contractData.filter(c => c.risk_status === 'high' || c.risk_status === 'critical').length,
          expiring_contracts: contractData.filter(c => c.status === 'expiring').length,
          pending_nec_approvals: issueData.filter(i => i.escalation_status === 'escalated_to_nec').length,
          pending_legal_clearances: issueData.filter(i => i.category === 'legal_issue' && i.status === 'open').length,
          open_audit_findings: auditData.filter(a => a.status === 'open' || a.status === 'in_progress').length,
          overdue_actions: actionData.filter(a => a.status === 'overdue').length,
        });
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [supabase]);

  return { stats, loading, error };
}

// Hook for mutations
export function useSupabaseMutation(table: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const supabase = getSupabaseClient();

  const insert = async <T extends Record<string, unknown>>(data: T) => {
    setLoading(true);
    setError(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: result, error: insertError } = await (supabase.from(table) as any)
        .insert(data)
        .select()
        .single();

      if (insertError) throw insertError;
      return { data: result, error: null };
    } catch (err) {
      setError(err as Error);
      return { data: null, error: err as Error };
    } finally {
      setLoading(false);
    }
  };

  const update = async <T extends Record<string, unknown>>(id: string, data: T) => {
    setLoading(true);
    setError(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: result, error: updateError } = await (supabase.from(table) as any)
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (updateError) throw updateError;
      return { data: result, error: null };
    } catch (err) {
      setError(err as Error);
      return { data: null, error: err as Error };
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string, soft = true) => {
    setLoading(true);
    setError(null);
    try {
      if (soft) {
        // Soft delete - set is_deleted flag
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error: deleteError } = await (supabase.from(table) as any)
          .update({ is_deleted: true, deleted_at: new Date().toISOString() })
          .eq('id', id);

        if (deleteError) throw deleteError;
      } else {
        // Hard delete
        const { error: deleteError } = await supabase.from(table).delete().eq('id', id);

        if (deleteError) throw deleteError;
      }
      return { error: null };
    } catch (err) {
      setError(err as Error);
      return { error: err as Error };
    } finally {
      setLoading(false);
    }
  };

  return { insert, update, remove, loading, error };
}
