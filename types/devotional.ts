export type DevotionalStatus = "draft" | "scheduled" | "published";

export interface DevotionalSection {
  id: string;
  heading: string;
  body: string; // Supports paragraphs separated by blank lines and *italic* emphasis
}

export interface Devotional {
  id: string;
  dayNumber: number; // 1..365
  date: string; // YYYY-MM-DD
  slug: string; // e.g. 2027-01-01-i-am-chosen-by-god
  seriesTitle?: string; // e.g. "THE CHOSEN GENERATION"
  monthlyTheme?: string; // e.g. "UNDERSTANDING THE CHOSEN GENERATION"
  title: string;
  coverImage?: string; // Background image URL for each sermon/devotional
  leadScriptureRef: string; // e.g. "1 Peter 2:9"
  leadScriptureText: string; // KJV text
  additionalRefs?: string[]; // Add Ref list
  keyNote?: string; // KEY NOTE paragraph
  highlights: string[]; // 3 to 5 concise takeaway lines
  sections: DevotionalSection[]; // TEACHING, etc.
  appliedQuestions: string[]; // PRACTICAL APPLICATION items
  reflectionQuestions?: string[]; // REFLECTION / MEDITATION questions
  meditation?: string; // Short Meditation declaration
  prayerFocus: string; // PRAYER
  dailyDeclaration?: string; // DAILY DECLARATION
  topics: string[]; // e.g. ["identity", "grace", "chosen"]
  scriptureTags: string[]; // e.g. ["1 Peter 2:9", "Ephesians 1:4-5"]
  status: DevotionalStatus;
  publishAt: string; // ISO string (06:00 Africa/Lagos)
  slideImages?: string[];
  author?: string;
  updatedAt?: string;
  createdAt?: string;
}

export interface DevotionalInput extends Omit<Devotional, "id" | "createdAt" | "updatedAt"> {
  id?: string;
}
