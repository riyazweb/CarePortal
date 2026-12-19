import { useCallback, useEffect, useState } from "react";
import { apiRequest, getStoredAuth, setStoredAuth } from "./api/client";
import Layout from "./components/Layout";
import ToastContainer from "./components/Toast";
import AuthModal from "./components/AuthModal";
import OverviewDashboard from "./components/OverviewDashboard";
import PatientsView from "./components/PatientsView";
import DoctorsView from "./components/DoctorsView";
import MappingsView from "./components/MappingsView";
import AITriageView from "./components/AITriageView";
import ServerCheckView from "./components/ServerCheckView";
import ProductTour from "./components/ProductTour";

export default function App() {
  if (window.location.pathname === "/status") {
    return <ServerCheckView />;
  }

  const [auth, setAuth] = useState(() => getStoredAuth());
  const [activeTab, setActiveTab] = useState("overview");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("careportal_theme") === "dark");
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [authModalMode, setAuthModalMode] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [doctorQuickSearch, setDoctorQuickSearch] = useState("");
  const [tourOpen, setTourOpen] = useState(false);
  const [tourHighlighted, setTourHighlighted] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("careportal_tour_seen") || window.location.pathname === "/status") {
      return;
    }
    const timer = setTimeout(() => {
      setTourHighlighted(true);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  function handleCloseTour() {
    localStorage.setItem("careportal_tour_seen", "true");
    setTourHighlighted(false);
    setTourOpen(false);
  }

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("careportal_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("careportal_theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const addToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadAllData = useCallback(async () => {
    if (!auth?.access) {
      setPatients([]);
      setDoctors([]);
      setMappings([]);
      setLoadError("");
      return;
    }
    setLoading(true);
    setLoadError("");
    try {
      const [pData, dData, mData] = await Promise.all([
        apiRequest("/patients/?page_size=500"),
        apiRequest("/doctors/?page_size=500"),
        apiRequest("/mappings/"),
      ]);
      setPatients(Array.isArray(pData) ? pData : pData?.results || []);
      setDoctors(Array.isArray(dData) ? dData : dData?.results || []);
      setMappings(Array.isArray(mData) ? mData : mData?.results || []);
    } catch (err) {
      if (err.status === 401) {
        setStoredAuth(null);
        setAuth(null);
        addToast("Session expired. Please log in again.", "error");
      } else {
        setLoadError(err.message);
        addToast(err.message, "error");
      }
    } finally {
      setLoading(false);
    }
  }, [auth?.access, addToast]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  function handleAuthSuccess(authData) {
    setStoredAuth(authData);
    setAuth(authData);
    setAuthModalMode(null);
  }

  function handleLogout() {
    setStoredAuth(null);
    setAuth(null);
    setActiveTab("overview");
    addToast("Signed out safely.", "info");
  }

  function handleNavigate(tab) {
    if (tab !== "overview" && !auth?.user) {
      setAuthModalMode("login");
      addToast("Please log in to access clinical records.", "info");
      return;
    }
    setActiveTab(tab);
  }

  function handleQuickSearchDoctor(query) {
    if (!auth?.user) {
      setAuthModalMode("login");
      addToast("Please log in to search the doctor directory.", "info");
      return;
    }
    setDoctorQuickSearch(query);
    setActiveTab("doctors");
  }

  function handleStartTour() {
    setActiveTab("overview");
    setTourHighlighted(false);
    setTourOpen(true);
  }

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={handleNavigate}
      darkMode={darkMode}
      onToggleDark={() => setDarkMode((d) => !d)}
      onStartTour={handleStartTour}
      tourHighlighted={tourHighlighted}
      isOnline={isOnline}
      user={auth?.user || null}
      onOpenAuth={(mode) => setAuthModalMode(mode)}
      onLogout={handleLogout}
    >
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <ProductTour open={tourOpen} onClose={handleCloseTour} />

      {activeTab === "overview" && (
        <OverviewDashboard
          user={auth?.user || null}
          patients={patients}
          doctors={doctors}
          mappings={mappings}
          loading={loading}
          loadError={loadError}
          onRetry={loadAllData}
          onNavigate={handleNavigate}
          onQuickSearchDoctor={handleQuickSearchDoctor}
          onOpenAuth={(mode) => setAuthModalMode(mode)}
        />
      )}

      {activeTab === "patients" && auth?.user && (
        <PatientsView
          patients={patients}
          doctors={doctors}
          onRefresh={loadAllData}
          addToast={addToast}
        />
      )}

      {activeTab === "doctors" && auth?.user && (
        <DoctorsView
          doctors={doctors}
          initialSearch={doctorQuickSearch}
          onClearInitialSearch={() => setDoctorQuickSearch("")}
          onRefresh={loadAllData}
          addToast={addToast}
        />
      )}

      {activeTab === "mappings" && auth?.user && (
        <MappingsView
          patients={patients}
          doctors={doctors}
          mappings={mappings}
          onRefresh={loadAllData}
          addToast={addToast}
        />
      )}

      {activeTab === "ai" && auth?.user && (
        <AITriageView
          patients={patients}
          doctors={doctors}
          onRefresh={loadAllData}
          addToast={addToast}
        />
      )}

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
          onSuccess={handleAuthSuccess}
          addToast={addToast}
        />
      )}
    </Layout>
  );
}
