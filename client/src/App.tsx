import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import { Login, Signup } from "@/pages/auth";
import ProfileSetup from "@/pages/profile-setup";
import Feed from "@/pages/feed";
import Upload from "@/pages/upload";
import Matches from "@/pages/matches";
import Musicians from "@/pages/musicians";
import Messages from "@/pages/messages";
import Profile from "@/pages/profile";
import MusicianDetail from "@/pages/musician-detail";
import UploadDetail from "@/pages/upload-detail";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

function Router() {
  const [location] = useLocation();
  const { data: currentUser } = useQuery<User>({ queryKey: ["/api/auth/me"] });
  
  const publicRoutes = ["/", "/login", "/signup"];
  const isPublicRoute = publicRoutes.includes(location);

  if (isPublicRoute) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/login" component={Login} />
        <Route path="/signup" component={Signup} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/profile/setup" component={ProfileSetup} />
      <Route path="/feed" component={Feed} />
      <Route path="/upload" component={Upload} />
      <Route path="/matches" component={Matches} />
      <Route path="/musicians" component={Musicians} />
      <Route path="/musicians/:id" component={MusicianDetail} />
      <Route path="/messages" component={Messages} />
      <Route path="/profile" component={Profile} />
      <Route path="/uploads/:id" component={UploadDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const [location] = useLocation();
  const publicRoutes = ["/", "/login", "/signup"];
  const isPublicRoute = publicRoutes.includes(location);

  const sidebarStyle = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          {isPublicRoute ? (
            <Router />
          ) : (
            <SidebarProvider style={sidebarStyle as React.CSSProperties}>
              <div className="flex h-screen w-full">
                <AppSidebar />
                <div className="flex flex-col flex-1 overflow-hidden">
                  <header className="flex items-center justify-between p-4 border-b border-border">
                    <SidebarTrigger data-testid="button-sidebar-toggle" />
                    <ThemeToggle />
                  </header>
                  <main className="flex-1 overflow-auto">
                    <Router />
                  </main>
                </div>
              </div>
            </SidebarProvider>
          )}
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
