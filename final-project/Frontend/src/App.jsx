import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AppShell from "./components/AppShell";
import Landing from "./pages/Landing";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import UploadPage from "./pages/UploadPage";
import ReaderPage from "./pages/ReaderPage";
import AccessibilityPage from "./pages/AccessibilityPage";
import FocusPage from "./pages/FocusPage";
import AudioPage from "./pages/AudioPage";
import PreferencesPage from "./pages/PreferencesPage";
import NotFound from "./pages/NotFound";

export default function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />
      <Route path="/app" element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="reader" element={<ReaderPage />} />
        <Route path="reader/:id" element={<ReaderPage />} />
        <Route path="focus" element={<FocusPage />} />
        <Route path="audio" element={<AudioPage />} />
        <Route path="accessibility" element={<AccessibilityPage />} />
        <Route path="preferences" element={<PreferencesPage />} />
      </Route>
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
