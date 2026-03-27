import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Coins } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "../hooks/useQueries";

interface MePageProps {
  onNavigate: (page: string) => void;
}

function getUserId(principal?: string): string {
  if (!principal) return "------";
  const cleaned = principal.replace(/-/g, "");
  return cleaned.slice(-8).toUpperCase();
}

export default function MePage({ onNavigate }: MePageProps) {
  const { identity, clear } = useInternetIdentity();
  const { data: profile, isLoading } = useGetCallerUserProfile();

  const principal = identity?.getPrincipal().toString();
  const userId = getUserId(principal);
  const balance = profile?.walletBalance ?? 0n;
  const balanceNum = Number(balance);

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-[#0a0a0a] px-4 pt-10 pb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-white font-bold text-xl">Me</span>
          <span className="text-gray-400 text-sm">ID: {userId}</span>
        </div>
        <div>
          <p className="text-gray-400 text-sm mb-1">Hi</p>
          <p className="text-white text-2xl font-bold">{userId}</p>
          {principal && (
            <p className="text-gray-500 text-xs mt-1 truncate max-w-[260px]">
              {principal.slice(0, 24)}...
            </p>
          )}
        </div>
      </div>

      {/* Balance card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 -mt-2"
      >
        <div className="bg-[#111] rounded-2xl p-5 border border-[#222]">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-gray-400 text-xs mb-1">Account balance(Rs)</p>
              {isLoading ? (
                <Skeleton className="h-9 w-32 bg-[#222]" />
              ) : (
                <p className="text-green-400 text-3xl font-bold">
                  {balanceNum.toFixed(2)}
                </p>
              )}
              <button
                data-ocid="me.withdraw.button"
                type="button"
                onClick={() => onNavigate("wallet")}
                className="mt-2 text-green-500 text-sm font-medium flex items-center gap-1"
              >
                Withdraw <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="w-16 h-16 rounded-full bg-green-900/30 flex items-center justify-center">
              <Coins className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="mt-4 flex gap-6">
            <div>
              <p className="text-gray-500 text-xs">Withdrawal Review</p>
              <p className="text-white text-sm font-semibold">0.00</p>
            </div>
            <div>
              <p className="text-gray-500 text-xs">Withdraw Success</p>
              <p className="text-white text-sm font-semibold">0.00</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Earnings table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mx-4 mt-4"
      >
        <div className="bg-[#111] rounded-2xl border border-[#222] overflow-hidden">
          <div className="flex border-b border-[#222]">
            <button
              type="button"
              className="flex-1 py-3 text-green-500 font-semibold text-sm border-b-2 border-green-500"
            >
              Today
            </button>
            <button type="button" className="flex-1 py-3 text-gray-500 text-sm">
              Total
            </button>
          </div>
          {[
            { label: "Task Income", value: "0.00" },
            { label: "Invite Bonus", value: "0.00" },
            { label: "Activity income", value: "0.00" },
            { label: "Other", value: "0.00" },
          ].map((row, i) => (
            <div
              key={row.label}
              data-ocid={`me.earnings.item.${i + 1}`}
              className="flex justify-between items-center px-4 py-3 border-b border-[#1a1a1a] last:border-0"
            >
              <span className="text-gray-400 text-sm">{row.label}</span>
              <span className="text-white text-sm font-medium">
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* WhatsApp Device row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.13 }}
        className="mx-4 mt-4"
      >
        <button
          data-ocid="me.whatsapp_device.button"
          type="button"
          onClick={() => onNavigate("whatsapp-device")}
          className="w-full bg-[#111] rounded-2xl border border-[#222] px-4 py-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" fill="#25D366" />
                <path
                  d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"
                  fill="white"
                />
              </svg>
            </div>
            <span className="text-white text-sm font-medium">
              WhatsApp Device
            </span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </button>
      </motion.div>

      {/* Receiving account row */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="mx-4 mt-3"
      >
        <button
          data-ocid="me.receiving_account.button"
          type="button"
          onClick={() => onNavigate("bank-account")}
          className="w-full bg-[#111] rounded-2xl border border-[#222] px-4 py-4 flex items-center justify-between"
        >
          <span className="text-white text-sm font-medium">
            Receiving account
          </span>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </button>
      </motion.div>

      {/* Logout */}
      <div className="mx-4 mt-3 mb-6">
        <button
          data-ocid="me.logout.button"
          type="button"
          onClick={clear}
          className="w-full bg-[#111] rounded-2xl border border-[#222] px-4 py-4 text-red-400 text-sm font-medium"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
