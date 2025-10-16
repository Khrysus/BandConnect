import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { X, Loader2 } from "lucide-react";
import { useState } from "react";
import type { User } from "@shared/schema";
import { Checkbox } from "@/components/ui/checkbox";

const instruments = ["Guitar", "Bass", "Drums", "Piano", "Vocals", "Keyboard", "Violin", "Saxophone", "Trumpet", "DJ"];
const genres = ["Rock", "Pop", "Jazz", "Blues", "Metal", "Hip Hop", "Electronic", "Country", "R&B", "Classical", "Indie", "Folk"];
const lookingForOptions = ["Band Members", "Collaborators", "Session Musicians", "Producers", "Songwriters", "Feedback"];

const setupSchema = z.object({
  bio: z.string().optional(),
  location: z.string().optional(),
  instruments: z.array(z.string()).min(1, "Select at least one instrument"),
  genres: z.array(z.string()).min(1, "Select at least one genre"),
  lookingFor: z.array(z.string()),
  isLookingForBand: z.boolean(),
});

type SetupFormData = z.infer<typeof setupSchema>;

export default function ProfileSetup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: currentUser } = useQuery<User>({ queryKey: ["/api/auth/me"] });

  const form = useForm<SetupFormData>({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      bio: currentUser?.bio || "",
      location: currentUser?.location || "",
      instruments: currentUser?.instruments || [],
      genres: currentUser?.genres || [],
      lookingFor: currentUser?.lookingFor || [],
      isLookingForBand: currentUser?.isLookingForBand || false,
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: SetupFormData) => apiRequest("PATCH", "/api/users/me", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({ title: "Profile updated successfully!" });
      setLocation("/feed");
    },
    onError: () => {
      toast({ title: "Failed to update profile", variant: "destructive" });
    },
  });

  const selectedInstruments = form.watch("instruments");
  const selectedGenres = form.watch("genres");
  const selectedLookingFor = form.watch("lookingFor");

  const toggleItem = (field: "instruments" | "genres" | "lookingFor", value: string) => {
    const current = form.getValues(field);
    if (current.includes(value)) {
      form.setValue(field, current.filter((item) => item !== value));
    } else {
      form.setValue(field, [...current, value]);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-3xl font-display font-bold">Complete Your Profile</CardTitle>
          <CardDescription>Tell us about your musical journey</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => updateMutation.mutate(data))} className="space-y-6">
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Tell us about yourself and your musical background..." 
                        className="resize-none h-24" 
                        {...field} 
                        data-testid="input-bio"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="New York, NY" {...field} data-testid="input-location" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="instruments"
                render={() => (
                  <FormItem>
                    <FormLabel>Instruments</FormLabel>
                    <FormDescription>Select all instruments you play</FormDescription>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {instruments.map((instrument) => (
                        <Badge
                          key={instrument}
                          variant={selectedInstruments.includes(instrument) ? "default" : "outline"}
                          className="cursor-pointer hover-elevate active-elevate-2"
                          onClick={() => toggleItem("instruments", instrument)}
                          data-testid={`badge-instrument-${instrument.toLowerCase().replace(' ', '-')}`}
                        >
                          {instrument}
                          {selectedInstruments.includes(instrument) && <X className="ml-1 h-3 w-3" />}
                        </Badge>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="genres"
                render={() => (
                  <FormItem>
                    <FormLabel>Genres</FormLabel>
                    <FormDescription>Select your musical genres</FormDescription>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {genres.map((genre) => (
                        <Badge
                          key={genre}
                          variant={selectedGenres.includes(genre) ? "default" : "outline"}
                          className="cursor-pointer hover-elevate active-elevate-2"
                          onClick={() => toggleItem("genres", genre)}
                          data-testid={`badge-genre-${genre.toLowerCase().replace(' ', '-')}`}
                        >
                          {genre}
                          {selectedGenres.includes(genre) && <X className="ml-1 h-3 w-3" />}
                        </Badge>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lookingFor"
                render={() => (
                  <FormItem>
                    <FormLabel>Looking For</FormLabel>
                    <FormDescription>What are you looking for?</FormDescription>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {lookingForOptions.map((option) => (
                        <Badge
                          key={option}
                          variant={selectedLookingFor.includes(option) ? "default" : "outline"}
                          className="cursor-pointer hover-elevate active-elevate-2"
                          onClick={() => toggleItem("lookingFor", option)}
                          data-testid={`badge-looking-${option.toLowerCase().replace(' ', '-')}`}
                        >
                          {option}
                          {selectedLookingFor.includes(option) && <X className="ml-1 h-3 w-3" />}
                        </Badge>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isLookingForBand"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border border-card-border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-looking-for-band"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        I'm actively looking for a band
                      </FormLabel>
                      <FormDescription>
                        This will make your profile more visible to other musicians
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={updateMutation.isPending} data-testid="button-submit">
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Complete Setup
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
