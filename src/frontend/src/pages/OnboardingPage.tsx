import { Button } from "@/components/ui/button";
import { Briefcase, Loader2, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  PaymentMethod,
  UserRole,
  useSaveCallerUserProfile,
} from "../hooks/useQueries";

export default function OnboardingPage() {
  const { identity } = useInternetIdentity();
  const [role, setRole] = useState<UserRole | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(
    null,
  );
  const saveProfile = useSaveCallerUserProfile();

  const handleSubmit = async () => {
    if (!role || !paymentMethod || !identity) return;
    const now = BigInt(Date.now()) * 1_000_000n;
    const profile: UserProfile = {
      id: identity.getPrincipal(),
      role,
      paymentMethod,
      walletBalance: 0n,
      createTimestamp: now,
      updateTimestamp: now,
    };
    try {
      await saveProfile.mutateAsync(profile);
      toast.success("Profile created! Welcome to TaskEarn \uD83C\uDF89");
    } catch (e: unknown) {
      toast.error(
        `Failed to save profile: ${e instanceof Error ? e.message : String(e)}`,
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary to-accent flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-card rounded-2xl shadow-card p-8"
      >
        <h1 className="font-display text-2xl font-bold mb-2">
          Welcome to TaskEarn!
        </h1>
        <p className="text-muted-foreground mb-8">
          Set up your profile to get started
        </p>

        {/* Role selection */}
        <div className="mb-6">
          <p className="font-semibold mb-3">I want to...</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              data-ocid="onboarding.client.button"
              onClick={() => setRole(UserRole.client)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                role === UserRole.client
                  ? "border-primary bg-secondary text-primary"
                  : "border-border bg-background hover:border-primary/50"
              }`}
            >
              <Briefcase className="w-8 h-8" />
              <span className="font-semibold">Post Tasks</span>
              <span className="text-xs text-muted-foreground text-center">
                Hire workers for micro-tasks
              </span>
            </button>
            <button
              type="button"
              data-ocid="onboarding.worker.button"
              onClick={() => setRole(UserRole.worker)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                role === UserRole.worker
                  ? "border-primary bg-secondary text-primary"
                  : "border-border bg-background hover:border-primary/50"
              }`}
            >
              <TrendingUp className="w-8 h-8" />
              <span className="font-semibold">Earn Money</span>
              <span className="text-xs text-muted-foreground text-center">
                Complete tasks for PKR rewards
              </span>
            </button>
          </div>
        </div>

        {/* Payment method */}
        <div className="mb-8">
          <p className="font-semibold mb-3">Preferred payment method</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              data-ocid="onboarding.easypaisa.button"
              onClick={() => setPaymentMethod(PaymentMethod.easypaisa)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                paymentMethod === PaymentMethod.easypaisa
                  ? "border-[#34C759] bg-[#34C759]/10"
                  : "border-border hover:border-[#34C759]/50"
              }`}
            >
              <span className="text-2xl">&#x1F7E2;</span>
              <span className="font-semibold text-sm">Easypaisa</span>
            </button>
            <button
              type="button"
              data-ocid="onboarding.jazzcash.button"
              onClick={() => setPaymentMethod(PaymentMethod.jazzcash)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                paymentMethod === PaymentMethod.jazzcash
                  ? "border-[#FF3B30] bg-[#FF3B30]/10"
                  : "border-border hover:border-[#FF3B30]/50"
              }`}
            >
              <span className="text-2xl">&#x1F534;</span>
              <span className="font-semibold text-sm">JazzCash</span>
            </button>
          </div>
        </div>

        <Button
          data-ocid="onboarding.submit_button"
          onClick={handleSubmit}
          disabled={!role || !paymentMethod || saveProfile.isPending}
          className="w-full h-12 text-base font-semibold rounded-xl"
        >
          {saveProfile.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Setting up...
            </>
          ) : (
            "Get Started \u2192"
          )}
        </Button>
      </motion.div>
    </div>
  );
}
