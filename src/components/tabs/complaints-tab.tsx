
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { villaData } from '@/app/lib/villa-data';
import type { Complaint, AuthProps } from '@/app/lib/types';
import { PlusCircle, FileText } from 'lucide-react';
import ComplaintFormDialog from '@/components/modals/complaint-form-dialog';
import ComplaintCard from '@/components/complaint-card';
import { useToast } from '@/hooks/use-toast';

const ComplaintsTab = ({ isAdminLoggedIn, isManagementLoggedIn }: AuthProps) => {
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  const [complaints, setComplaints] = useState<Complaint[]>([
      { id: '1', villa: 'A-001', title: 'Street light not working', description: 'The light outside my house is flickering.', noted: true, resolved: false, timestamp: new Date(Date.now() - 24 * 3600 * 1000) },
      { id: '2', villa: 'B-123', title: 'Water leakage', description: 'There is a water leakage issue near the park.', noted: false, resolved: false, timestamp: new Date() },
  ]);
  const isLoading = false;
  const error = null;

  const handlePostComplaintClick = () => {
    setIsFormOpen(true);
  };

  const handleSaveComplaint = (complaintData: Omit<Complaint, 'id' | 'timestamp' | 'noted' | 'resolved'>) => {
    const newComplaint = {
      ...complaintData,
      id: (Math.random() + 1).toString(36).substring(7),
      noted: false,
      resolved: false,
      timestamp: new Date(),
    };
    
    setComplaints(prev => [newComplaint, ...prev]);
    toast({ title: `Complaint submitted!` });
    setIsFormOpen(false);
  };

  const handleStatusChange = (id: string, field: 'noted' | 'resolved', value: boolean) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        const updated = { ...c, [field]: value };
        if (field === 'resolved' && value) {
          updated.resolvedDate = new Date();
        }
        return updated;
      }
      return c;
    }));
    toast({ title: `Complaint status updated.` });
  };

  const sortedComplaints = complaints 
    ? [...complaints].sort((a, b) => new Date(b.timestamp as any).getTime() - new Date(a.timestamp as any).getTime())
    : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-headline">Complaints</CardTitle>
          <Button size="sm" onClick={handlePostComplaintClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Post Complaint
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading && <p>Loading complaints...</p>}
          {error && <p className="text-destructive text-center">Error loading complaints: {error.message}</p>}
          {!isLoading && !error && sortedComplaints.length > 0 ? (
            sortedComplaints.map(complaint => (
              <ComplaintCard
                key={complaint.id}
                complaint={complaint}
                onStatusChange={handleStatusChange}
                canManage={isAdminLoggedIn || isManagementLoggedIn}
              />
            ))
          ) : (
            !isLoading && !error && (
            <div className="text-center text-muted-foreground py-10">
              <FileText className="mx-auto h-12 w-12" />
              <p className="mt-4">No complaints submitted yet.</p>
            </div>
            )
          )}
        </CardContent>
      </Card>
      
      <ComplaintFormDialog
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveComplaint}
        villaData={villaData}
      />
    </div>
  );
};

export default ComplaintsTab;
