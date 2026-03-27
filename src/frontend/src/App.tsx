import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { UserRole } from "./backend.d";
import Layout from "./components/Layout";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetCallerUserProfile, useIsCallerAdmin } from "./hooks/useQueries";
import AdminPage from "./pages/AdminPage";
import BankAccountPage from "./pages/BankAccountPage";
import BrowseTasksPage from "./pages/BrowseTasksPage";
import DashboardPage from "./pages/DashboardPage";
import InvitePage from "./pages/InvitePage";
import LoginPage from "./pages/LoginPage";
import MePage from "./pages/MePage";
import MyTasksPage from "./pages/MyTasksPage";
import OnboardingPage from "./pages/OnboardingPage";
import PostTaskPage from "./pages/PostTaskPage";
import TeamPage from "./pages/TeamPage";
import WalletPage from "./pages/WalletPage";
import WhatsAppDevicePage from "./pages/WhatsAppDevicePage";

export default function App() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const {
    data: profile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsCallerAdmin();

  const [currentPage, setCurrentPage] = useState("dashboard");

  // Show login immediately -- no blocking on isInitializing
  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <Toaster richColors />
      </>
    );
  }

  // Show onboarding if profile not yet created
  const showOnboarding =
    isAuthenticated && isFetched && !profileLoading && profile === null;
  if (showOnboarding) {
    return (
      <>
        <OnboardingPage />
        <Toaster richColors />
      </>
    );
  }

  const handleNavigate = (page: string) => {
    if (page === "browse-tasks" && profile?.role === UserRole.client) {
      setCurrentPage("post-task");
      return;
    }
    if (page === "post-task" && profile?.role === UserRole.worker) {
      setCurrentPage("browse-tasks");
      return;
    }
    if (page === "admin" && !isAdmin) return;
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage onNavigate={handleNavigate} />;
      case "browse-tasks":
        return <BrowseTasksPage onNavigate={handleNavigate} />;
      case "post-task":
        return <PostTaskPage onNavigate={handleNavigate} />;
      case "my-tasks":
        return <MyTasksPage />;
      case "wallet":
        return <WalletPage onNavigate={handleNavigate} />;
      case "me":
        return <MePage onNavigate={handleNavigate} />;
      case "team":
        return <TeamPage />;
      case "invite":
        return <InvitePage />;
      case "bank-account":
        return <BankAccountPage onBack={() => handleNavigate("me")} />;
      case "whatsapp-device":
        return <WhatsAppDevicePage onBack={() => handleNavigate("me")} />;
      case "admin":
        return isAdmin ? (
          <AdminPage />
        ) : (
          <DashboardPage onNavigate={handleNavigate} />
        );
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <>
      <Layout currentPage={currentPage} onNavigate={handleNavigate}>
        {renderPage()}
      </Layout>
      <Toaster richColors />
    </>
  );
}
