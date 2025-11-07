
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import type { AuthProps, EmergencyContact } from '@/app/lib/types';
import EmergencyContactCard from '@/components/emergency-contact-card';
import EmergencyContactFormDialog from '@/components/modals/emergency-contact-form-dialog';
import { useToast } from '@/hooks/use-toast';

const EmergencyTab = ({isAdminLoggedIn}: AuthProps) => {
    const { toast } = useToast();
    const [isFormOpen, setIsFormOpen] = useState(false);
    
    const [contacts, setContacts] = useState<EmergencyContact[]>([
        { id: '1', type: 'Plumber', name: 'Ali Hasan', phone: '0300-1112233', description: '24/7 service', timestamp: new Date() },
        { id: '2', type: 'Electrician', name: 'Rizwan Khan', phone: '0333-4455667', description: 'Available from 9am to 9pm', timestamp: new Date() },
    ]);
    const isLoading = false;
    const error = null;

    const handleSaveContact = (contactData: Omit<EmergencyContact, 'id' | 'timestamp'>) => {
        const newContact = {
          ...contactData,
          id: (Math.random() + 1).toString(36).substring(7),
          timestamp: new Date(),
        };
        setContacts(prev => [...prev, newContact]);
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
