
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { adCategories, type AdCategory, type AuthProps, type Ad } from '@/app/lib/types';
import AdFormDialog from '@/components/modals/ad-form-dialog';
import AdCard from '@/components/ad-card';
import { PlusCircle, Megaphone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AD_EXPIRY_HOURS } from '@/app/lib/data';
import { Timestamp } from 'firebase/firestore';

interface AdFormData {
    category: AdCategory;
    title: string;
    description: string;
    phone: string;
    image?: FileList;
}

const AdvertisementsTab = ({ isAdminLoggedIn }: AuthProps) => {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<AdCategory | 'All Ads'>('All Ads');
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Mock data for ads
  const [allAds, setAllAds] = useState<Ad[]>([
    { id: '1', title: 'Sample Ad 1', description: 'This is a sample ad description.', phone: '123-456-7890', category: 'Property', expiry: Date.now() + 12 * 3600 * 1000, timestamp: new Date(), imageUrl: "https://picsum.photos/seed/ad1/400/300" },
    { id: '2', title: 'Sample Ad 2', description: 'This is another sample ad for food.', phone: '098-765-4321', category: 'Food', expiry: Date.now() + 6 * 3600 * 1000, timestamp: new Date(Date.now() - 3600 * 1000) },
  ]);
  const isLoading = false;
  const error = null;

  const handlePostAdClick = () => {
    setIsFormOpen(true);
  };
  
  const handleSaveAd = (adData: AdFormData) => {
    const expiryDate = new Date(Date.now() + AD_EXPIRY_HOURS * 60 * 60 * 1000);
    
    let imageUrl: string | undefined = undefined;
    if (adData.image && adData.image[0]) {
        imageUrl = URL.createObjectURL(adData.image[0]);
    }

    const newAd: Ad = {
      id: (Math.random() + 1).toString(36).substring(7),
      timestamp: new Date(),
      expiry: expiryDate.getTime(),
      title: adData.title,
      description: adData.description,
      phone: adData.phone,
      category: adData.category,
      imageUrl: imageUrl
    };
    
    setAllAds(prevAds => [newAd, ...prevAds]);
    toast({ title: `Advertisement posted!` });
    setIsFormOpen(false);
  };
  
  const filteredAds = allAds
    ? allAds
        .filter(ad => selectedCategory === 'All Ads' || ad.category === selectedCategory)
        // This is a temporary fix for timestamp type
        .sort((a, b) => (new Date(b.timestamp as any).getTime()) - (new Date(a.timestamp as any).getTime()))
    : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-headline">Community Ads</CardTitle>
          <Button size="sm" onClick={handlePostAdClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Post Ad
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
             <Button
                variant={selectedCategory === 'All Ads' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('All Ads')}
              >
                All Ads
              </Button>
            {adCategories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {isLoading && <p>Loading ads...</p>}
            {error && <p className="text-destructive col-span-full text-center">Error loading ads: {error.message}</p>}
            {!isLoading && !error && filteredAds.length > 0 ? (
              filteredAds.map(ad => (
                <AdCard 
                  key={ad.id} 
                  ad={{...ad, expiry: Timestamp.fromMillis(ad.expiry as number)}}
                />
              ))
            ) : (
             !isLoading && !error && (
              <div className="col-span-full text-center text-muted-foreground py-10">
                <Megaphone className="mx-auto h-12 w-12" />
                <p className="mt-4">No advertisements in this category.</p>
              </div>
             )
            )}
          </div>
        </CardContent>
      </Card>
      
      <AdFormDialog
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveAd}
      />
    </div>
  );
};

export default AdvertisementsTab;
