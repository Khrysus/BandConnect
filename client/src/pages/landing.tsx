import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Music, Users, Sparkles, MessageSquare } from "lucide-react";
import heroImage from "@assets/generated_images/Musicians_collaborating_in_studio_e7f7beba.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6 text-foreground">
            Find Your Perfect
            <span className="block text-primary mt-2">Band Mate</span>
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl text-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
            Connect with musicians, share your music, and collaborate on your next masterpiece with AI-powered matching
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/signup">
              <Button size="lg" className="text-lg px-8 rounded-full" data-testid="button-get-started">
                Get Started
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="text-lg px-8 rounded-full bg-background/80 backdrop-blur-sm border-2" data-testid="button-sign-in">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-12">
          Everything You Need to Connect
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-card border border-card-border hover-elevate transition-all" data-testid="card-feature-discover">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-xl mb-2">Find Musicians</h3>
            <p className="text-muted-foreground">Search for band members by instrument, genre, location, and skill level</p>
          </div>
          
          <div className="p-6 rounded-2xl bg-card border border-card-border hover-elevate transition-all" data-testid="card-feature-ai">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-xl mb-2">AI Matching</h3>
            <p className="text-muted-foreground">Get matched with similar artists based on your music style and preferences</p>
          </div>
          
          <div className="p-6 rounded-2xl bg-card border border-card-border hover-elevate transition-all" data-testid="card-feature-share">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
              <Music className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-xl mb-2">Share Music</h3>
            <p className="text-muted-foreground">Upload audio and video clips, get feedback, and showcase your talent</p>
          </div>
          
          <div className="p-6 rounded-2xl bg-card border border-card-border hover-elevate transition-all" data-testid="card-feature-collaborate">
            <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-xl mb-2">Collaborate</h3>
            <p className="text-muted-foreground">Connect directly with other musicians and start creating together</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center p-12 rounded-3xl bg-card border border-card-border">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Ready to Find Your Band?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of musicians already making music together
          </p>
          <Link href="/signup">
            <Button size="lg" className="text-lg px-8 rounded-full" data-testid="button-join-now">
              Join Now - It's Free
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
