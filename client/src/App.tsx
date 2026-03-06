import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import StudentDashboard from "@/pages/student-dashboard";
import CreatePost from "@/pages/create-post";
import StudentProfile from "@/pages/student-profile";
import PostDetail from "@/pages/post-detail";
import RecruiterFeed from "@/pages/recruiter-feed";
import RecruiterSaved from "@/pages/recruiter-saved";
import RecruiterAnalytics from "@/pages/recruiter-analytics";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/student/dashboard" component={StudentDashboard} />
      <Route path="/student/create" component={CreatePost} />
      <Route path="/u/:username" component={StudentProfile} />
      <Route path="/post/:id" component={PostDetail} />
      <Route path="/recruiter/feed" component={RecruiterFeed} />
      <Route path="/recruiter/saved" component={RecruiterSaved} />
      <Route path="/recruiter/analytics" component={RecruiterAnalytics} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
