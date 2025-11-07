
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { villaData } from '@/app/lib/villa-data';
import type { Complaint, AuthProps } from '@/app/lib/types';
import { PlusCircle, FileText } from 'lucide-react';
import ComplaintFormDialog from '@/components/modals/complaint-form-dialog';
import ComplaintCard from '@/components/complaint-card';
import { useCollection, useFirestore } from '@/firebase';
import { collection, Timestamp, doc } from 'firebase/firestore';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

const ComplaintsTab = ({ isAdminLoggedIn, isManagementLoggedIn }: AuthProps) => {
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const firestore = useFirestore();

  const complaintsCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'complaints') : null, [firestore]);
  const { data: complaints, isLoading, error } = useCollection<Complaint>(complaintsCollectionRef);

  const handlePostComplaintClick = () => {
    setIsFormOpen(true);
  };

  const handleSaveComplaint = async (complaintData: Omit<Complaint, 'id' | 'timestamp' | 'noted' | 'resolved'>) => {
    if (!firestore) return;
    const newComplaint = {
      ...complaintData,
      noted: false,
      resolved: false,
      timestamp: Timestamp.now(),
    };
    
    addDocumentNonBlocking(collection(firestore, 'complaints'), newComplaint);
    toast({ title: `Complaint submitted!` });
    setIsFormOpen(false);
  };

  const handleStatusChange = async (id: string, field: 'noted' | 'resolved', value: boolean) => {
    if (!firestore) return;
    const complaintRef = doc(firestore, 'complaints', id);
    let updateData: Partial<Complaint> = { [field]: value };

    if (field === 'resolved' && value) {
      updateData.resolvedDate = Timestamp.now();
    }
    
    updateDocumentNonBlocking(complaintRef, updateData);
    toast({ title: `Complaint status updated.` });
  };

  const sortedComplaints = complaints 
    ? [...complaints].sort((a, b) => (b.timestamp as Timestamp).toMillis() - (a.timestamp as Timestamp).toMillis())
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
