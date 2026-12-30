export interface MixlrRecording {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  durationSeconds: number;
  audioUrl: string;
}

export function getMixlrSlug(): string {
  return (process.env.NEXT_PUBLIC_MIXLR_SLUG || "ggrcglobal").trim();
}

export async function fetchMixlrRecordings(
  slug?: string
): Promise<{ recordings: MixlrRecording[]; error?: string }> {
  const channel = slug || getMixlrSlug();
  const url = `https://apicdn.mixlr.com/v3/channels/${encodeURIComponent(channel)}/recordings`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 300 }, // Refresh every 5 minutes so audio URLs stay fresh
    });

    if (!res.ok) {
      return {
        recordings: [],
        error: `Could not load Mixlr recordings (HTTP ${res.status}).`,
      };
    }

    const json = (await res.json()) as {
      data?: Array<{
        id: string;
        attributes?: {
          access_level?: string;
          created_at?: string;
          description?: string;
          duration?: number;
          title?: string;
          url?: string;
        };
      }>;
    };

    const recordings: MixlrRecording[] = (json.data ?? [])
      .filter((item) => item.attributes?.access_level === "public" && item.attributes?.url)
      .map((item) => ({
        id: item.id,
        title: item.attributes?.title || "GGRC Audio Recording",
        description: item.attributes?.description || "",
        createdAt: item.attributes?.created_at || "",
        durationSeconds: Number(item.attributes?.duration || 0),
        audioUrl: item.attributes?.url || "",
      }));

    return { recordings };
  } catch {
    return {
      recordings: [],
      error: "Unable to reach Mixlr recordings right now.",
    };
  }
}
