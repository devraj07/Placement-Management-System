import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";
import JobBrowser from "./pages/student/JobBrowser";
import ApplicationTracker from "./pages/student/ApplicationTracker";
import CompanyDashboard from "./pages/company/CompanyDashboard";
import CompanyProfile from "./pages/company/CompanyProfile";
import JobPostingManager from "./pages/company/JobPostingManager";
import ApplicationsManager from "./pages/company/ApplicationsManager";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CompanyApproval from "./pages/admin/CompanyApproval";
import PlacementAnalytics from "./pages/admin/PlacementAnalytics";
import DashboardLayout from "./components/DashboardLayout";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2 } from "lucide-react";

function Router() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  // Public routes
  if (!user) {
    return (
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // Student routes
  if (user.userType === "student") {
    return (
      <Switch>
        <Route path={"/"} component={StudentDashboard} />
        <Route path={"/profile"} component={StudentProfile} />
        <Route path={"/jobs"} component={JobBrowser} />
        <Route path={"/applications"} component={ApplicationTracker} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // Company routes
  if (user.userType === "company") {
    return (
      <Switch>
        <Route path={"/"} component={CompanyDashboard} />
        <Route path={"/profile"} component={CompanyProfile} />
        <Route path={"/jobs"} component={JobPostingManager} />
        <Route path={"/applications/:jobId"} component={ApplicationsManager} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // Admin routes
  if (user.role === "admin") {
    return (
      <Switch>
        <Route path={"/"} component={AdminDashboard} />
        <Route path={"/companies"} component={CompanyApproval} />
        <Route path={"/analytics"} component={PlacementAnalytics} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return <NotFound />;
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
