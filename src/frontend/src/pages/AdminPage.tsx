import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, ListChecks, Users } from "lucide-react";
import { motion } from "motion/react";
import { useGetAdminStats } from "../hooks/useQueries";
import { formatPKR } from "../lib/format";

export default function AdminPage() {
  const { data: stats, isLoading } = useGetAdminStats();

  const cards = stats
    ? [
        {
          label: "Total Fees Collected",
          value: formatPKR(stats.totalFees),
          icon: DollarSign,
          color: "text-primary",
        },
        {
          label: "Active Tasks",
          value: stats.activeTasks.toString(),
          icon: ListChecks,
          color: "text-blue-600",
        },
        {
          label: "Total Users",
          value: stats.userCount.toString(),
          icon: Users,
          color: "text-purple-600",
        },
      ]
    : [];

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <motion.h1
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-2xl font-bold mb-6"
      >
        Admin Panel
      </motion.h1>

      {isLoading ? (
        <div data-ocid="admin.loading_state" className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {cards.map(({ label, value, icon: Icon, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              data-ocid={`admin.stat.card.${i + 1}`}
            >
              <Card className="shadow-card">
                <CardContent className="p-5">
                  <Icon className={`w-8 h-8 mb-3 ${color}`} />
                  <p className="font-display text-2xl font-bold">{value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-8 p-4 rounded-xl bg-secondary text-sm text-muted-foreground"
      >
        <p className="font-semibold text-foreground mb-1">
          Platform Information
        </p>
        <p>
          TaskEarn collects a 10% fee on all task completions. Funds are held in
          escrow until task approval.
        </p>
      </motion.div>
    </div>
  );
}
