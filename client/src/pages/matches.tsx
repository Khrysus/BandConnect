import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, MessageCircle, Loader2, Users } from "lucide-react";
import { Link } from "wouter";
import type { Match, User } from "@shared/schema";

type MatchWithUser = Match & { matchedUser: User };

export default function Matches() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="h-8 w-8 text-primary" />
          <h1 className="font-display text-4xl font-bold">AI Matches</h1>
        </div>
        <p className="text-muted-foreground">Musicians matched to your style and preferences</p>
      </div>

      <MatchesList />
    </div>
  );
}

function MatchesList() {
  const { data: matches, isLoading } = useQuery<MatchWithUser[]>({
    queryKey: ["/api/matches"],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <Card className="p-12 text-center">
        <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-semibold text-lg mb-2">No matches yet</h3>
        <p className="text-muted-foreground mb-4">
          Complete your profile and upload music to get AI-powered matches
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/profile/setup">
            <Button variant="outline" data-testid="button-setup-profile">Setup Profile</Button>
          </Link>
          <Link href="/upload">
            <Button data-testid="button-upload-music">Upload Music</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {matches.map((match) => (
        <MatchCard key={match.id} match={match} />
      ))}
    </div>
  );
}

function MatchCard({ match }: { match: MatchWithUser }) {
  const user = match.matchedUser;

  return (
    <Card className="overflow-hidden hover-elevate transition-all" data-testid={`card-match-${match.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start gap-4">
          <Link href={`/musicians/${user.id}`}>
            <Avatar className="h-16 w-16 cursor-pointer">
              <AvatarImage src={user.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {user.displayName[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <Link href={`/musicians/${user.id}`}>
                <h3 className="font-semibold text-lg hover:underline cursor-pointer" data-testid={`text-username-${match.id}`}>
                  {user.displayName}
                </h3>
              </Link>
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary">
                <Sparkles className="h-3 w-3" />
                <span className="text-sm font-semibold" data-testid={`text-score-${match.id}`}>{match.score}%</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-3">@{user.username}</p>
            {user.location && (
              <p className="text-sm text-muted-foreground mb-3">{user.location}</p>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground mb-2">Why you matched:</p>
          <p className="text-sm" data-testid={`text-reason-${match.id}`}>{match.reason}</p>
        </div>

        {user.instruments.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Instruments</p>
            <div className="flex flex-wrap gap-2">
              {user.instruments.map((instrument) => (
                <Badge key={instrument} variant="outline">{instrument}</Badge>
              ))}
            </div>
          </div>
        )}

        {user.genres.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Genres</p>
            <div className="flex flex-wrap gap-2">
              {user.genres.map((genre) => (
                <Badge key={genre} variant="secondary">{genre}</Badge>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Link href={`/musicians/${user.id}`} className="flex-1">
            <Button variant="outline" className="w-full" data-testid={`button-view-profile-${match.id}`}>
              <Users className="mr-2 h-4 w-4" />
              View Profile
            </Button>
          </Link>
          <Link href={`/messages?user=${user.id}`} className="flex-1">
            <Button className="w-full" data-testid={`button-message-${match.id}`}>
              <MessageCircle className="mr-2 h-4 w-4" />
              Message
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
