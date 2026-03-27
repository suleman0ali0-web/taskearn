import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useGetTransactionHistory,
  useWithdraw,
} from "../hooks/useQueries";
import { formatPKR, formatTimestamp, transactionLabel } from "../lib/format";

const PRESET_AMOUNTS = [200, 500, 1000, 2200, 5000, 10000];

interface WalletPageProps {
  onNavigate: (page: string) => void;
}

export default function WalletPage({ onNavigate }: WalletPageProps) {
  const { identity } = useInternetIdentity();
  const { data: profile, isLoading: profileLoading } =
    useGetCallerUserProfile();
  const { data: transactions } = useGetTransactionHistory(
    identity?.getPrincipal() ?? null,
  );
  const withdraw = useWithdraw();
  const [selected, setSelected] = useState<number | null>(null);

  const paymentMethod = profile?.paymentMethod;
  const isEasypaisa = paymentMethod === "easypaisa";
  const pmLabel = isEasypaisa ? "Easypaisa" : "JazzCash";
  const balance = Number(profile?.walletBalance ?? 0n);

  const handleWithdraw = async () => {
    if (!selected) {
      toast.error("Select a withdrawal amount");
      return;
    }
    if (selected > balance) {
      toast.error("Insufficient balance");
      return;
    }
    try {
      await withdraw.mutateAsync(BigInt(selected));
      toast.success(
        `PKR ${selected.toLocaleString("en-PK")} withdrawn to ${pmLabel}!`,
      );
      setSelected(null);
    } catch (e: unknown) {
      toast.error(
        `Withdrawal failed: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-[#0a0a0a] px-4 pt-10 pb-4 flex items-center gap-3">
        <button
          type="button"
          data-ocid="wallet.back.button"
          onClick={() => onNavigate("me")}
          className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-white font-bold text-xl">Withdrawal</span>
      </div>

      {/* Account section */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-4"
      >
        <p className="text-gray-400 text-xs mb-2">Account</p>
        <div className="bg-[#111] rounded-2xl border border-[#222] p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                isEasypaisa ? "bg-[#34C759]" : "bg-[#FF3B30]"
              }`}
            >
              {isEasypaisa ? "EP" : "JC"}
            </div>
            <div>
              <p className="text-white text-sm font-medium">{pmLabel}</p>
              <p className="text-gray-500 text-xs">Linked account</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Balance card */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.05 }}
        className="mx-4 mt-4"
      >
        <p className="text-gray-400 text-xs mb-2">Money(Rs)</p>
        <div className="bg-[#111] rounded-2xl border border-[#222] p-5">
          {profileLoading ? (
            <Skeleton className="h-10 w-40 bg-[#222]" />
          ) : (
            <p className="text-white text-3xl font-bold">
              Rs {balance.toFixed(2)}
            </p>
          )}
          <p className="text-gray-500 text-xs mt-1">Account balance</p>
          <p className="text-gray-600 text-xs mt-0.5">
            Daily withdrawal frequency: 8 times
          </p>
        </div>
      </motion.div>

      {/* Preset amounts */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.08 }}
        className="mx-4 mt-4"
      >
        <p className="text-gray-400 text-xs mb-2">Select Amount (PKR)</p>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_AMOUNTS.map((amount) => (
            <button
              key={amount}
              type="button"
              data-ocid="wallet.amount.button"
              onClick={() => setSelected(amount)}
              className={`rounded-xl py-3 text-sm font-semibold border transition-all ${
                selected === amount
                  ? "bg-green-500/10 border-green-500 text-green-400"
                  : "bg-[#111] border-[#222] text-gray-300"
              }`}
            >
              {amount.toLocaleString("en-PK")}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Summary */}
      {selected && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mx-4 mt-4"
        >
          <div className="bg-[#111] rounded-2xl border border-[#222] p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Withdrawal amount</span>
              <span className="text-white">
                Rs {selected.toLocaleString("en-PK")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Service Fee</span>
              <span className="text-green-400">0%</span>
            </div>
            <div className="flex justify-between border-t border-[#222] pt-2">
              <span className="text-white font-medium">Actual amount</span>
              <span className="text-green-400 font-bold">
                Rs {selected.toLocaleString("en-PK")}
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Submit */}
      <div className="mx-4 mt-5 mb-6">
        <button
          data-ocid="wallet.withdraw.submit_button"
          type="button"
          onClick={handleWithdraw}
          disabled={withdraw.isPending || !selected}
          className="w-full h-12 rounded-full bg-green-500 text-white font-semibold text-base flex items-center justify-center gap-2 hover:bg-green-400 transition-colors disabled:opacity-50"
        >
          {withdraw.isPending ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" /> Processing...
            </>
          ) : (
            `Withdraw${selected ? ` Rs ${selected.toLocaleString("en-PK")}` : ""}`
          )}
        </button>
      </div>

      {/* Transaction history */}
      {transactions && transactions.length > 0 && (
        <div className="mx-4 mb-6">
          <p className="text-gray-400 text-xs mb-2">Recent Transactions</p>
          <div className="bg-[#111] rounded-2xl border border-[#222] overflow-hidden">
            {transactions.slice(0, 10).map((tx, i) => (
              <div
                key={tx.id.toString()}
                data-ocid={`wallet.transactions.item.${i + 1}`}
                className="flex justify-between items-center px-4 py-3 border-b border-[#1a1a1a] last:border-0"
              >
                <div>
                  <p className="text-white text-sm">
                    {transactionLabel(tx.transactionType)}
                  </p>
                  <p className="text-gray-600 text-xs">
                    {formatTimestamp(tx.timestamp)}
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    tx.transactionType === "deposit" ||
                    tx.transactionType === "taskReward"
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {tx.transactionType === "deposit" ||
                  tx.transactionType === "taskReward"
                    ? "+"
                    : "-"}
                  {formatPKR(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
