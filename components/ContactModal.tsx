"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, CheckCircle2, Mail, Copy, Check } from "lucide-react";
import { BriefPreset } from "@/types/portfolio";

interface ContactModalProps {
  isOpen: boolean;
  email: string;
  initialPreset: BriefPreset | null;
  onClose: () => void;
}

export default function ContactModal({
  isOpen,
  email,
  initialPreset,
  onClose,
}: ContactModalProps) {
  const [name, setName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [channelOrBrand, setChannelOrBrand] = useState("");
  const [service, setService] = useState(
    initialPreset?.format || "Short-Form Retention Reel"
  );
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "fallback">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    if (initialPreset) {
      setService(initialPreset.format);
      const addonsText =
        initialPreset.addons.length > 0
          ? `Add-ons: ${initialPreset.addons.join(", ")}`
          : "Standard delivery";
      setMessage(
        `Format: ${initialPreset.format}\nVolume: ${initialPreset.volume}\n${addonsText}\n\nFootage links / timeline notes:`
      );
    }
  }, [initialPreset]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `Video Editing Brief: ${channelOrBrand || name || "New Project"} (${service})`
    );
    const body = encodeURIComponent(
      `Name: ${name}\nChannel / Brand: ${channelOrBrand || "N/A"}\nReply Email: ${clientEmail}\nScope: ${service}\n\n${message}`
    );
    return `mailto:${email}?subject=${subject}&body=${body}`;
  };

  const handleCopyBrief = () => {
    const text = `To: ${email}\nName: ${name}\nChannel / Brand: ${channelOrBrand || "N/A"}\nScope: ${service}\n\n${message}`;
    navigator.clipboard.writeText(text);
    setCopiedBrief(true);
    setTimeout(() => setCopiedBrief(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: clientEmail,
          brand: channelOrBrand,
          service,
          message,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setStatus("sent");
        return;
      }

      if (data.code === "NO_API_KEY") {
        setStatus("fallback");
        return;
      }

      setErrorMsg(data.error || "Could not send directly. You can send via email app below.");
      setStatus("fallback");
    } catch {
      setStatus("fallback");
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-[#141110]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xl rounded-3xl bg-[#FBF8F2] border border-[#DDD3C3] shadow-2xl p-6 sm:p-8 text-[#1B1716]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#EFE7DA] hover:bg-[#8C1D35] text-[#1B1716] hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="mb-6 pr-8">
            <span className="tape-strip bg-[#F8DCE6] text-[#8C1D35] px-3 py-0.5 text-xs font-mono font-semibold uppercase tracking-wider mb-2">
              Project Brief
            </span>
            <h3 className="font-serif text-3xl font-medium">
              Book an <span className="italic text-[#8C1D35]">Edit</span>
            </h3>
            <p className="mt-1.5 text-sm text-[#5E554F]">
              Share your footage link, reel style, or monthly volume. Direct replies go to{" "}
              <span className="font-mono text-[#1B1716]">{email}</span>.
            </p>
          </div>

          {status === "sent" ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto mb-3" />
              <h4 className="font-serif text-2xl font-medium text-emerald-950">
                Brief Sent to Ansh
              </h4>
              <p className="mt-2 text-sm text-emerald-800">
                Thanks, {name || "there"}. Expect a reply within 24 hours with timeline & availability.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-full bg-[#1B1716] text-white px-6 py-2 text-sm font-semibold"
              >
                Back to Portfolio
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#5E554F] mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Lee"
                    className="w-full rounded-xl bg-white border border-[#D7CEC0] focus:border-[#8C1D35] focus:outline-none px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#5E554F] mb-1">
                    Your Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="jordan@channel.com"
                    className="w-full rounded-xl bg-white border border-[#D7CEC0] focus:border-[#8C1D35] focus:outline-none px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#5E554F] mb-1">
                    Channel / Brand
                  </label>
                  <input
                    type="text"
                    value={channelOrBrand}
                    onChange={(e) => setChannelOrBrand(e.target.value)}
                    placeholder="@handle or company"
                    className="w-full rounded-xl bg-white border border-[#D7CEC0] focus:border-[#8C1D35] focus:outline-none px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-[#5E554F] mb-1">
                    Editing Format
                  </label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full rounded-xl bg-white border border-[#D7CEC0] focus:border-[#8C1D35] focus:outline-none px-3.5 py-2.5 text-sm"
                  >
                    <option value="Short-Form Retention Reel">Short-Form Retention Reel</option>
                    <option value="Podcast & Creator Cut">Podcast & Creator Cut</option>
                    <option value="Property & Brand Showcase">Property & Brand Showcase</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-[#5E554F] mb-1">
                  Brief & Footage Link *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share raw clip length, style references, or desired turnaround..."
                  className="w-full rounded-xl bg-white border border-[#D7CEC0] focus:border-[#8C1D35] focus:outline-none px-3.5 py-2.5 text-sm"
                />
              </div>

              {status === "fallback" && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950 space-y-2.5">
                  <p className="font-medium">
                    {errorMsg ||
                      "Direct web mail isn't configured in .env yet. Send your filled brief in one click via email or copy it below:"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildMailtoHref()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#8C1D35] text-white px-4 py-1.5 font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Open Email App</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white border border-amber-300 px-4 py-1.5 font-semibold text-amber-950"
                    >
                      {copiedBrief ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Copied Brief</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Brief</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <a
                  href={buildMailtoHref()}
                  className="text-xs font-mono text-[#5E554F] hover:text-[#8C1D35] underline underline-offset-4"
                >
                  Or email directly →
                </a>

                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex items-center gap-2 rounded-full bg-[#8C1D35] hover:bg-[#651225] disabled:opacity-60 text-white px-6 py-2.5 text-sm font-semibold shadow-sm transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{status === "sending" ? "Sending..." : "Send Brief"}</span>
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
