'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Database,
  Play,
  CheckCircle,
  AlertCircle,
  Loader2,
  Copy,
  ExternalLink,
  RefreshCw,
  Search,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TableStatus {
  table: string;
  exists: boolean;
  count: number;
  error?: string;
}

interface CheckResult {
  success: boolean;
  existingTables: TableStatus[];
  missingTables: string[];
  allTablesExist: boolean;
  summary: {
    expected: number;
    found: number;
    missing: number;
  };
}

interface ResetResult {
  success: boolean;
  message: string;
  manualStepsRequired?: boolean;
  sql?: {
    combined: string;
  };
  instructions?: string[];
}

export default function SetupPage() {
  const [checkLoading, setCheckLoading] = useState(false);
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);

  const [resetLoading, setResetLoading] = useState(false);
  const [resetResult, setResetResult] = useState<ResetResult | null>(null);

  const [seedLoading, setSeedLoading] = useState(false);
  const [seedResult, setSeedResult] = useState<{ success: boolean; message: string } | null>(null);

  const [copied, setCopied] = useState(false);
  const [showSQL, setShowSQL] = useState(false);

  const handleCheckDatabase = async () => {
    setCheckLoading(true);
    setCheckResult(null);

    try {
      const response = await fetch('/api/db/check');
      const data = await response.json();
      setCheckResult(data);
    } catch (error) {
      setCheckResult({
        success: false,
        existingTables: [],
        missingTables: [],
        allTablesExist: false,
        summary: { expected: 0, found: 0, missing: 0 },
      });
    } finally {
      setCheckLoading(false);
    }
  };

  const handleResetDatabase = async () => {
    setResetLoading(true);
    setResetResult(null);

    try {
      const response = await fetch('/api/db/reset', {
        method: 'POST',
      });
      const data = await response.json();
      setResetResult(data);
      if (data.sql) {
        setShowSQL(true);
      }
    } catch (error) {
      setResetResult({
        success: false,
        message: (error as Error).message,
      });
    } finally {
      setResetLoading(false);
    }
  };

  const handleSeedDatabase = async () => {
    setSeedLoading(true);
    setSeedResult(null);

    try {
      const response = await fetch('/api/seed', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        setSeedResult({
          success: true,
          message: `Database seeded successfully! Created: ${JSON.stringify(data.counts)}`,
        });
      } else {
        setSeedResult({
          success: false,
          message: data.error || 'Failed to seed database',
        });
      }
    } catch (error) {
      setSeedResult({
        success: false,
        message: (error as Error).message,
      });
    } finally {
      setSeedLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <MainLayout>
      <PageHeader
        title="Database Setup"
        description="Initialize and seed the NPC Governance database"
        icon={Database}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Administration' },
          { label: 'Database Setup' },
        ]}
      />

      <div className="space-y-6">
        {/* Step 1: Check Database */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-blue-600" />
              Step 1: Check Database Schema
            </CardTitle>
            <CardDescription>
              Verify which tables exist in your Supabase database
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleCheckDatabase}
              disabled={checkLoading}
              variant="outline"
            >
              {checkLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Check Database
                </>
              )}
            </Button>

            {checkResult && (
              <div className="space-y-3">
                <Alert variant={checkResult.allTablesExist ? 'default' : 'destructive'}>
                  {checkResult.allTablesExist ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertTitle>
                    {checkResult.allTablesExist ? 'Schema Complete' : 'Schema Incomplete'}
                  </AlertTitle>
                  <AlertDescription>
                    Found {checkResult.summary.found} of {checkResult.summary.expected} expected tables.
                    {checkResult.summary.missing > 0 && ` Missing: ${checkResult.summary.missing} tables.`}
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {checkResult.existingTables.map((t) => (
                    <div key={t.table} className="flex items-center gap-2 p-2 bg-green-50 rounded border border-green-200">
                      <Check className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-mono">{t.table}</span>
                      <span className="text-xs text-gray-500 ml-auto">({t.count})</span>
                    </div>
                  ))}
                  {checkResult.missingTables.map((table) => (
                    <div key={table} className="flex items-center gap-2 p-2 bg-red-50 rounded border border-red-200">
                      <X className="h-4 w-4 text-red-600" />
                      <span className="text-sm font-mono">{table}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 2: Reset/Create Schema */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-orange-600" />
              Step 2: Reset & Create Schema
            </CardTitle>
            <CardDescription>
              Generate SQL to drop existing tables and create fresh schema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Warning:</strong> This will generate SQL that deletes ALL existing data.
                Make sure you have a backup if needed.
              </p>
            </div>

            <Button
              onClick={handleResetDatabase}
              disabled={resetLoading}
              variant="destructive"
            >
              {resetLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating SQL...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Generate Reset SQL
                </>
              )}
            </Button>

            {resetResult && (
              <div className="space-y-3">
                <Alert variant={resetResult.success ? 'default' : 'destructive'}>
                  {resetResult.success ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertTitle>{resetResult.success ? 'SQL Generated' : 'Error'}</AlertTitle>
                  <AlertDescription>{resetResult.message}</AlertDescription>
                </Alert>

                {resetResult.instructions && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="font-medium text-blue-800 mb-2">Instructions:</p>
                    <ol className="list-decimal list-inside text-sm text-blue-700 space-y-1">
                      {resetResult.instructions.map((instruction, i) => (
                        <li key={i}>{instruction}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {resetResult.sql && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">Complete SQL Script:</p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowSQL(!showSQL)}
                        >
                          {showSQL ? 'Hide SQL' : 'Show SQL'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(resetResult.sql!.combined)}
                        >
                          {copied ? (
                            <>
                              <Check className="h-4 w-4 mr-1" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 mr-1" />
                              Copy SQL
                            </>
                          )}
                        </Button>
                        <a
                          href="https://supabase.com/dashboard/project/ncmbigysgiobxksvuaoj/sql"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button variant="default" size="sm">
                            <ExternalLink className="h-4 w-4 mr-1" />
                            Open SQL Editor
                          </Button>
                        </a>
                      </div>
                    </div>

                    {showSQL && (
                      <ScrollArea className="h-96 w-full rounded border">
                        <pre className="p-4 text-xs font-mono bg-gray-900 text-gray-100">
                          {resetResult.sql.combined}
                        </pre>
                      </ScrollArea>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 3: Seed Database */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="h-5 w-5 text-green-600" />
              Step 3: Seed Database
            </CardTitle>
            <CardDescription>
              Populate the database with sample data for testing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {seedResult && (
              <Alert variant={seedResult.success ? 'default' : 'destructive'}>
                {seedResult.success ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertTitle>{seedResult.success ? 'Success' : 'Error'}</AlertTitle>
                <AlertDescription>{seedResult.message}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleSeedDatabase}
                disabled={seedLoading}
                className="bg-green-600 hover:bg-green-700"
              >
                {seedLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Seeding...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Seed Database
                  </>
                )}
              </Button>
            </div>

            <p className="text-sm text-gray-500">
              This will create sample departments, board meetings, resolutions, contracts, and other test data.
              Run this AFTER the schema has been created in the SQL Editor.
            </p>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://supabase.com/dashboard/project/ncmbigysgiobxksvuaoj/sql"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  SQL Editor
                </Button>
              </a>
              <a
                href="https://supabase.com/dashboard/project/ncmbigysgiobxksvuaoj/editor"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Table Editor
                </Button>
              </a>
              <a
                href="https://supabase.com/dashboard/project/ncmbigysgiobxksvuaoj/auth/users"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Auth Users
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
