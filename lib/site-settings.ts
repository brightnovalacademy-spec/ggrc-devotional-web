import fs from "node:fs/promises";
import path from "node:path";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export type ThemeOverride = "auto" | "default" | "christmas" | "new-year" | "thanksgiving";

export interface BankAccountInfo {
  accountName: string;
  bankName: string;
  accountNumber: string;
}

export interface SocialLinksConfig {
  facebook: string;
  youtube: string;
  instagram: string;
  tiktok: string;
  whatsappChannel: string;
}

export interface ServiceTimeItem {
  name: string;
  schedule: string;
  location: string;
}

export interface SiteSettings {
  unlockAllSermons: boolean;
  pinnedTodaySlug: string;
  themeOverride: ThemeOverride;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  enableAudioTts: boolean;
  enableSlideCarousel: boolean;
  pastorEmails: string;
  editorEmails: string;
  titheAccount: BankAccountInfo;
  offeringAccount: BankAccountInfo;
  socialLinks: SocialLinksConfig;
  serviceTimes: ServiceTimeItem[];
  updatedAt: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  unlockAllSermons: false,
  pinnedTodaySlug: "",
  themeOverride: "auto",
  maintenanceMode: false,
  maintenanceMessage:
    "We are preparing today's devotional and sanctuary updates. Please check back shortly.",
  enableAudioTts: true,
  enableSlideCarousel: true,
  pastorEmails: "pastor@ggrcglobal.org",
  editorEmails: "admin@ggrcglobal.org",
  titheAccount: {
    accountName: "The Grace Generation Revival Center",
    bankName: "Moniepoint MFB",
    accountNumber: "5324718094",
  },
  offeringAccount: {
    accountName: "The Grace Generation Revival Center",
    bankName: "Moniepoint MFB",
    accountNumber: "Contact Church Office",
  },
  socialLinks: {
    facebook: "https://web.facebook.com/GGRCGLOBAL",
    youtube: "https://www.youtube.com/@GGRCGLOBAL",
    instagram: "https://www.instagram.com/ggrcglobal/",
    tiktok: "https://www.tiktok.com/@thegracegeneration",
    whatsappChannel: "https://whatsapp.com/channel/your-channel-id",
  },
  serviceTimes: [
    { name: "Early Morning Devotion (ASK)", schedule: "Daily · 6:00 AM", location: "Online on Mixlr" },
    { name: "Bible Study", schedule: "Every Tuesday · 7:30 PM", location: "Online on Mixlr" },
    { name: "Hour of Grace", schedule: "Every Wednesday · 9:00 AM", location: "Church Sanctuary" },
    { name: "Sunday Worship Service", schedule: "Every Sunday · 8:00 AM", location: "Church Sanctuary" },
    { name: "Thanksgiving Service", schedule: "First Sunday · 8:00 AM", location: "Church Sanctuary" },
    { name: "Monthly Vigil", schedule: "Last Friday · 11:00 PM", location: "Church Sanctuary" },
  ],
  updatedAt: "2026-12-16T00:00:00.000Z",
};

const LOCAL_PATH = path.join(process.cwd(), "content", "seed", "site-settings.json");

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = getSupabaseServerClient(false);
  if (supabase) {
    const { data, error } = await supabase
      .from("site_settings")
      .select("data")
      .eq("id", "global")
      .maybeSingle();
    if (!error && data?.data) {
      return { ...DEFAULT_SITE_SETTINGS, ...(data.data as Partial<SiteSettings>) };
    }
  }

  try {
    const raw = await fs.readFile(LOCAL_PATH, "utf-8");
    return { ...DEFAULT_SITE_SETTINGS, ...(JSON.parse(raw) as Partial<SiteSettings>) };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(
  patch: Partial<SiteSettings>
): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next: SiteSettings = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase
      .from("site_settings")
      .upsert({ id: "global", data: next }, { onConflict: "id" });
    if (!error) return next;
  }

  await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  await fs.writeFile(LOCAL_PATH, JSON.stringify(next, null, 2), "utf-8");
  return next;
}
