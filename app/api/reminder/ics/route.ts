import { NextResponse } from "next/server";

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ggrcglobal.org";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Grace Generation Revival Centre//GGRC Daily Devotional//EN",
    "BEGIN:VEVENT",
    "UID:ggrc-daily-devotional-reminder@ggrcglobal.org",
    "DTSTAMP:20261215T050000Z",
    "DTSTART;TZID=Africa/Lagos:20270101T060000",
    "RRULE:FREQ=DAILY",
    "SUMMARY:Read GGRC Daily Devotional",
    `DESCRIPTION:Take 5 minutes for today's Grace Generation Revival Centre devotional, KJV scripture, and prayer: ${siteUrl}`,
    `URL:${siteUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Time for your GGRC Daily Devotional",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ggrc-daily-reminder.ics"',
    },
  });
}
