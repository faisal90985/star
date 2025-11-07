
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import type { AuthProps, EmergencyContact } from '@/app/lib/types';
import EmergencyContactCard from '@/components/emergency-contact-card';
import EmergencyContactFormDialog from '@/components/modals/emergency-contact-form-dialog';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useFirestore } from '@/firebase';
import { collection, Timestamp } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const EmergencyTab = ({isAdminLoggedIn}: AuthProps) => {
    const { toast } = useToast();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const firestore = useFirestore();

    const contactsCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'emergency_contacts') : null, [firestore]);
    const { data: contacts, isLoading, error } = useCollection<EmergencyContact>(contactsCollectionRef);

    const handleSaveContact = async (contactData: Omit<EmergencyContact, 'id' | 'timestamp'>) => {
        if (!firestore) return;
        const newContact = {
          ...contactData,
          timestamp: Timestamp.now(),
        };
        addDocumentNonBlocking(collection(firestore, 'emergency_contacts'), newContact);
        toast({ title: 'Contact added successfully!' });
        setIsFormOpen(false);
    }
  
  return (
     <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-headline">Emergency Contacts</CardTitle>
          {isAdminLoggedIn && (
             <Button size="sm" onClick={() => setIsFormOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Contact
            </Button>
          )}
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && <p>Loading contacts...</p>}
          {error && <p className="text-destructive text-center col-span-full">Error loading contacts: {error.message}</p>}
          {!isLoading && !error && contacts && contacts.map(contact => (
            <EmergencyContactCard key={contact.id} contact={contact} />
          ))}
        </CardContent>
      </Card>
      
      <EmergencyContactFormDialog 
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveContact}
      />

    </div>
  );
};

export default EmergencyTab;
