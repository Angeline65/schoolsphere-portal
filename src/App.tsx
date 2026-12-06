import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Parent Portal
import ParentAuth from "./pages/parent/ParentAuth";
import ParentDashboard from "./pages/parent/ParentDashboard";

// Admin Portal
import AdminAuth from "./pages/admin/AdminAuth";
import AdminDashboard from "./pages/admin/AdminDashboard";

// Principal Portal
import PrincipalAuth from "./pages/principal/PrincipalAuth";
import PrincipalDashboard from "./pages/principal/PrincipalDashboard";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            
            {/* Parent Portal Routes */}
            <Route path="/parent/auth" element={<ParentAuth />} />
            <Route path="/parent/dashboard" element={<ParentDashboard />} />
            
            {/* Admin Portal Routes */}
            <Route path="/admin/auth" element={<AdminAuth />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            
            {/* Principal Portal Routes */}
            <Route path="/principal/auth" element={<PrincipalAuth />} />
            <Route path="/principal/dashboard" element={<PrincipalDashboard />} />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
