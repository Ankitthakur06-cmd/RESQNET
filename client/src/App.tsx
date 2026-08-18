import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { useAuthStore } from "./store/authStore";
import { ROUTES } from "./routes/paths";
import {
  LandingPage,
  LoginPage,
  RegisterPage,
  RescueLoginPage,
  RescueRegisterPage,
  CitizenDashboard,
  RescueDashboard,
  SOSPage,
  MedicalPage,
  SheltersPage,
  NotFoundPage,
  IntegratedGovernmentUpdatesPage,
  IntegratedOperationalOverviewPage,
  IntegratedSettingsPage,
} from "./pages";

export default function App() {
  const restoreSession = useAuthStore((state) => state.restoreSession);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.home} element={<ProtectedRoute access="PUBLIC"><LandingPage /></ProtectedRoute>} />
        <Route path={ROUTES.citizenLogin} element={<ProtectedRoute access="PUBLIC"><LoginPage /></ProtectedRoute>} />
        <Route path={ROUTES.citizenRegister} element={<ProtectedRoute access="PUBLIC"><RegisterPage /></ProtectedRoute>} />
        <Route path={ROUTES.rescueLogin} element={<ProtectedRoute access="PUBLIC"><RescueLoginPage /></ProtectedRoute>} />
        <Route path={ROUTES.rescueRegister} element={<ProtectedRoute access="PUBLIC"><RescueRegisterPage /></ProtectedRoute>} />

        <Route path={ROUTES.citizen} element={<ProtectedRoute access="CITIZEN"><CitizenDashboard /></ProtectedRoute>} />
        <Route path={ROUTES.citizenSOS} element={<ProtectedRoute access="CITIZEN"><SOSPage /></ProtectedRoute>} />
        <Route path={ROUTES.citizenMedical} element={<ProtectedRoute access="CITIZEN"><MedicalPage /></ProtectedRoute>} />
        <Route path={ROUTES.citizenShelters} element={<ProtectedRoute access="CITIZEN"><SheltersPage /></ProtectedRoute>} />
        <Route path={ROUTES.citizenGovernmentUpdates} element={<ProtectedRoute access="CITIZEN"><IntegratedGovernmentUpdatesPage /></ProtectedRoute>} />
        <Route path={ROUTES.citizenSettings} element={<ProtectedRoute access="CITIZEN"><IntegratedSettingsPage /></ProtectedRoute>} />
        <Route path={ROUTES.rescueOverview} element={<ProtectedRoute access="RESCUE_TEAM"><IntegratedOperationalOverviewPage /></ProtectedRoute>} />
        <Route path={ROUTES.rescue} element={<ProtectedRoute access="RESCUE_TEAM"><RescueDashboard /></ProtectedRoute>} />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
