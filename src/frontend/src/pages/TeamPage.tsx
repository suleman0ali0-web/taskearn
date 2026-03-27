import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

function getUserId(principal?: string): string {
  if (!principal) return "------";
  const cleaned = principal.replace(/-/g, "");
  return cleaned.slice(-8).toUpperCase();
}

const TEAM_STATS = [
  { label: "Total Team Bonus", value: "Rs0.00" },
  { label: "Invite Bonus", value: "Rs0.00" },
  { label: "Invite Share", value: "Rs0.00" },
];

const INVITER_STATS = [
  { label: "ID", value: "\u2014" },
  { label: "Team Size", value: "0" },
  { label: "Assets", value: "Rs0" },
];

const ACTIVITY_STATS = [
  { label: "Add New Users", value: "0" },
  { label: "Online 48h", value: "0" },
  { label: "Online 96h", value: "0" },
];

export default function TeamPage() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString();
  const userId = getUserId(principal);
  const inviteLink = `${window.location.origin}?ref=${userId}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Join TaskEarn and earn real money! Use my invite link: ${inviteLink}`)}`;

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-[#0a0a0a] px-4 pt-10 pb-5">
        <div className="flex items-center justify-between">
          <span className="text-white font-bold text-xl">Team</span>
          <span className="text-gray-400 text-sm">ID: {userId}</span>
        </div>
      </div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-4"
      >
        <div className="bg-[#111] rounded-2xl border border-[#222] p-4 grid grid-cols-3 gap-2 text-center">
          {TEAM_STATS.map((s) => (
            <div key={s.label} className="flex flex-col gap-1">
              <span className="text-green-400 text-base font-bold">
                {s.value}
              </span>
              <span className="text-gray-500 text-[10px]">{s.label}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Announcement bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.08 }}
        className="mx-4 mt-3"
      >
        <div className="bg-green-900/30 border border-green-800/40 rounded-xl px-4 py-3">
          <p className="text-green-400 text-xs text-center">
            ID: {userId} — Invite friends and earn Rs5000!
          </p>
        </div>
      </motion.div>

      {/* My Inviter */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mx-4 mt-4"
      >
        <div className="bg-[#111] rounded-2xl border border-[#222] p-4">
          <p className="text-white font-semibold text-sm mb-3">My Inviter</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            {INVITER_STATS.map((s) => (
              <div key={s.label} className="flex flex-col gap-1">
                <span className="text-white text-sm font-bold">{s.value}</span>
                <span className="text-gray-500 text-xs">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Top Players banner */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.12 }}
        className="mx-4 mt-4"
      >
        <div className="bg-gradient-to-r from-yellow-900/50 to-yellow-700/30 border border-yellow-800/40 rounded-2xl px-4 py-3 text-center">
          <span className="text-yellow-400 font-bold text-sm tracking-widest">
            🏆 TOP PLAYERS
          </span>
        </div>
      </motion.div>

      {/* My Team */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.14 }}
        className="mx-4 mt-4"
      >
        <div className="bg-[#111] rounded-2xl border border-[#222] p-4">
          <p className="text-white font-semibold text-sm mb-3">My Team</p>
          <div className="flex gap-6">
            <div>
              <p className="text-white text-base font-bold">
                0{" "}
                <span className="text-gray-500 text-xs font-normal">
                  Friends
                </span>
              </p>
              <p className="text-gray-500 text-xs">Team Size</p>
            </div>
            <div>
              <p className="text-white text-base font-bold">
                0{" "}
                <span className="text-gray-500 text-xs font-normal">
                  Friends
                </span>
              </p>
              <p className="text-gray-500 text-xs">Withdrawals &ge; 1</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {ACTIVITY_STATS.map((s) => (
              <div
                key={s.label}
                className="bg-[#1a1a1a] rounded-xl p-3 text-center"
              >
                <p className="text-green-400 text-lg font-bold">{s.value}</p>
                <p className="text-gray-500 text-[10px] mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Share button */}
      <div className="mx-4 mt-6 mb-6">
        <a
          data-ocid="team.whatsapp.button"
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className="w-full bg-green-500 text-white font-semibold rounded-full h-12 flex items-center justify-center text-base hover:bg-green-400 transition-colors"
        >
          📲 Share on WhatsApp
        </a>
      </div>
    </div>
  );
}
