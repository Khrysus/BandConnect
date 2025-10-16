import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Music as MusicIcon, Loader2, ArrowLeft, Send } from "lucide-react";
import type { Upload, User, Comment } from "@shared/schema";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

type UploadWithUser = Upload & { user: User };
type CommentWithUser = Comment & { user: User };

export default function UploadDetail() {
  const [, params] = useRoute("/uploads/:id");
  const uploadId = params?.id;

  const { data: upload, isLoading } = useQuery<UploadWithUser>({
    queryKey: ["/api/uploads", uploadId],
    enabled: !!uploadId,
  });

  const { data: comments } = useQuery<CommentWithUser[]>({
    queryKey: ["/api/uploads", uploadId, "comments"],
    enabled: !!uploadId,
  });

  const { data: currentUser } = useQuery<User>({ queryKey: ["/api/auth/me"] });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!upload) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <Card className="p-12">
          <h3 className="font-semibold text-lg mb-2">Upload not found</h3>
          <p className="text-muted-foreground mb-4">This upload doesn't exist or has been removed</p>
          <Link href="/feed">
            <Button variant="outline" data-testid="button-back">Back to Feed</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/feed">
        <Button variant="ghost" size="sm" className="mb-6" data-testid="button-back">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Feed
        </Button>
      </Link>

      <Card className="mb-8">
        <CardHeader>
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
                <p className="font-semibold hover:underline cursor-pointer" data-testid="text-username">
                  {upload.user.displayName}
                </p>
              </Link>
              <p className="text-sm text-muted-foreground">@{upload.user.username}</p>
            </div>
            {upload.genre && (
              <Badge variant="outline" data-testid="badge-genre">{upload.genre}</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h1 className="font-display text-3xl font-bold mb-2" data-testid="text-title">
              {upload.title}
            </h1>
            {upload.description && (
              <p className="text-muted-foreground" data-testid="text-description">{upload.description}</p>
            )}
          </div>

          <div className="relative rounded-xl overflow-hidden bg-muted aspect-video flex items-center justify-center">
            {upload.fileType === "video" ? (
              <video
                src={upload.fileUrl}
                controls
                className="w-full h-full"
                poster={upload.thumbnailUrl || undefined}
                data-testid="video-player"
              />
            ) : (
              <div className="w-full p-8 flex flex-col items-center justify-center gap-4">
                <div className="w-full max-w-md">
                  <audio src={upload.fileUrl} controls className="w-full" data-testid="audio-player" />
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MusicIcon className="h-4 w-4" />
                  <span>Audio Track</span>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-xl">Comments ({comments?.length || 0})</h2>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentUser && uploadId && (
            <CommentForm uploadId={uploadId} />
          )}

          {!comments || comments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No comments yet. Be the first to comment!
            </p>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3" data-testid={`comment-${comment.id}`}>
                  <Link href={`/musicians/${comment.user.id}`}>
                    <Avatar className="h-8 w-8 cursor-pointer">
                      <AvatarImage src={comment.user.avatarUrl || undefined} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {comment.user.displayName[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/musicians/${comment.user.id}`}>
                      <p className="font-semibold text-sm hover:underline cursor-pointer">
                        {comment.user.displayName}
                      </p>
                    </Link>
                    <p className="text-sm mt-1" data-testid={`comment-content-${comment.id}`}>{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CommentForm({ uploadId }: { uploadId: string }) {
  const [content, setContent] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const commentMutation = useMutation({
    mutationFn: (content: string) =>
      apiRequest("POST", "/api/comments", {
        uploadId,
        content,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/uploads", uploadId, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/uploads"] });
      setContent("");
      toast({ title: "Comment added!" });
    },
    onError: () => {
      toast({ title: "Failed to add comment", variant: "destructive" });
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (content.trim()) {
          commentMutation.mutate(content);
        }
      }}
      className="space-y-3"
    >
      <Textarea
        placeholder="Add a comment..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="resize-none"
        rows={3}
        data-testid="input-comment"
      />
      <Button
        type="submit"
        size="sm"
        disabled={!content.trim() || commentMutation.isPending}
        data-testid="button-submit-comment"
      >
        {commentMutation.isPending ? (
          <Loader2 className="mr-2 h-3 w-3 animate-spin" />
        ) : (
          <Send className="mr-2 h-3 w-3" />
        )}
        Comment
      </Button>
    </form>
  );
}
