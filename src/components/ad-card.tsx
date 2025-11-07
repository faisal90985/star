
"use client";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Phone, Clock } from 'lucide-react';
import type { Ad } from '@/app/lib/types';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface AdCardProps {
  ad: Ad;
  featured?: boolean;
}

const AdCard = ({ ad, featured = false }: AdCardProps) => {
  const expiryDate = new Date(ad.expiry);
  const now = new Date();
  const hoursLeft = Math.max(0, Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60)));

  const timeAgo = (timestamp: string | Date) => {
    const date = new Date(timestamp);
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return `${Math.floor(interval)}y ago`;
    interval = seconds / 2592000;
    if (interval > 1) return `${Math.floor(interval)}mo ago`;
    interval = seconds / 86400;
    if (interval > 1) return `${Math.floor(interval)}d ago`;
    interval = seconds / 3600;
    if (interval > 1) return `${Math.floor(interval)}h ago`;
    interval = seconds / 60;
    if (interval > 1) return `${Math.floor(interval)}m ago`;
    return "just now";
  }

  return (
      <Card className={cn(
        "flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
         featured && "border-primary border-2"
        )}>
        <div className="relative w-full aspect-[4/3] bg-muted">
            {ad.imageUrl ? (
                <Image
                    src={ad.imageUrl}
                    alt={ad.title}
                    fill
                    className="object-cover"
                />
            ) : (
                <div className="flex items-center justify-center h-full">
                    <span className="text-2xl text-muted-foreground">🏡</span>
                </div>
            )}
            <Badge variant="secondary" className="absolute top-3 left-3">{ad.category}</Badge>
        </div>
        <CardHeader className="p-4">
            <CardTitle className="font-headline text-lg line-clamp-2">{ad.title}</CardTitle>
            <p className="text-xs text-muted-foreground pt-1">Posted {timeAgo(ad.timestamp)}</p>
        </CardHeader>
        <CardContent className="p-4 pt-0 flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-3">{ad.description}</p>
        </CardContent>
        <CardFooter className="bg-muted/50 p-4 flex justify-between items-center text-sm">
          <div className="flex items-center gap-2 font-semibold text-primary">
              <Phone className="w-4 h-4"/>
              <span>{ad.phone}</span>
          </div>
          <div className={cn(
              "flex items-center gap-1.5 font-medium",
              hoursLeft < 6 ? 'text-destructive' : 'text-muted-foreground'
              )}>
              <Clock className="w-4 h-4"/>
              <span>{hoursLeft}h left</span>
          </div>
        </CardFooter>
      </Card>
  );
};

export default AdCard;
