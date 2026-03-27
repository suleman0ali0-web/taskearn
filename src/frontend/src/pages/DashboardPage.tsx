import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, ListTodo, TrendingUp, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { UserRole } from "../backend.d";
import { useGetCallerUserProfile, useGetOpenTasks } from "../hooks/useQueries";
import { formatPKR } from "../lib/format";

interface DashboardPageProps {
  onNavigate: (page: string) => void;
}

const EASY_TASKS = [
  {
    title: "Like & Follow on Instagram",
    reward: 50,
    category: "Social",
    link: null,
    action: null,
  },
  {
    title: "Join WhatsApp Channel",
    reward: 50,
    category: "WhatsApp",
    link: "https://whatsapp.com/channel/0029VbCOVty3bbUxLbVAeW25",
    action: null,
  },
  {
    title: "Complete a short survey",
    reward: 100,
    category: "Survey",
    link: null,
    action: null,
  },
  {
    title: "Data entry (30 rows)",
    reward: 150,
    category: "Data",
    link: null,
    action: null,
  },
  {
    title: "Watch a YouTube video",
    reward: 75,
    category: "Video",
    link: null,
    action: null,
  },
  {
    title: "Join WhatsApp Group",
    reward: 50,
    category: "WhatsApp",
    link: null,
    action: null,
  },
  {
    title: "Rate an app on Play Store",
    reward: 80,
    category: "App",
    link: null,
    action: null,
  },
  {
    title: "Share a post on Facebook",
    reward: 60,
    category: "Social",
    link: null,
    action: null,
  },
  {
    title: "Register on a website",
    reward: 200,
    category: "Web",
    link: null,
    action: null,
  },
  // Quran App Installs
  {
    title: "Install Al Quran (Tafsir & by Word)",
    reward: 1000,
    category: "Install",
    link: "https://play.google.com/store/apps/details?id=com.greentech.quran",
    action: "install",
  },
  {
    title: "Install iQuran - القرآن الكريم",
    reward: 1000,
    category: "Install",
    link: "https://play.google.com/store/apps/details?id=com.iquran",
    action: "install",
  },
  {
    title: "Install Quran Majeed - Prayer Times",
    reward: 1000,
    category: "Install",
    link: "https://play.google.com/store/apps/details?id=com.pakdata.quranmajeed",
    action: "install",
  },
];

const ACTION_LABELS: Record<string, string> = {
  play: "Play Game",
  install: "Install App",
};

export default function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { data: profile, isLoading: profileLoading } =
    useGetCallerUserProfile();
  const { data: openTasks, isLoading: tasksLoading } = useGetOpenTasks();

  const isWorker = profile?.role === UserRole.worker;

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-[#0a0a0a] px-4 pt-10 pb-5">
        <h1 className="text-white font-bold text-xl mb-1">
          {isWorker ? "Worker Home" : "Client Home"}
        </h1>
        <p className="text-gray-500 text-sm">
          {isWorker
            ? "Find tasks and earn PKR"
            : "Post tasks and manage workers"}
        </p>
      </div>

      {/* Stats row */}
      <div className="px-4 mt-4 grid grid-cols-3 gap-3">
        {[
          {
            label: "Balance",
            value: profileLoading
              ? null
              : formatPKR(profile?.walletBalance ?? 0n),
            icon: Wallet,
            color: "text-green-400",
          },
          {
            label: "Tasks",
            value: tasksLoading ? null : String(openTasks?.length ?? 0),
            icon: ListTodo,
            color: "text-blue-400",
          },
          {
            label: "Earnings",
            value: profileLoading
              ? null
              : formatPKR(profile?.walletBalance ?? 0n),
            icon: TrendingUp,
            color: "text-yellow-400",
          },
        ].map(({ label, value, icon: Icon, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-[#111] rounded-2xl border border-[#222] p-3"
          >
            <Icon className={`w-5 h-5 mb-2 ${color}`} />
            {value === null ? (
              <Skeleton className="h-5 w-14 bg-[#222] mb-1" />
            ) : (
              <p className="text-white font-bold text-sm leading-tight">
                {value}
              </p>
            )}
            <p className="text-gray-500 text-[10px] mt-0.5">{label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="px-4 mt-5 space-y-3">
        <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">
          Quick Actions
        </p>

        {isWorker ? (
          <motion.button
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            type="button"
            data-ocid="dashboard.browse_tasks.button"
            onClick={() => onNavigate("browse-tasks")}
            className="w-full bg-[#111] rounded-2xl border border-[#222] p-4 flex items-center justify-between hover:border-green-800 transition-colors"
          >
            <div className="text-left">
              <p className="text-white font-semibold text-sm">
                Browse Available Tasks
              </p>
              <p className="text-gray-500 text-xs mt-0.5">
                {openTasks?.length ?? 0} tasks waiting for you
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-500" />
          </motion.button>
        ) : (
          <motion.button
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            type="button"
            data-ocid="dashboard.post_task.button"
            onClick={() => onNavigate("post-task")}
            className="w-full bg-[#111] rounded-2xl border border-[#222] p-4 flex items-center justify-between hover:border-green-800 transition-colors"
          >
            <div className="text-left">
              <p className="text-white font-semibold text-sm">
                Post a New Task
              </p>
              <p className="text-gray-500 text-xs mt-0.5">
                Hire workers for your micro-tasks
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-500" />
          </motion.button>
        )}

        <motion.button
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25 }}
          type="button"
          data-ocid="dashboard.wallet.button"
          onClick={() => onNavigate("wallet")}
          className="w-full bg-[#111] rounded-2xl border border-[#222] p-4 flex items-center justify-between hover:border-green-800 transition-colors"
        >
          <div className="text-left">
            <p className="text-white font-semibold text-sm">
              Wallet & Withdrawals
            </p>
            <p className="text-gray-500 text-xs mt-0.5">
              Balance: {profile ? formatPKR(profile.walletBalance) : "PKR 0"}
            </p>
          </div>
          <div className="flex gap-1.5">
            <span className="text-[10px] bg-[#34C759]/20 text-[#34C759] px-2 py-0.5 rounded-full font-medium">
              Easypaisa
            </span>
            <span className="text-[10px] bg-[#FF3B30]/20 text-[#FF3B30] px-2 py-0.5 rounded-full font-medium">
              JazzCash
            </span>
          </div>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          type="button"
          data-ocid="dashboard.my_tasks.button"
          onClick={() => onNavigate("my-tasks")}
          className="w-full bg-[#111] rounded-2xl border border-[#222] p-4 flex items-center justify-between hover:border-green-800 transition-colors"
        >
          <div className="text-left">
            <p className="text-white font-semibold text-sm">My Tasks</p>
            <p className="text-gray-500 text-xs mt-0.5">
              {isWorker ? "Track your applied tasks" : "Manage posted tasks"}
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-500" />
        </motion.button>
      </div>

      {/* Easy tasks section */}
      <div className="px-4 mt-5 mb-6">
        <p className="text-gray-400 text-xs font-medium uppercase tracking-wider mb-3">
          Easy Tasks
        </p>
        <div className="space-y-2">
          {EASY_TASKS.map((task, i) => (
            <motion.div
              key={task.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 + i * 0.04 }}
              className="w-full bg-[#111] rounded-xl border border-[#222] px-4 py-3 flex items-center justify-between"
            >
              <div className="flex-1">
                <p className="text-white text-sm">{task.title}</p>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full mt-1 inline-block ${
                    task.action === "install"
                      ? "bg-blue-500/20 text-blue-400"
                      : task.action === "play"
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "text-gray-500 bg-[#1a1a1a]"
                  }`}
                >
                  {task.category}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-400 text-sm font-bold">
                  PKR {task.reward}
                </span>
                {task.link && (
                  <button
                    type="button"
                    onClick={() => window.open(task.link!, "_blank")}
                    className={`text-[11px] font-semibold px-3 py-1 rounded-full ${
                      task.action === "install"
                        ? "bg-blue-500 text-white"
                        : task.action === "play"
                          ? "bg-yellow-500 text-black"
                          : "bg-green-600 text-white"
                    }`}
                  >
                    {task.action ? ACTION_LABELS[task.action] : "Go"}
                  </button>
                )}
                {!task.link && (
                  <button
                    type="button"
                    onClick={() => onNavigate("browse-tasks")}
                    className="text-[11px] font-semibold px-3 py-1 rounded-full bg-green-600 text-white"
                  >
                    Start
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
