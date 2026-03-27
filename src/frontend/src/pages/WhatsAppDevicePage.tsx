import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle, Plus, Smartphone } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

function getUserId(principal?: string): string {
  if (!principal) return "------";
  const cleaned = principal.replace(/-/g, "");
  return cleaned.slice(-8).toUpperCase();
}

interface WhatsAppDevicePageProps {
  onBack: () => void;
}

export default function WhatsAppDevicePage({
  onBack,
}: WhatsAppDevicePageProps) {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString();
  const userId = getUserId(principal);

  const [showForm, setShowForm] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [linkedNumber, setLinkedNumber] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = () => {
    const digits = phoneNumber.replace(/\D/g, "");
    if (digits.length < 10) return;
    setIsConnecting(true);
    // Format for Pakistan (+92)
    const formatted = digits.startsWith("92")
      ? digits
      : digits.startsWith("0")
        ? `92${digits.slice(1)}`
        : `92${digits}`;
    // Open WhatsApp with user's number
    const waUrl = `https://wa.me/${formatted}?text=TaskEarn%3A%20Your%20WhatsApp%20device%20has%20been%20linked%20successfully!%20Your%20ID%3A%20${userId}`;
    window.open(waUrl, "_blank");
    setTimeout(() => {
      setLinkedNumber(phoneNumber);
      setShowForm(false);
      setIsConnecting(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-green-900 px-4 pt-10 pb-6">
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            data-ocid="whatsapp_device.back.button"
            onClick={onBack}
            className="text-white p-1"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-white font-bold text-base">
            WhatsApp Device
          </span>
          <span className="text-green-200 text-xs">ID: {userId}</span>
        </div>

        {/* Income stats */}
        <div className="grid grid-cols-3 gap-3 mt-2">
          {[
            {
              label: "WhatsApp income",
              value: linkedNumber ? "Rs50.00" : "Rs0.00",
            },
            { label: "Task income", value: "Rs0.00" },
            {
              label: "Online income",
              value: linkedNumber ? "Rs25.00" : "Rs0.00",
            },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-white font-bold text-base">{stat.value}</p>
              <p className="text-green-200 text-[10px] mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Security note */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-4 mt-5"
      >
        <div className="bg-[#111] rounded-2xl border border-[#222] p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <p className="text-gray-400 text-xs leading-relaxed">
            Exclusive fingerprint technology to ensure the security of your
            WhatsApp device.
          </p>
        </div>
      </motion.div>

      {/* Linked device card */}
      <AnimatePresence>
        {linkedNumber && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mx-4 mt-4"
            data-ocid="whatsapp_device.linked_card"
          >
            <div className="bg-[#111] rounded-2xl border border-green-500/40 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 24 24"
                  fill="white"
                  className="w-5 h-5"
                  aria-hidden="true"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.977-1.418A9.955 9.955 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18a7.946 7.946 0 01-4.054-1.107l-.29-.174-3.003.856.845-3.073-.19-.307A7.944 7.944 0 014 12c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-white text-sm font-semibold">
                  WhatsApp Connected
                </p>
                <p className="text-green-400 text-xs">{linkedNumber}</p>
              </div>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add WhatsApp button */}
      {!linkedNumber && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mx-4 mt-4"
        >
          <Button
            data-ocid="whatsapp_device.add.button"
            variant="outline"
            onClick={() => setShowForm(true)}
            className="w-full h-12 bg-white text-black border-white hover:bg-gray-100 font-semibold rounded-full flex items-center gap-2"
          >
            <Plus className="w-5 h-5 text-green-500" />
            Add WhatsApp
          </Button>
        </motion.div>
      )}

      {/* Open WhatsApp button (after linking) */}
      {linkedNumber && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-4"
        >
          <Button
            data-ocid="whatsapp_device.open.button"
            onClick={() => {
              const digits = linkedNumber.replace(/\D/g, "");
              const formatted = digits.startsWith("92")
                ? digits
                : digits.startsWith("0")
                  ? `92${digits.slice(1)}`
                  : `92${digits}`;
              window.open(`https://wa.me/${formatted}`, "_blank");
            }}
            className="w-full h-12 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-full flex items-center gap-2"
          >
            <svg
              viewBox="0 0 24 24"
              fill="white"
              className="w-5 h-5"
              aria-hidden="true"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.977-1.418A9.955 9.955 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18a7.946 7.946 0 01-4.054-1.107l-.29-.174-3.003.856.845-3.073-.19-.307A7.944 7.944 0 014 12c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z" />
            </svg>
            Open WhatsApp
          </Button>
        </motion.div>
      )}

      {/* Phone number form modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-end justify-center"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowForm(false);
            }}
          >
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              className="bg-[#111] border border-[#333] rounded-t-3xl p-6 w-full max-w-md"
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold">Link WhatsApp</p>
                  <p className="text-gray-400 text-xs">
                    Enter your WhatsApp number
                  </p>
                </div>
              </div>

              <div className="flex items-center bg-[#1a1a1a] border border-[#333] rounded-xl px-3 mb-4">
                <span className="text-gray-400 text-sm mr-2">+92</span>
                <input
                  type="tel"
                  placeholder="3001234567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="flex-1 bg-transparent text-white py-3 outline-none text-sm"
                  maxLength={11}
                  data-ocid="whatsapp_device.phone_input"
                />
              </div>

              <p className="text-gray-500 text-xs mb-5">
                WhatsApp will open to confirm your device link.
              </p>

              <Button
                data-ocid="whatsapp_device.connect.button"
                onClick={handleConnect}
                disabled={
                  phoneNumber.replace(/\D/g, "").length < 10 || isConnecting
                }
                className="w-full h-11 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-xl"
              >
                {isConnecting ? "Connecting..." : "Connect via WhatsApp"}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state when not linked */}
      {!linkedNumber && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          data-ocid="whatsapp_device.empty_state"
          className="flex flex-col items-center justify-center mt-16 px-8"
        >
          <svg
            width="72"
            height="72"
            viewBox="0 0 24 24"
            fill="none"
            className="opacity-20 mb-4"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" fill="#25D366" />
            <path
              d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"
              fill="white"
            />
          </svg>
          <p className="text-gray-500 text-sm text-center">
            WhatsApp has not been added yet
          </p>
        </motion.div>
      )}
    </div>
  );
}
