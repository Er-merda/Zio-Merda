import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AppLayout } from "@/components/layout/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Upload from "@/pages/Upload";
import OcrVerify from "@/pages/OcrVerify";
import Expenses from "@/pages/Expenses";
import Archive from "@/pages/Archive";
import Summary from "@/pages/Summary";
import Profile from "@/pages/Profile";
import Faq from "@/pages/Faq";

const queryClient = new QueryClient();

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/upload" component={Upload} />
        <Route path="/ocr/:id" component={OcrVerify} />
        <Route path="/expenses" component={Expenses} />
        <Route path="/archive" component={Archive} />
        <Route path="/summary" component={Summary} />
        <Route path="/profile" component={Profile} />
        <Route path="/faq" component={Faq} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
