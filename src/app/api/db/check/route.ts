import { createAdminClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

const expectedTables = [
  'departments',
  'users',
  'board_meetings',
  'board_resolutions',
  'action_items',
  'procurement_issues',
  'contracts',
  'audit_findings',
  'documents',
  'notifications',
  'comments',
  'activity_logs',
];

export async function GET() {
  try {
    const supabase = createAdminClient();

    // Try to check each expected table by querying it
    const tableChecks = await Promise.all(
      expectedTables.map(async (tableName) => {
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const { count, error } = await (supabase as any)
            .from(tableName)
            .select('*', { count: 'exact', head: true });

          return {
            table: tableName,
            exists: !error,
            count: count || 0,
            error: error?.message,
          };
        } catch (e) {
          return {
            table: tableName,
            exists: false,
            count: 0,
            error: (e as Error).message,
          };
        }
      })
    );

    const existingTablesList = tableChecks.filter(t => t.exists);
    const missingTables = tableChecks.filter(t => !t.exists);

    return NextResponse.json({
      success: true,
      existingTables: existingTablesList,
      missingTables: missingTables.map(t => t.table),
      allTablesExist: missingTables.length === 0,
      summary: {
        expected: expectedTables.length,
        found: existingTablesList.length,
        missing: missingTables.length,
      },
    });
  } catch (error) {
    console.error('Check error:', error);
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
