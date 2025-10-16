import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Play, Video, Music as MusicIcon, Loader2 } from "lucide-react";
import { Link } from "wouter";
import type { Upload, User } from "@shared/schema";
import { useState } from "react";

type UploadWithUser = Upload & { user: User; commentsCount: number };

export default function Feed() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold mb-2">Music Feed</h1>
        <p className="text-muted-foreground">Discover the latest uploads from musicians</p>
      </div>

      <UploadsList />
    </div>
  );
}

function UploadsList() {
  const { data: uploads, isLoading } = useQuery<UploadWithUser[]>({
    queryKey: ["/api/uploads"],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!uploads || uploads.length === 0) {
    return (
      <Card className="p-12 text-center">
        <MusicIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-semibold text-lg mb-2">No uploads yet</h3>
        <p className="text-muted-foreground mb-4">Be the first to share your music!</p>
        <Link href="/upload">
          <Button data-testid="button-upload-first">Upload Your Music</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {uploads.map((upload) => (
        <UploadCard key={upload.id} upload={upload} />
      ))}
    </div>
  );
}

function UploadCard({ upload }: { upload: UploadWithUser }) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <Card className="overflow-hidden hover-elevate transition-all" data-testid={`card-upload-${upload.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Link href={`/musicians/${upload.user.id}`}>
            <Avatar className="h-10 w-10 cursor-pointer">
              <AvatarImage src={upload.user.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {upload.user.displayName[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div className="flex-1 min-w-0">
            <Link href={`/musicians/${upload.user.id}`}>
              <p className="font-semibold hover:underline cursor-pointer" data-testid={`text-username-${upload.id}`}>
                {upload.user.displayName}
              </p>
            </Link>
            <p className="text-sm text-muted-foreground">@{upload.user.username}</p>
          </div>
          {upload.genre && (
            <Badge variant="outline" data-testid={`badge-genre-${upload.id}`}>{upload.genre}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold text-lg mb-1" data-testid={`text-title-${upload.id}`}>{upload.title}</h3>
          {upload.description && (
            <p className="text-muted-foreground" data-testid={`text-description-${upload.id}`}>{upload.description}</p>
          )}
        </div>

        {/* Media Player */}
        <div className="relative rounded-xl overflow-hidden bg-muted aspect-video flex items-center justify-center">
          {upload.fileType === "video" ? (
            <div className="w-full h-full flex items-center justify-center">
              <video
                src={upload.fileUrl}
                controls
                className="w-full h-full"
                poster={upload.thumbnailUrl || undefined}
                data-testid={`video-player-${upload.id}`}
              />
            </div>
          ) : (
            <div className="w-full p-8 flex flex-col items-center justify-center gap-4">
              <div className="w-full max-w-md">
                <audio
                  src={upload.fileUrl}
                  controls
                  className="w-full"
                  data-testid={`audio-player-${upload.id}`}
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MusicIcon className="h-4 w-4" />
                <span>Audio Track</span>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 pt-2">
          <Button variant="ghost" size="sm" className="gap-2" data-testid={`button-like-${upload.id}`}>
            <Heart className="h-4 w-4" />
            <span className="text-sm">Like</span>
          </Button>
          <Link href={`/uploads/${upload.id}`}>
            <Button variant="ghost" size="sm" className="gap-2" data-testid={`button-comment-${upload.id}`}>
              <MessageCircle className="h-4 w-4" />
              <span className="text-sm">{upload.commentsCount || 0} Comments</span>
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
