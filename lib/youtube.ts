export interface YouTubeVideo {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  publishedAt: string;
  description: string;
}

export interface YouTubeLiveStatus {
  isLive: boolean;
  videoId: string | null;
  title: string | null;
  watchUrl: string | null;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? decodeXmlEntities(match[1].trim()) : "";
}

export function getConfiguredYouTubeChannelId(): string | null {
  const id =
    process.env.YOUTUBE_CHANNEL_ID ||
    process.env.NEXT_PUBLIC_YOUTUBE_CHANNEL_ID ||
    "UCYqBFXfWfGsw-AcVAGtyg-Q";
  const cleaned = id.trim();
  return cleaned || null;
}

/**
 * Checks whether the YouTube channel currently has an active livestream (zero API key needed).
 */
export async function fetchYouTubeLiveStatus(
  channelId?: string | null
): Promise<YouTubeLiveStatus> {
  const targetId = channelId || getConfiguredYouTubeChannelId();
  if (!targetId) {
    return { isLive: false, videoId: null, title: null, watchUrl: null };
  }

  try {
    const res = await fetch(
      `https://www.youtube.com/channel/${encodeURIComponent(targetId)}/live`,
      {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(1800),
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; GGRC-Bot/1.0)",
        },
      }
    );

    if (!res.ok) {
      return { isLive: false, videoId: null, title: null, watchUrl: null };
    }

    const html = await res.text();
    const isLive =
      html.includes('"isLive":true') || html.includes('"isLiveNow":true');

    if (!isLive) {
      return { isLive: false, videoId: null, title: null, watchUrl: null };
    }

    const canonicalMatch = html.match(
      /<link\s+rel="canonical"\s+href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/i
    );
    const videoIdMatch =
      canonicalMatch || html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
    const videoId = videoIdMatch?.[1] ?? null;

    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    const rawTitle = titleMatch?.[1]?.replace(/\s*-\s*YouTube$/i, "").trim() ?? null;
    const title = rawTitle ? decodeXmlEntities(rawTitle) : "Live Broadcast";

    return {
      isLive: Boolean(videoId),
      videoId,
      title,
      watchUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : null,
    };
  } catch {
    return { isLive: false, videoId: null, title: null, watchUrl: null };
  }
}

/**
 * Fetches the latest uploads from YouTube's free public RSS feed (no API key required).
 */
export async function fetchYouTubeChannelFeed(
  channelId?: string | null
): Promise<{ channelTitle: string; videos: YouTubeVideo[]; error?: string }> {
  const targetId = channelId || getConfiguredYouTubeChannelId();
  if (!targetId) {
    return { channelTitle: "Grace Generation Revival Centre", videos: [] };
  }

  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(
    targetId
  )}`;

  try {
    const res = await fetch(feedUrl, {
      next: { revalidate: 300 },
    });

    if (!res.ok) {
      return {
        channelTitle: "Grace Generation Revival Centre",
        videos: [],
        error: `Could not load YouTube feed (HTTP ${res.status}). Check your Channel ID.`,
      };
    }

    const xml = await res.text();
    const channelTitle = extractTag(xml, "title") || "Grace Generation Revival Centre";

    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];
    const videos: YouTubeVideo[] = entries
      .map((entry) => {
        const id = extractTag(entry, "yt:videoId");
        const title = extractTag(entry, "title");
        const publishedAt = extractTag(entry, "published");
        const description = extractTag(entry, "media:description");
        const thumbMatch = entry.match(/<media:thumbnail[^>]*url="([^"]+)"/i);
        const thumbnail =
          thumbMatch?.[1] || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "");

        return {
          id,
          title,
          url: `https://www.youtube.com/watch?v=${id}`,
          thumbnail,
          publishedAt,
          description,
        };
      })
      .filter((v) => Boolean(v.id && v.title));

    return { channelTitle, videos };
  } catch {
    return {
      channelTitle: "Grace Generation Revival Centre",
      videos: [],
      error: "Unable to reach YouTube feed right now.",
    };
  }
}
