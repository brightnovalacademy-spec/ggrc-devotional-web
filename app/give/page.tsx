"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Building2, Check, Copy, Heart, Star, User } from "lucide-react";

const DEFAULT_TITHE = {
  label: "Tithe Account",
  subtitle: "For tithes only",
  accountName: "The Grace Generation Revival Center",
  bankName: "Moniepoint MFB",
  accountNumber: "5324718094",
  notice:
    "This account is exclusively for tithes. Please use the 'Offerings & Seeds' account for other giving.",
};

const DEFAULT_OFFERING = {
  label: "Offerings & Seeds Account",
  subtitle: "For offerings, seeds & thanksgiving",
  accountName:
    process.env.NEXT_PUBLIC_OFFERING_ACCOUNT_NAME || "The Grace Generation Revival Center",
  bankName: process.env.NEXT_PUBLIC_OFFERING_BANK_NAME || "Moniepoint MFB",
  accountNumber: process.env.NEXT_PUBLIC_OFFERING_ACCOUNT_NUMBER || "Contact Church Office",
  notice:
    "Use this account for Sunday offerings, seeds, thanksgiving, and special project support.",
};

export default function GivePage() {
  const [tab, setTab] = useState<"offering" | "tithe">("tithe");
  const [copied, setCopied] = useState(false);
  const [titheAcc, setTitheAcc] = useState(DEFAULT_TITHE);
  const [offeringAcc, setOfferingAcc] = useState(DEFAULT_OFFERING);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings?.titheAccount) {
          setTitheAcc((prev) => ({ ...prev, ...d.settings.titheAccount }));
        }
        if (d?.settings?.offeringAccount) {
          setOfferingAcc((prev) => ({ ...prev, ...d.settings.offeringAccount }));
        }
      })
      .catch(() => {});
  }, []);

  const active = tab === "tithe" ? titheAcc : offeringAcc;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(active.accountNumber).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-lg space-y-6 py-2">
      {/* Gold Gradient Header Card matching GGRC Give design */}
      <div className="gold-gradient rounded-3xl p-7 text-center text-white shadow-xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
          <Heart className="h-6 w-6 fill-white text-white" />
        </div>
        <h1 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
          Support God&apos;s Work
        </h1>
        <p className="mt-1.5 text-sm text-white/95">
          Your giving helps us spread the Gospel and bless our community
        </p>
      </div>

      {/* Tab Toggle */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-ink-900 p-1.5">
        <button
          type="button"
          onClick={() => {
            setTab("offering");
            setCopied(false);
          }}
          className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
            tab === "offering"
              ? "bg-gold-500 text-ink-950 shadow-sm"
              : "text-ink-200 hover:text-white"
          }`}
        >
          <Heart className="h-4 w-4" />
          Offerings &amp; Seeds
        </button>

        <button
          type="button"
          onClick={() => {
            setTab("tithe");
            setCopied(false);
          }}
          className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition sm:text-sm ${
            tab === "tithe"
              ? "bg-gold-500 text-ink-950 shadow-sm"
              : "text-ink-200 hover:text-white"
          }`}
        >
          <Star className="h-4 w-4 fill-current" />
          Tithe
        </button>
      </div>

      {/* Account Details Card */}
      <div className="space-y-4 rounded-3xl border border-gold-500/35 bg-ink-950 p-6 text-white shadow-xl">
        <div className="flex items-start gap-3">
          {tab === "tithe" ? (
            <Star className="mt-1 h-5 w-5 shrink-0 fill-gold-400 text-gold-400" />
          ) : (
            <Heart className="mt-1 h-5 w-5 shrink-0 fill-gold-400 text-gold-400" />
          )}
          <div>
            <h2 className="font-serif text-xl font-bold text-white">{active.label}</h2>
            <p className="text-xs text-ink-300">{active.subtitle}</p>
          </div>
        </div>

        {/* Account Name */}
        <div className="flex items-center gap-3.5 rounded-2xl bg-ink-900 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-700">
            <User className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-[11px] text-ink-300">Account Name</span>
            <span className="text-sm font-bold text-white sm:text-base">
              {active.accountName}
            </span>
          </div>
        </div>

        {/* Bank Name */}
        <div className="flex items-center gap-3.5 rounded-2xl bg-ink-900 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-700">
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-[11px] text-ink-300">Bank Name</span>
            <span className="text-sm font-bold text-white sm:text-base">{active.bankName}</span>
          </div>
        </div>

        {/* Account Number + Copy */}
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-gold-50 p-4 text-ink-950">
          <div>
            <span className="block text-[11px] font-semibold text-ink-600">Account Number</span>
            <span className="font-mono text-2xl font-extrabold tracking-wide text-gold-700">
              {active.accountNumber}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-gold-600"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        {/* Notice */}
        <div className="flex items-start gap-3 rounded-2xl bg-gold-50 p-4 text-xs leading-relaxed text-amber-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p className="font-semibold">{active.notice}</p>
        </div>
      </div>
    </div>
  );
}
