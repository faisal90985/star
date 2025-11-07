
"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { adCategories } from '@/app/lib/types';
import { AD_EXPIRY_HOURS } from '@/app/lib/data';
import Image from 'next/image';

const adSchema = z.object({
  category: z.enum(adCategories, { required_error: "Please select a category." }),
  title: z.string().min(5, "Title must be at least 5 characters.").max(50),
  description: z.string().min(10, "Description must be at least 10 characters.").max(500),
  phone: z.string().min(10, "A valid phone number is required."),
  image: z.any().optional(),
});

type AdFormData = z.infer<typeof adSchema>;


interface AdFormDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (ad: AdFormData) => void;
}

const AdFormDialog = ({ isOpen, onOpenChange, onSave }: AdFormDialogProps) => {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
  const form = useForm<AdFormData>({
    resolver: zodResolver(adSchema),
    defaultValues: {
      title: '',
      description: '',
      phone: '',
    },
  });

  const imageRef = form.register("image");

  useEffect(() => {
    if (isOpen) {
      form.reset({
          title: '', description: '', phone: '', category: undefined, image: undefined
      });
      setImagePreview(null);
    }
  }, [isOpen, form]);

  const onSubmit = (data: AdFormData) => {
    onSave(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-headline">Post Advertisement</DialogTitle>
          <DialogDescription>Fill in the details for your ad. It will be visible for {AD_EXPIRY_HOURS} hours.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-1 pr-4">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {adCategories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField control={form.control} name="title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g., Brand New Sofa" {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="description" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Describe your item or service..." {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="phone" render={({ field }) => (<FormItem><FormLabel>Contact Phone</FormLabel><FormControl><Input type="tel" placeholder="Your phone number" {...field} /></FormControl><FormMessage /></FormItem>)} />
            
            <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Image (Optional)</FormLabel>
                        <FormControl>
                             <Input 
                                type="file" 
                                accept="image/*"
                                {...imageRef}
                                onChange={(e) => {
                                    field.onChange(e.target.files);
                                    if (e.target.files && e.target.files[0]) {
                                        const file = e.target.files[0];
                                        const reader = new FileReader();
                                        reader.onloadend = () => {
                                            setImagePreview(reader.result as string);
                                        };
                                        reader.readAsDataURL(file);
                                    } else {
                                        setImagePreview(null);
                                    }
                                }}
                            />
                        </FormControl>
                         {imagePreview && (
                          <FormDescription>
                            For best results, use a 4:3 aspect ratio image.
                          </FormDescription>
                        )}
                        <FormMessage />
                    </FormItem>
                )}
            />
             {imagePreview && (
                <div className="relative w-full aspect-[4/3] rounded-md overflow-hidden border">
                    <Image src={imagePreview} alt="Image preview" fill style={{ objectFit: 'cover' }} />
                </div>
            )}
            
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit">Submit Advertisement</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AdFormDialog;
