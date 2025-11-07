
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { adCategories, type AdCategory, type AuthProps, type Ad } from '@/app/lib/types';
import AdFormDialog from '@/components/modals/ad-form-dialog';
import AdCard from '@/components/ad-card';
import { PlusCircle, Megaphone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { AD_EXPIRY_HOURS } from '@/app/lib/data';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Separator } from '@/components/ui/separator';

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
    { id: '1', title: 'Luxury Sofa Set', description: 'Almost new, comfortable 7-seater sofa set. Dark grey fabric. No stains or damage.', phone: '123-456-7890', category: 'Property', expiry: Date.now() + 12 * 3600 * 1000, timestamp: new Date(), imageUrl: "https://picsum.photos/seed/ad1/800/600" },
    { id: '2', title: 'Homemade Biryani', description: 'Delicious homemade chicken biryani available for order. Family and single packs.', phone: '098-765-4321', category: 'Food', expiry: Date.now() + 6 * 3600 * 1000, timestamp: new Date(Date.now() - 3600 * 1000) },
    { id: '3', title: 'Maths & Physics Tutor', description: 'Experienced tutor for O/A Level students. Guaranteed results.', phone: '555-555-5555', category: 'Tution Center', expiry: Date.now() + 20 * 3600 * 1000, timestamp: new Date(Date.now() - 2 * 3600 * 1000), imageUrl: "https://picsum.photos/seed/ad3/800/600"},
    { id: '4', title: 'Lost cat', description: 'Lost a persian cat, white color, answers to the name of Lucy. Last seen near block C.', phone: '111-222-3333', category: 'Missing Goods', expiry: Date.now() + 23 * 3600 * 1000, timestamp: new Date(Date.now() - 1 * 3600 * 1000) },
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

  const sortedAds = allAds
    ? [...allAds].sort((a, b) => (new Date(b.timestamp as any).getTime()) - (new Date(a.timestamp as any).getTime()))
    : [];
  
  const featuredAds = sortedAds.slice(0, 3);
  
  const filteredAds = sortedAds
    ? sortedAds.filter(ad => selectedCategory === 'All Ads' || ad.category === selectedCategory)
    : [];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold font-headline tracking-tight">
                Community Marketplace
            </h1>
            <p className="text-muted-foreground">
                Browse and post ads within the Saima Villas community.
            </p>
          </div>
          <Button size="sm" onClick={handlePostAdClick}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Post Ad
          </Button>
        </div>

      {/* Featured Ads Carousel */}
      {featuredAds.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold font-headline mb-4">Featured Ads</h2>
             <Carousel
                opts={{
                    align: "start",
                    loop: true,
                }}
                className="w-full"
                >
                <CarouselContent>
                    {featuredAds.map((ad) => (
                    <CarouselItem key={ad.id} className="md:basis-1/2 lg:basis-1/3">
                        <div className="p-1 h-full">
                           <AdCard ad={ad} featured={true} />
                        </div>
                    </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious className="hidden sm:flex" />
                <CarouselNext className="hidden sm:flex" />
            </Carousel>
          </div>
      )}

      <Separator />

      {/* All Ads Section */}
      <div>
        <h2 className="text-xl font-semibold font-headline mb-4">All Advertisements</h2>
        <div className="flex flex-wrap gap-2 mb-6">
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
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isLoading && <p className="col-span-full text-center">Loading ads...</p>}
            {error && <p className="text-destructive col-span-full text-center">Error loading ads: {(error as any).message}</p>}
            {!isLoading && !error && filteredAds.length > 0 ? (
            filteredAds.map(ad => (
                <AdCard 
                key={ad.id} 
                ad={ad}
                />
            ))
            ) : (
            !isLoading && !error && (
            <div className="col-span-full text-center text-muted-foreground py-16">
                <Megaphone className="mx-auto h-12 w-12" />
                <p className="mt-4 text-lg">No advertisements found.</p>
                <p className="text-sm">Be the first to post in this category!</p>
            </div>
            )
            )}
        </div>
      </div>
      
      <AdFormDialog
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSave={handleSaveAd}
      />
    </div>
  );
};

export default AdvertisementsTab;
