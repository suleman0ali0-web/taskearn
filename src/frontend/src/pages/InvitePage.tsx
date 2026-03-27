import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

function getUserId(principal?: string): string {
  if (!principal) return "------";
  const cleaned = principal.replace(/-/g, "");
  return cleaned.slice(-8).toUpperCase();
}

export default function InvitePage() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString();
  const userId = getUserId(principal);
  const inviteLink = `${window.location.origin}?ref=${userId}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Join TaskEarn and earn real money! Use my invite link: ${inviteLink}`)}`;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    toast.success("Link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-[#0a0a0a] px-4 pt-10 pb-5">
        <div className="flex items-center justify-between">
          <span className="text-white font-bold text-xl">Invite</span>
          <span className="text-gray-400 text-sm">ID: {userId}</span>
        </div>
      </div>

      {/* Invite code */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-6"
      >
        <div className="bg-[#111] rounded-2xl border border-[#222] p-6 text-center">
          <p className="text-gray-400 text-xs mb-2">Your Invite Code</p>
          <p className="text-green-400 text-4xl font-bold tracking-widest">
            {userId}
          </p>
        </div>
      </motion.div>

      {/* Bonus info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.08 }}
        className="mx-4 mt-4"
      >
        <div className="bg-green-900/20 border border-green-800/40 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎁</span>
            <div>
              <p className="text-white text-sm font-semibold">
                New user gets Rs 100 bonus
              </p>
              <p className="text-gray-400 text-xs">
                When they sign up via your link
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">💰</span>
            <div>
              <p className="text-white text-sm font-semibold">
                You get Rs 5000
              </p>
              <p className="text-gray-400 text-xs">
                When your invitee completes Google login
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Invite link */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mx-4 mt-4"
      >
        <div className="bg-[#111] border border-[#222] rounded-2xl p-4">
          <p className="text-gray-400 text-xs mb-2">Your Invite Link</p>
          <p className="text-gray-300 text-xs break-all font-mono">
            {inviteLink}
          </p>
        </div>
      </motion.div>

      {/* Buttons */}
      <div className="mx-4 mt-5 space-y-3 mb-6">
        <a
          data-ocid="invite.whatsapp.button"
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full bg-green-500 text-white font-semibold rounded-full h-12 flex items-center justify-center text-base hover:bg-green-400 transition-colors"
        >
          📲 Share on WhatsApp
        </a>
        <button
          data-ocid="invite.copy.button"
          type="button"
          onClick={handleCopy}
          className="w-full border border-green-500 text-green-500 font-semibold rounded-full h-12 flex items-center justify-center text-base hover:bg-green-500/10 transition-colors"
        >
          {copied ? "✅ Copied!" : "Copy Invite Link"}
        </button>
      </div>
    </div>
  );
}
