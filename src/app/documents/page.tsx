'use client';

import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import {
  FolderOpen,
  Upload,
  Search,
  FileText,
  File,
  FileSpreadsheet,
  FileImage,
  Download,
  Eye,
  MoreVertical,
  Grid,
  List,
  Filter,
  FolderPlus,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const documentTypes = [
  { type: 'board_paper', label: 'Board Papers', icon: FileText, count: 24, color: 'text-blue-600 bg-blue-100' },
  { type: 'board_minutes', label: 'Board Minutes', icon: FileText, count: 18, color: 'text-purple-600 bg-purple-100' },
  { type: 'resolution', label: 'Resolutions', icon: File, count: 47, color: 'text-green-600 bg-green-100' },
  { type: 'contract_document', label: 'Contract Documents', icon: FileSpreadsheet, count: 156, color: 'text-orange-600 bg-orange-100' },
  { type: 'legal_opinion', label: 'Legal Opinions', icon: FileText, count: 12, color: 'text-red-600 bg-red-100' },
  { type: 'audit_report', label: 'Audit Reports', icon: FileText, count: 8, color: 'text-yellow-600 bg-yellow-100' },
  { type: 'compliance_document', label: 'Compliance Documents', icon: File, count: 22, color: 'text-cyan-600 bg-cyan-100' },
  { type: 'procurement_submission', label: 'Procurement Submissions', icon: FileSpreadsheet, count: 89, color: 'text-indigo-600 bg-indigo-100' },
];

const recentDocuments = [
  { id: '1', name: 'Board Resolution BR_2026_001.pdf', type: 'resolution', size: '245 KB', date: '2026-05-20', uploader: 'Board Secretary' },
  { id: '2', name: 'Q2_2026_Board_Meeting_Minutes.docx', type: 'board_minutes', size: '1.2 MB', date: '2026-05-15', uploader: 'Board Secretary' },
  { id: '3', name: 'Contract_NPC_CONT_2025_001.pdf', type: 'contract_document', size: '3.4 MB', date: '2026-05-10', uploader: 'Contract Manager' },
  { id: '4', name: 'Audit_Report_Q1_2026.pdf', type: 'audit_report', size: '2.1 MB', date: '2026-05-08', uploader: 'Audit Officer' },
  { id: '5', name: 'Legal_Opinion_Contract_Dispute.pdf', type: 'legal_opinion', size: '890 KB', date: '2026-05-05', uploader: 'Legal Counsel' },
];

export default function DocumentsPage() {
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [searchTerm, setSearchTerm] = useState('');

  const getFileIcon = (type: string) => {
    const docType = documentTypes.find(d => d.type === type);
    if (docType) {
      const Icon = docType.icon;
      return <Icon className={`h-5 w-5 ${docType.color.split(' ')[0]}`} />;
    }
    return <FileText className="h-5 w-5 text-gray-500" />;
  };

  return (
    <MainLayout>
      <PageHeader
        title="Document Repository"
        description="Centralized storage for all governance documents"
        icon={FolderOpen}
        breadcrumbs={[
          { label: 'Dashboard', href: '/' },
          { label: 'Documents' },
        ]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline">
              <FolderPlus className="h-4 w-4 mr-1" />
              New Folder
            </Button>
            <Button onClick={() => setIsUploadOpen(true)} className="bg-green-600 hover:bg-green-700">
              <Upload className="h-4 w-4 mr-1" />
              Upload
            </Button>
          </div>
        }
      />

      {/* Document Categories */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {documentTypes.map((docType) => {
          const Icon = docType.icon;
          return (
            <Card key={docType.type} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${docType.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{docType.label}</p>
                    <p className="text-xs text-gray-500">{docType.count} files</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg border shadow-sm mb-6">
        <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Select defaultValue="all">
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Document Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {documentTypes.map((type) => (
                  <SelectItem key={type.type} value={type.type}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
            <div className="flex border rounded-md">
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="icon"
                className="rounded-r-none"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="icon"
                className="rounded-l-none"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Documents */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="px-4 py-3 border-b">
          <h3 className="text-sm font-semibold text-gray-800">Recent Documents</h3>
        </div>

        {viewMode === 'list' ? (
          <div className="divide-y">
            {recentDocuments.map((doc) => (
              <div key={doc.id} className="px-4 py-3 hover:bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {getFileIcon(doc.type)}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                    <p className="text-xs text-gray-500">
                      {doc.size} | Uploaded by {doc.uploader} on {doc.date}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Rename</DropdownMenuItem>
                      <DropdownMenuItem>Move</DropdownMenuItem>
                      <DropdownMenuItem>Share</DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {recentDocuments.map((doc) => (
              <div key={doc.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex justify-center mb-3">
                  <div className="p-4 bg-gray-100 rounded-lg">
                    {getFileIcon(doc.type)}
                  </div>
                </div>
                <p className="text-sm font-medium text-gray-900 truncate text-center">{doc.name}</p>
                <p className="text-xs text-gray-500 text-center mt-1">{doc.size}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Dialog */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
            <DialogDescription>
              Upload a new document to the repository
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="h-10 w-10 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600 mb-1">
                Drag and drop files here, or click to browse
              </p>
              <p className="text-xs text-gray-400">
                Supported formats: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG
              </p>
              <Button variant="outline" size="sm" className="mt-4">
                Browse Files
              </Button>
            </div>

            <div>
              <Label>Document Type</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select document type" />
                </SelectTrigger>
                <SelectContent>
                  {documentTypes.map((type) => (
                    <SelectItem key={type.type} value={type.type}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Related Entity (Optional)</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Link to resolution, contract, etc." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="resolution">Board Resolution</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="meeting">Board Meeting</SelectItem>
                  <SelectItem value="audit">Audit Finding</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Tags (Optional)</Label>
              <Input placeholder="Enter tags separated by commas" className="mt-1" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUploadOpen(false)}>Cancel</Button>
            <Button className="bg-green-600 hover:bg-green-700">Upload</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
