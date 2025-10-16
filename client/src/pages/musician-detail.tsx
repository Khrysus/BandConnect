import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageCircle, Music as MusicIcon, Loader2, MapPin, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import type { User, Upload } from "@shared/schema";

type UploadWithUser = Upload & { user: User; commentsCount: number };

export default function MusicianDetail() {
  const [, params] = useRoute("/musicians/:id");
  const userId = params?.id;

  const { data: musician, isLoading } = useQuery<User>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  const { data: uploads } = useQuery<UploadWithUser[]>({
    queryKey: ["/api/uploads/user", userId],
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!musician) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <Card className="p-12">
          <h3 className="font-semibold text-lg mb-2">Musician not found</h3>
          <p className="text-muted-foreground mb-4">This musician doesn't exist or has been removed</p>
          <Link href="/musicians">
            <Button variant="outline" data-testid="button-back">Back to Musicians</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/musicians">
        <Button variant="ghost" size="sm" className="mb-6" data-testid="button-back">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Musicians
        </Button>
      </Link>

      <Card className="mb-8">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <Avatar className="h-24 w-24">
              <AvatarImage src={musician.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                {musician.displayName[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h1 className="font-display text-3xl font-bold mb-1" data-testid="text-display-name">
                    {musician.displayName}
                  </h1>
                  <p className="text-muted-foreground" data-testid="text-username">@{musician.username}</p>
                </div>
                <Link href={`/messages?user=${musician.id}`}>
                  <Button data-testid="button-message">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Message
                  </Button>
                </Link>
              </div>

              {musician.location && (
                <div className="flex items-center gap-2 text-muted-foreground mb-3">
                  <MapPin className="h-4 w-4" />
                  <span data-testid="text-location">{musician.location}</span>
                </div>
              )}

              {musician.bio && (
                <p className="mb-4" data-testid="text-bio">{musician.bio}</p>
              )}

              {musician.isLookingForBand && (
                <Badge className="mb-4" data-testid="badge-looking-for-band">
                  Looking for Band
                </Badge>
              )}

              {musician.instruments.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm font-medium mb-2">Instruments</p>
                  <div className="flex flex-wrap gap-2">
                    {musician.instruments.map((instrument) => (
                      <Badge key={instrument} variant="outline" data-testid={`badge-instrument-${instrument}`}>
                        {instrument}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {musician.genres.length > 0 && (
                <div className="mb-3">
                  <p className="text-sm font-medium mb-2">Genres</p>
                  <div className="flex flex-wrap gap-2">
                    {musician.genres.map((genre) => (
                      <Badge key={genre} variant="secondary" data-testid={`badge-genre-${genre}`}>
                        {genre}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {musician.lookingFor.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Looking For</p>
                  <div className="flex flex-wrap gap-2">
                    {musician.lookingFor.map((item) => (
                      <Badge key={item} variant="outline" data-testid={`badge-looking-${item}`}>
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="font-display text-2xl font-bold mb-4">Uploads</h2>
        {!uploads || uploads.length === 0 ? (
          <Card className="p-12 text-center">
            <MusicIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No uploads yet</h3>
            <p className="text-muted-foreground">This musician hasn't shared any music</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {uploads.map((upload) => (
              <Card key={upload.id} className="hover-elevate transition-all" data-testid={`card-upload-${upload.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{upload.title}</h3>
                      {upload.genre && (
                        <Badge variant="outline">{upload.genre}</Badge>
                      )}
                    </div>
                  </div>
                  {upload.description && (
                    <p className="text-muted-foreground mb-4">{upload.description}</p>
                  )}
                  <div className="relative rounded-xl overflow-hidden bg-muted aspect-video flex items-center justify-center">
                    {upload.fileType === "video" ? (
                      <video
                        src={upload.fileUrl}
                        controls
                        className="w-full h-full"
                        poster={upload.thumbnailUrl || undefined}
                      />
                    ) : (
                      <div className="w-full p-8 flex flex-col items-center justify-center gap-4">
                        <div className="w-full max-w-md">
                          <audio src={upload.fileUrl} controls className="w-full" />
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
