import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, MessageCircle, Loader2, Search } from "lucide-react";
import { Link } from "wouter";
import type { User } from "@shared/schema";
import { useState } from "react";

export default function Musicians() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-bold mb-2">Find Musicians</h1>
        <p className="text-muted-foreground mb-6">Connect with musicians around the world</p>
        
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, instrument, or genre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
      </div>

      <MusiciansList searchTerm={searchTerm} />
    </div>
  );
}

function MusiciansList({ searchTerm }: { searchTerm: string }) {
  const { data: musicians, isLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const filteredMusicians = musicians?.filter((musician) => {
    const search = searchTerm.toLowerCase();
    return (
      musician.displayName.toLowerCase().includes(search) ||
      musician.username.toLowerCase().includes(search) ||
      musician.instruments.some((i) => i.toLowerCase().includes(search)) ||
      musician.genres.some((g) => g.toLowerCase().includes(search))
    );
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!filteredMusicians || filteredMusicians.length === 0) {
    return (
      <Card className="p-12 text-center">
        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-semibold text-lg mb-2">No musicians found</h3>
        <p className="text-muted-foreground">Try adjusting your search</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {filteredMusicians.map((musician) => (
        <MusicianCard key={musician.id} musician={musician} />
      ))}
    </div>
  );
}

function MusicianCard({ musician }: { musician: User }) {
  return (
    <Card className="overflow-hidden hover-elevate transition-all" data-testid={`card-musician-${musician.id}`}>
      <CardContent className="p-6">
        <div className="flex flex-col items-center text-center mb-4">
          <Link href={`/musicians/${musician.id}`}>
            <Avatar className="h-20 w-20 mb-3 cursor-pointer">
              <AvatarImage src={musician.avatarUrl || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                {musician.displayName[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Link>
          <Link href={`/musicians/${musician.id}`}>
            <h3 className="font-semibold text-lg hover:underline cursor-pointer" data-testid={`text-name-${musician.id}`}>
              {musician.displayName}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground mb-2">@{musician.username}</p>
          {musician.location && (
            <p className="text-sm text-muted-foreground">{musician.location}</p>
          )}
          {musician.isLookingForBand && (
            <Badge className="mt-2" data-testid={`badge-looking-${musician.id}`}>
              Looking for Band
            </Badge>
          )}
        </div>

        {musician.bio && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2" data-testid={`text-bio-${musician.id}`}>
            {musician.bio}
          </p>
        )}

        {musician.instruments.length > 0 && (
          <div className="mb-3">
            <p className="text-xs font-medium mb-2">Instruments</p>
            <div className="flex flex-wrap gap-1">
              {musician.instruments.slice(0, 3).map((instrument) => (
                <Badge key={instrument} variant="outline" className="text-xs">
                  {instrument}
                </Badge>
              ))}
              {musician.instruments.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{musician.instruments.length - 3}
                </Badge>
              )}
            </div>
          </div>
        )}

        {musician.genres.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-medium mb-2">Genres</p>
            <div className="flex flex-wrap gap-1">
              {musician.genres.slice(0, 3).map((genre) => (
                <Badge key={genre} variant="secondary" className="text-xs">
                  {genre}
                </Badge>
              ))}
              {musician.genres.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{musician.genres.length - 3}
                </Badge>
              )}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Link href={`/musicians/${musician.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full" data-testid={`button-view-${musician.id}`}>
              View Profile
            </Button>
          </Link>
          <Link href={`/messages?user=${musician.id}`} className="flex-1">
            <Button size="sm" className="w-full" data-testid={`button-message-${musician.id}`}>
              <MessageCircle className="mr-1 h-3 w-3" />
              Message
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
