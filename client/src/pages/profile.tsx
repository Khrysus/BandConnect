import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Music as MusicIcon, Loader2, MapPin, Users } from "lucide-react";
import { Link } from "wouter";
import type { User, Upload } from "@shared/schema";

type UploadWithUser = Upload & { user: User; commentsCount: number };

export default function Profile() {
  const { data: currentUser, isLoading } = useQuery<User>({ queryKey: ["/api/auth/me"] });
  const { data: uploads } = useQuery<UploadWithUser[]>({
    queryKey: ["/api/uploads/user", currentUser?.id],
    enabled: !!currentUser?.id,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <Card className="p-12">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">Sign in to view your profile</h3>
          <p className="text-muted-foreground mb-4">Create an account to start connecting with musicians</p>
          <Link href="/signup">
            <Button data-testid="button-signup">Get Started</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <Card className="mb-8">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <Avatar className="h-24 w-24">
              <AvatarImage src={currentUser.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                {currentUser.displayName[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h1 className="font-display text-3xl font-bold mb-1" data-testid="text-display-name">
                    {currentUser.displayName}
                  </h1>
                  <p className="text-muted-foreground" data-testid="text-username">@{currentUser.username}</p>
                </div>
                <Link href="/profile/setup">
                  <Button variant="outline" size="sm" data-testid="button-edit-profile">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                </Link>
              </div>

              {currentUser.location && (
                <div className="flex items-center gap-2 text-muted-foreground mb-3">
                  <MapPin className="h-4 w-4" />
                  <span>{currentUser.location}</span>
                </div>
              )}

              {currentUser.bio && (
                <p className="mb-4" data-testid="text-bio">{currentUser.bio}</p>
              )}

              {currentUser.isLookingForBand && (
                <Badge className="mb-4" data-testid="badge-looking-for-band">
                  Looking for Band
                </Badge>
              )}

              {currentUser.instruments.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm font-medium mb-2">Instruments</p>
                  <div className="flex flex-wrap gap-2">
                    {currentUser.instruments.map((instrument) => (
                      <Badge key={instrument} variant="outline">{instrument}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {currentUser.genres.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm font-medium mb-2">Genres</p>
                  <div className="flex flex-wrap gap-2">
                    {currentUser.genres.map((genre) => (
                      <Badge key={genre} variant="secondary">{genre}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {currentUser.lookingFor.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Looking For</p>
                  <div className="flex flex-wrap gap-2">
                    {currentUser.lookingFor.map((item) => (
                      <Badge key={item} variant="outline">{item}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Uploads Section */}
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold mb-4">My Uploads</h2>
        {!uploads || uploads.length === 0 ? (
          <Card className="p-12 text-center">
            <MusicIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No uploads yet</h3>
            <p className="text-muted-foreground mb-4">Share your first track with the community</p>
            <Link href="/upload">
              <Button data-testid="button-upload-first">Upload Music</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {uploads.map((upload) => (
              <Card key={upload.id} className="hover-elevate transition-all" data-testid={`card-upload-${upload.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{upload.title}</h3>
                      {upload.genre && (
                        <Badge variant="outline" className="mt-1">{upload.genre}</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {upload.description && (
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{upload.description}</p>
                  )}
                  <Link href={`/uploads/${upload.id}`}>
                    <Button variant="outline" size="sm" className="w-full" data-testid={`button-view-${upload.id}`}>
                      View Details
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
