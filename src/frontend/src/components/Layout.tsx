import { useQueryClient } from "@tanstack/react-query";
import { Home, ListTodo, Share2, User, Users } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { UserRole } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "../hooks/useQueries";

interface LayoutProps {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Layout({
  children,
  currentPage,
  onNavigate,
}: LayoutProps) {
  const { clear } = useInternetIdentity();
  const { data: profile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();

  // clear and queryClient available via MePage logout button
  void clear;
  void queryClient;

  const isWorker = profile?.role === UserRole.worker;

  const navItems = [
    { id: "dashboard", label: "Home", icon: Home },
    {
      id: isWorker ? "browse-tasks" : "post-task",
      label: "Tasks",
      icon: ListTodo,
    },
    { id: "invite", label: "Invite", icon: Share2 },
    { id: "team", label: "Team", icon: Users },
    { id: "me", label: "Me", icon: User },
  ];

  // Treat "wallet" as "me" for active state
  const activeId =
    currentPage === "wallet" || currentPage === "me"
      ? "me"
      : currentPage === "browse-tasks" || currentPage === "post-task"
        ? isWorker
          ? "browse-tasks"
          : "post-task"
        : currentPage;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="min-h-full"
        >
          {children}
        </motion.div>
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-50 bg-[#0a0a0a] border-t border-[#222] flex justify-around items-center h-16 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-ocid={`nav.${item.id}.link`}
              onClick={() => onNavigate(item.id)}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 py-1 transition-colors"
            >
              <Icon
                className={`w-5 h-5 transition-colors ${
                  isActive ? "text-green-500" : "text-gray-500"
                }`}
              />
              <span
                className={`text-[10px] font-medium transition-colors ${
                  isActive ? "text-green-500" : "text-gray-500"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
