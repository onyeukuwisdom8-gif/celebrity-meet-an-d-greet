import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import SplashScreen from "./components/SplashScreen";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ApplicationProvider } from "./contexts/ApplicationContext";

// Visitor Pages
import Home from "./pages/Home";
import ApplyEntry from "./pages/ApplyEntry";
import EmailEntry from "./pages/EmailEntry";
import FanCardDecision from "./pages/FanCardDecision";
import VerifyCard from "./pages/VerifyCard";
import FanCardPlans from "./pages/FanCardPlans";
import FanCardDetails from "./pages/FanCardDetails";
import FanCardReview from "./pages/FanCardReview";
import PaymentPage from "./pages/PaymentPage";
import ApplicationStatus from "./pages/ApplicationStatus";

// Meet & Greet Flow Pages
import MeetAndGreetCountry from "./pages/MeetAndGreetCountry";
import MeetAndGreetCelebrities from "./pages/MeetAndGreetCelebrities";
import MeetAndGreetPlan from "./pages/MeetAndGreetPlan";

// Administrator Pages
import AdminDashboard from "./pages/AdminDashboard";
import AdminApplicantDetail from "./pages/AdminApplicantDetail";
import AdminSettings from "./pages/AdminSettings";
import AdminPasswordGate from "./components/AdminPasswordGate";

function AdminDashboardRoute() {
  return (
    <AdminPasswordGate>
      <AdminDashboard />
    </AdminPasswordGate>
  );
}

function AdminApplicantDetailRoute() {
  return (
    <AdminPasswordGate>
      <AdminApplicantDetail />
    </AdminPasswordGate>
  );
}

function AdminSettingsRoute() {
  return (
    <AdminPasswordGate>
      <AdminSettings />
    </AdminPasswordGate>
  );
}

function Router() {
  return (
    <Switch>
      {/* 1. Landing Page */}
      <Route path="/" component={Home} />

      {/* 2. Application Entry */}
      <Route path="/apply" component={ApplyEntry} />

      {/* 3. Email Entry */}
      <Route path="/apply/email" component={EmailEntry} />

      {/* 4. Fan Card Decision Page */}
      <Route path="/apply/decision" component={FanCardDecision} />

      {/* 5. Existing Fan Card Verification */}
      <Route path="/verify-card" component={VerifyCard} />

      {/* 6. New Fan Card Flow */}
      <Route path="/fan-card/plans" component={FanCardPlans} />
      <Route path="/fan-card/details" component={FanCardDetails} />
      <Route path="/fan-card/review" component={FanCardReview} />

      {/* Meet & Greet Flow (Unlocked with Active Fan Card) */}
      <Route path="/meet-and-greet/country" component={MeetAndGreetCountry} />
      <Route path="/meet-and-greet/celebrities" component={MeetAndGreetCelebrities} />
      <Route path="/meet-and-greet/plan" component={MeetAndGreetPlan} />

      {/* Payment Checkout (Bank Transfer / Crypto) */}
      <Route path="/payment/:refId" component={PaymentPage} />

      {/* Application Tracking & Concierge Messaging */}
      <Route path="/status" component={ApplicationStatus} />
      <Route path="/status/:refId" component={ApplicationStatus} />

      {/* Unlinked private-by-URL administrator route; do not advertise this path publicly. */}
      <Route path="/cme-operations-console-7f4d9a2c" component={AdminDashboardRoute} />
      <Route path="/cme-operations-console-7f4d9a2c/application/:id" component={AdminApplicantDetailRoute} />
      <Route path="/cme-operations-console-7f4d9a2c/settings" component={AdminSettingsRoute} />

      {/* Fallback */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable>
        <ApplicationProvider>
          <TooltipProvider>
            <Toaster position="top-right" richColors />
            {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
            <Router />
          </TooltipProvider>
        </ApplicationProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
