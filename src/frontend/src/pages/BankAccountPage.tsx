import { Input } from "@/components/ui/input";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  Info,
  Loader2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { PaymentMethod } from "../backend.d";
import {
  useGetCallerPaymentAccount,
  useSavePaymentAccount,
} from "../hooks/useQueries";

interface BankAccountPageProps {
  onBack: () => void;
}

export default function BankAccountPage({ onBack }: BankAccountPageProps) {
  const { data: existing, isLoading } = useGetCallerPaymentAccount();
  const saveAccount = useSavePaymentAccount();
  const [editing, setEditing] = useState(false);

  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.easypaisa);
  const [accountNumber, setAccountNumber] = useState("+923");
  const [accountName, setAccountName] = useState("");

  const showForm = !existing || editing;

  const handleSave = async () => {
    if (!accountNumber || accountNumber.length < 13) {
      toast.error("Please enter a valid number (+923XXXXXXXXX)");
      return;
    }
    if (!accountName.trim()) {
      toast.error("Please enter account holder name");
      return;
    }
    try {
      await saveAccount.mutateAsync({ method, accountNumber, accountName });
      toast.success("Account saved successfully!");
      setEditing(false);
    } catch {
      toast.error("Failed to save account. Please try again.");
    }
  };

  const handleEdit = () => {
    if (existing) {
      setMethod(existing.method);
      setAccountNumber(existing.accountNumber);
      setAccountName(existing.accountName);
    }
    setEditing(true);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="flex items-center px-4 pt-10 pb-4 bg-[#0a0a0a] border-b border-[#222]">
        <button
          data-ocid="bank_account.back.button"
          type="button"
          onClick={onBack}
          className="mr-3 text-green-500 flex items-center gap-1"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm">Back</span>
        </button>
        <h1 className="flex-1 text-center text-white font-bold text-lg pr-12">
          Bank Account
        </h1>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
        </div>
      ) : (
        <div className="px-4 py-6 space-y-4">
          {/* View mode: account already saved */}
          {!showForm && existing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {/* Binding success card */}
              <div className="bg-[#111] rounded-2xl border border-[#222] p-6 flex flex-col items-center mb-4">
                <div className="w-20 h-20 rounded-full bg-green-900/30 flex items-center justify-center mb-3">
                  <CreditCard className="w-10 h-10 text-green-500" />
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-green-500 font-semibold text-base">
                    Binding successful
                  </span>
                </div>
              </div>

              {/* Account details */}
              <div className="bg-[#111] rounded-2xl border border-[#222] overflow-hidden mb-4">
                {[
                  { label: "Country", value: "Pakistan" },
                  {
                    label: "Bank Name",
                    value:
                      existing.method === PaymentMethod.easypaisa
                        ? "EASYPAISA"
                        : "JAZZCASH",
                  },
                  { label: "Bank Account", value: existing.accountNumber },
                  { label: "Name", value: existing.accountName },
                ].map((row, i) => (
                  <div
                    key={row.label}
                    data-ocid={`bank_account.detail.item.${i + 1}`}
                    className="flex items-center justify-between px-4 py-3 border-b border-[#1a1a1a] last:border-0"
                  >
                    <span className="text-gray-400 text-sm">{row.label}</span>
                    <span className="text-white text-sm font-medium">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>

              <button
                data-ocid="bank_account.edit_button"
                type="button"
                onClick={handleEdit}
                className="w-full py-3 rounded-xl border border-green-500 text-green-500 font-semibold text-sm"
              >
                Modify Account
              </button>
            </motion.div>
          )}

          {/* Form mode */}
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Bank selector */}
              <div className="bg-[#111] rounded-2xl border border-[#222] p-4">
                <p className="text-gray-400 text-xs mb-3">Select Bank</p>
                <div className="flex gap-3">
                  {(
                    [
                      { value: PaymentMethod.easypaisa, label: "EASYPAISA" },
                      { value: PaymentMethod.jazzcash, label: "JAZZCASH" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      data-ocid={`bank_account.${opt.value}.toggle`}
                      type="button"
                      onClick={() => setMethod(opt.value)}
                      className={`flex-1 py-3 rounded-xl border text-sm font-semibold transition-colors ${
                        method === opt.value
                          ? "border-green-500 bg-green-900/20 text-green-400"
                          : "border-[#333] text-gray-400"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Account number */}
              <div className="bg-[#111] rounded-2xl border border-[#222] p-4 space-y-2">
                <label htmlFor="acct-number" className="text-gray-400 text-xs">
                  Account Number
                </label>
                <Input
                  id="acct-number"
                  data-ocid="bank_account.account_number.input"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="+923XXXXXXXXX"
                  className="bg-[#1a1a1a] border-[#333] text-white placeholder:text-gray-600 focus:border-green-500"
                />
              </div>

              {/* Account name */}
              <div className="bg-[#111] rounded-2xl border border-[#222] p-4 space-y-2">
                <label htmlFor="acct-name" className="text-gray-400 text-xs">
                  Account Holder Name
                </label>
                <Input
                  id="acct-name"
                  data-ocid="bank_account.account_name.input"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Account holder name"
                  className="bg-[#1a1a1a] border-[#333] text-white placeholder:text-gray-600 focus:border-green-500"
                />
              </div>

              {/* Save button */}
              <button
                data-ocid="bank_account.save_button"
                type="button"
                onClick={handleSave}
                disabled={saveAccount.isPending}
                className="w-full py-3 rounded-xl bg-green-500 text-black font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {saveAccount.isPending && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                {saveAccount.isPending ? "Saving..." : "Save"}
              </button>

              {editing && (
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="w-full py-3 rounded-xl border border-[#333] text-gray-400 text-sm"
                >
                  Cancel
                </button>
              )}
            </motion.div>
          )}

          {/* Notes section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-[#111] rounded-2xl border border-[#222] p-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-green-500" />
              <span className="text-green-500 font-semibold text-sm">
                Notes
              </span>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-gray-400 text-xs font-medium mb-1">
                  Bank Name:
                </p>
                <p className="text-gray-500 text-xs">
                  1. EASYPAISA or JAZZCASH
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium mb-1">
                  Bank Account:
                </p>
                <p className="text-gray-500 text-xs">
                  1. Your mobile wallet number.
                </p>
                <p className="text-gray-500 text-xs">
                  2. Must be a registered Easypaisa or JazzCash number.
                </p>
              </div>
              <div className="flex items-start gap-2 bg-[#1a1a1a] rounded-xl p-3">
                <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                <p className="text-gray-400 text-xs">
                  Withdrawals will be sent to this account. Make sure the
                  details are correct.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
