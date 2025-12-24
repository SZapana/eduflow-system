import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import StudentsPage from "./pages/StudentsPage";
import TeachersPage from "./pages/TeachersPage";
import PaymentsPage from "./pages/PaymentsPage";
import AttendancePage from "./pages/AttendancePage";
import GradesPage from "./pages/GradesPage";
import SchedulePage from "./pages/SchedulePage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/teachers" element={<TeachersPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/my-payments" element={<PaymentsPage />} />
            <Route path="/obligations" element={<PaymentsPage />} />
            <Route path="/my-obligations" element={<PaymentsPage />} />
            <Route path="/attendance/register" element={<AttendancePage />} />
            <Route path="/my-attendance" element={<AttendancePage />} />
            <Route path="/grades/register" element={<GradesPage />} />
            <Route path="/my-grades" element={<GradesPage />} />
            <Route path="/my-schedule" element={<SchedulePage />} />
            <Route path="/schedules" element={<SchedulePage />} />
            <Route path="/schedule-details" element={<SchedulePage />} />
            {/* Placeholder routes for other modules */}
            <Route path="/users" element={<DashboardPage />} />
            <Route path="/roles" element={<DashboardPage />} />
            <Route path="/people" element={<DashboardPage />} />
            <Route path="/guardians" element={<DashboardPage />} />
            <Route path="/school-years" element={<DashboardPage />} />
            <Route path="/periods" element={<DashboardPage />} />
            <Route path="/levels" element={<DashboardPage />} />
            <Route path="/grades" element={<DashboardPage />} />
            <Route path="/sections" element={<DashboardPage />} />
            <Route path="/curriculum-areas" element={<DashboardPage />} />
            <Route path="/courses" element={<DashboardPage />} />
            <Route path="/enrollments" element={<DashboardPage />} />
            <Route path="/evaluations" element={<DashboardPage />} />
            <Route path="/grades/reports" element={<DashboardPage />} />
            <Route path="/attendance/reports" element={<DashboardPage />} />
            <Route path="/payment-concepts" element={<DashboardPage />} />
            <Route path="/delinquency" element={<DashboardPage />} />
            <Route path="/environments" element={<DashboardPage />} />
            <Route path="/reports" element={<DashboardPage />} />
            <Route path="/settings" element={<DashboardPage />} />
            <Route path="/profile" element={<DashboardPage />} />
            <Route path="/my-students" element={<DashboardPage />} />
            <Route path="/attendance-view" element={<AttendancePage />} />
            <Route path="/grades-view" element={<GradesPage />} />
            <Route path="/payments-view" element={<PaymentsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
