
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { AuthProps } from '@/app/lib/types';

// Mock passwords for development
const ADMIN_PASSWORD = "admin";
const MGMT_PASSWORD = "mgmt";
const MART_PASSWORD = "mart";


const AdminTab = ({
  isAdminLoggedIn,
  setIsAdminLoggedIn,
  isManagementLoggedIn,
  setIsManagementLoggedIn
}: Omit<AuthProps, 'isMartOwnerLoggedIn' | 'setIsMartOwnerLoggedIn'>) => {
  const [password, setPassword] = useState('');
  const [newMgmtPassword, setNewMgmtPassword] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newMartPassword, setNewMartPassword] = useState('');
  const { toast } = useToast();

  const handleAdminLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAdminLoggedIn(true);
      toast({ title: "Admin login successful." });
    } else {
      toast({ title: "Invalid admin password.", variant: "destructive" });
    }
    setPassword('');
  };
  
  const handleSetPassword = (type: 'management' | 'admin' | 'mart', newPass: string) => {
     if (newPass) {
        toast({ title: `${type.charAt(0).toUpperCase() + type.slice(1)} password updated locally.` });
        if (type === 'management') setNewMgmtPassword('');
        if (type === 'admin') setNewAdminPassword('');
        if (type === 'mart') setNewMartPassword('');
    } else {
        toast({ title: "Please enter a new password.", variant: "destructive" });
    }
  };

  if (!isAdminLoggedIn) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="font-headline">Admin Access</CardTitle>
          <CardDescription>Please enter the admin password to continue.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            type="password"
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdminLogin()}
          />
          <Button onClick={handleAdminLogin} className="w-full">Admin Login</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Admin Control Panel</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Welcome, Admin. Here you can manage community settings.</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle className="font-headline text-lg">Management Access</CardTitle>
            <CardDescription>Set the password for the management panel. Current: ********</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
             <div className="flex gap-2">
                <Input
                    type="password"
                    placeholder="New Management Password"
                    value={newMgmtPassword}
                    onChange={(e) => setNewMgmtPassword(e.target.value)}
                />
                <Button onClick={() => handleSetPassword('management', newMgmtPassword)}>Set Password</Button>
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle className="font-headline text-lg">Mart Owner Access</CardTitle>
            <CardDescription>Set the password for the mart owner. Current: ********</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
             <div className="flex gap-2">
                <Input
                    type="password"
                    placeholder="New Mart Owner Password"
                    value={newMartPassword}
                    onChange={(e) => setNewMartPassword(e.target.value)}
                />
                <Button onClick={() => handleSetPassword('mart', newMartPassword)}>Set Password</Button>
            </div>
        </CardContent>
      </Card>

       <Card>
        <CardHeader>
            <CardTitle className="font-headline text-lg">Admin Access</CardTitle>
            <CardDescription>Set the password for the admin panel. Current: ********</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
             <div className="flex gap-2">
                <Input
                    type="password"
                    placeholder="New Admin Password"
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                />
                <Button onClick={() => handleSetPassword('admin', newAdminPassword)}>Set Password</Button>
            </div>
        </CardContent>
      </Card>
      
       <Button variant="outline" className="w-full" onClick={() => { setIsAdminLoggedIn(false); if (isManagementLoggedIn) setIsManagementLoggedIn(false); }}>Logout</Button>
    </div>
  );
};

export default AdminTab;
