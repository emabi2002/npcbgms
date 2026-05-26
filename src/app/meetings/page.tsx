'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { RiskIndicator } from '@/components/ui/risk-indicator';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Users,
  Plus,
  Eye,
  Calendar,
  Clock,
  MapPin,
  CheckSquare,
  AlertCircle,
  FileText,
  Brain,
  PlayCircle,
} from 'lucide-react';
import { boardMeetings, actionItems, getUserById } from '@/lib/seed-data';
import type { BoardMeeting, ActionItem } from '@/types';
import { format } from 'date-fns';

export default function MeetingsPage() {
  const [selectedMeeting, setSelectedMeeting] = useState<BoardMeeting | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'meetings' | 'actions'>('meetings');

  const meetingColumns: Column<BoardMeeting>[] = [
    {
      key: 'title',
      header: 'Meeting Title',
      sortable: true,
      render: (item) => (
        <div>
          <p className="font-medium text-gray-900">{item.title}</p>
          <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {item.location || 'TBD'}
          </p>
        </div>
      ),
    },
    {
      key: 'meeting_date',
      header: 'Date & Time',
      sortable: true,
      width: '180px',
      render: (item) => (
        <div>
          <p className="font-medium">{format(new Date(item.meeting_date), 'dd MMM yyyy')}</p>
          <p className="text-xs text-gray-500">
            {item.start_time} - {item.end_time || 'TBD'}
          </p>
        </div>
      ),
    },
    {
      key: 'attendees',
      header: 'Attendees',
      width: '100px',
      render: (item) => (
        <span className="text-sm">{item.attendees.length} members</span>
      ),
    },
    {
      key: 'agenda_items',
      header: 'Agenda',
      width: '100px',
      render: (item) => (
        <span className="text-sm">{item.agenda_items.length} items</span>
      ),
    },
    {
      key: 'decisions',
      header: 'Decisions',
      width: '100px',
      render: (item) => (
        <span className="text-sm">{item.decisions.length} made</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      width: '120px',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      key: 'actions',
      header: '',
      width: '50px',
      render: (item) => (
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedMeeting(item);
            setIsDetailOpen(true);
          }}
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  const actionColumns: Column<ActionItem>[] = [
    {
      key: 'title',
      header: 'Action Item',
      sortable: true,
      render: (item) => (
        <div className="max-w-sm">
          <p className="font-medium text-gray-900 truncate">{item.title}</p>
          <p className="text-xs text-gray-500 mt-0.5 capitalize">{item.source_type}</p>
        </div>
      ),
    },
    {
      key: 'responsible_officer_id',
      header: 'Responsible',
      sortable: true,
      width: '150px',
      render: (item) => (
        <span className="text-sm">{getUserById(item.responsible_officer_id)?.full_name}</span>
      ),
    },
    {
      key: 'due_date',
      header: 'Due Date',
      sortable: true,
      width: '110px',
      render: (item) => {
        const isOverdue = new Date(item.due_date) < new Date() && item.status !== 'completed';
        return (
          <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
            {format(new Date(item.due_date), 'dd MMM yyyy')}
          </span>
        );
      },
    },
    {
      key: 'priority',
      header: 'Priority',
      width: '100px',
      render: (item) => <RiskIndicator level={item.priority} size="sm" />,
    },
    {
      key: 'recurring',
      header: 'Type',
      width: '90px',
      render: (item) => (
        <span className={`text-xs px-2 py-1 rounded ${item.recurring ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
          {item.recurring ? 'Recurring' : 'One-time'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      width: '120px',
      render: (item) => <StatusBadge status={item.status} />,
    },
  ];

  const overdueCount = actionItems.filter(a => a.status === 'overdue').length;
  const pendingCount = actionItems.filter(a => a.status === 'pending').length;

  return (
    <MainLayout>
      <PageHeader
        title="Meetings & Action Tracking"
        description="Manage board meetings, agenda items, and action tracking"
        icon={Users}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Meetings & Actions' },
        ]}
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-1" />
            Schedule Meeting
          </Button>
        }
      />

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center gap-2 text-gray-500 mb-1">
            <Calendar className="h-4 w-4" />
            <span className="text-xs">Total Meetings</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{boardMeetings.length}</div>
        </div>
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="flex items-center gap-2 text-blue-600 mb-1">
            <PlayCircle className="h-4 w-4" />
            <span className="text-xs">Upcoming</span>
          </div>
          <div className="text-2xl font-bold text-blue-700">
            {boardMeetings.filter(m => m.status === 'scheduled').length}
          </div>
        </div>
        <div className="bg-green-50 rounded-lg border border-green-200 p-4">
          <div className="flex items-center gap-2 text-green-600 mb-1">
            <CheckSquare className="h-4 w-4" />
            <span className="text-xs">Total Actions</span>
          </div>
          <div className="text-2xl font-bold text-green-700">{actionItems.length}</div>
        </div>
        <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-4">
          <div className="flex items-center gap-2 text-yellow-600 mb-1">
            <Clock className="h-4 w-4" />
            <span className="text-xs">Pending</span>
          </div>
          <div className="text-2xl font-bold text-yellow-700">{pendingCount}</div>
        </div>
        <div className="bg-red-50 rounded-lg border border-red-200 p-4">
          <div className="flex items-center gap-2 text-red-600 mb-1">
            <AlertCircle className="h-4 w-4" />
            <span className="text-xs">Overdue</span>
          </div>
          <div className="text-2xl font-bold text-red-700">{overdueCount}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="border-b px-4">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('meetings')}
              className={`py-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'meetings'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Board Meetings
            </button>
            <button
              onClick={() => setActiveTab('actions')}
              className={`py-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'actions'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Action Items
              {overdueCount > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                  {overdueCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="p-0">
          {activeTab === 'meetings' ? (
            <DataTable
              data={boardMeetings}
              columns={meetingColumns}
              searchPlaceholder="Search meetings..."
              onRowClick={(item) => {
                setSelectedMeeting(item);
                setIsDetailOpen(true);
              }}
              showPagination={false}
            />
          ) : (
            <DataTable
              data={actionItems}
              columns={actionColumns}
              searchPlaceholder="Search actions..."
            />
          )}
        </div>
      </div>

      {/* AI Summary Card */}
      <Card className="mt-6 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Brain className="h-4 w-4 text-purple-600" />
            AI Meeting Summary (Coming Soon)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">
            Future AI features will automatically generate meeting summaries, extract action items,
            and identify recurring unresolved issues across meetings.
          </p>
        </CardContent>
      </Card>

      {/* Meeting Detail Sheet */}
      <Sheet open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {selectedMeeting && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selectedMeeting.status} />
                </div>
                <SheetTitle className="text-left mt-2">{selectedMeeting.title}</SheetTitle>
                <SheetDescription className="text-left flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(selectedMeeting.meeting_date), 'dd MMMM yyyy')}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {selectedMeeting.start_time} - {selectedMeeting.end_time || 'TBD'}
                  </span>
                </SheetDescription>
              </SheetHeader>

              <Tabs defaultValue="agenda" className="mt-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="agenda">Agenda</TabsTrigger>
                  <TabsTrigger value="attendees">Attendees</TabsTrigger>
                  <TabsTrigger value="decisions">Decisions</TabsTrigger>
                  <TabsTrigger value="minutes">Minutes</TabsTrigger>
                </TabsList>

                <TabsContent value="agenda" className="mt-4">
                  {selectedMeeting.agenda_items.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">No agenda items</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedMeeting.agenda_items.map((item) => (
                        <div key={item.id} className="border rounded-lg p-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="text-xs bg-gray-100 px-2 py-0.5 rounded mr-2">
                                {item.order}
                              </span>
                              <span className="font-medium text-sm">{item.title}</span>
                              {item.presenter && (
                                <p className="text-xs text-gray-500 mt-1">
                                  Presenter: {item.presenter}
                                </p>
                              )}
                            </div>
                            <StatusBadge status={item.status} size="sm" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="attendees" className="mt-4">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-xs text-gray-500">Attendees ({selectedMeeting.attendees.length})</Label>
                      <div className="mt-2 space-y-1">
                        {selectedMeeting.attendees.map((id) => {
                          const user = getUserById(id);
                          return (
                            <div key={id} className="flex items-center gap-2 p-2 bg-green-50 rounded">
                              <CheckSquare className="h-4 w-4 text-green-600" />
                              <span className="text-sm">{user?.full_name}</span>
                              <span className="text-xs text-gray-500">({user?.title})</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    {selectedMeeting.apologies.length > 0 && (
                      <div>
                        <Label className="text-xs text-gray-500">Apologies ({selectedMeeting.apologies.length})</Label>
                        <div className="mt-2 space-y-1">
                          {selectedMeeting.apologies.map((id) => {
                            const user = getUserById(id);
                            return (
                              <div key={id} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                                <span className="text-sm text-gray-600">{user?.full_name}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="decisions" className="mt-4">
                  {selectedMeeting.decisions.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">No decisions recorded</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedMeeting.decisions.map((decision, index) => (
                        <div key={index} className="border rounded-lg p-3">
                          <p className="text-sm">{decision}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="minutes" className="mt-4">
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm">No minutes uploaded</p>
                    <Button variant="outline" size="sm" className="mt-4">
                      Upload Minutes
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Create Meeting Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Schedule Board Meeting</DialogTitle>
            <DialogDescription>Create a new board meeting</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div>
              <Label>Meeting Title</Label>
              <Input placeholder="e.g., Regular Board Meeting Q3 2026" className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Date</Label>
                <Input type="date" className="mt-1" />
              </div>
              <div>
                <Label>Location</Label>
                <Input placeholder="NPC Board Room" className="mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start Time</Label>
                <Input type="time" className="mt-1" />
              </div>
              <div>
                <Label>End Time</Label>
                <Input type="time" className="mt-1" />
              </div>
            </div>
            <div>
              <Label>Initial Agenda Items</Label>
              <Textarea placeholder="Enter agenda items (one per line)" className="mt-1" rows={4} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button className="bg-green-600 hover:bg-green-700">Schedule Meeting</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
