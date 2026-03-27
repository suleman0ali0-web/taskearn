import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-between px-6 py-10">
      {/* Top logo area */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1 flex flex-col items-center justify-center gap-5"
      >
        {/* Green circle logo */}
        <div className="w-24 h-24 rounded-full bg-green-500 flex items-center justify-center shadow-lg shadow-green-900/40">
          <img
            src="/assets/generated/taskearn-logo-transparent.dim_120x120.png"
            alt="TaskEarn"
            className="w-16 h-16 object-contain"
          />
        </div>
        <h1 className="text-white text-3xl font-bold tracking-wide">
          TaskEarn
        </h1>
        <p className="text-gray-500 text-sm text-center">
          Earn Real Money Completing Tasks
        </p>
      </motion.div>

      {/* Bottom buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-sm space-y-3"
      >
        <button
          data-ocid="login.primary_button"
          type="button"
          onClick={login}
          disabled={isLoggingIn}
          className="w-full h-12 rounded-full bg-green-500 text-white font-semibold text-base flex items-center justify-center gap-2 hover:bg-green-400 transition-colors disabled:opacity-60"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" /> Logging in...
            </>
          ) : (
            "Login"
          )}
        </button>

        <button
          data-ocid="login.register.button"
          type="button"
          onClick={login}
          disabled={isLoggingIn}
          className="w-full h-12 rounded-full border border-green-500 text-green-500 font-semibold text-base flex items-center justify-center hover:bg-green-500/10 transition-colors disabled:opacity-60"
        >
          Register
        </button>

        <p className="text-center text-gray-600 text-sm pt-1 cursor-default">
          Forget Password?
        </p>

        <p className="text-center text-gray-700 text-xs pt-4">Version: 1.0.0</p>
      </motion.div>
    </div>
  );
}
