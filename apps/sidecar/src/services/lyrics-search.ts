// Online lyrics search via lyrics.ovh (Deezer search + multi-source lyrics)

export interface OnlineSearchResult {
  title: string;
  artist: string;
  thumbnail: string;
  source: string;
}

export class LyricsSearchService {
  async search(query: string): Promise<OnlineSearchResult[]> {
    try {
      const url = `https://api.lyrics.ovh/suggest/${encodeURIComponent(query)}`;
      const response = await fetch(url);
      if (!response.ok) return [];

      const data = await response.json();
      const results: OnlineSearchResult[] = [];
      const seen = new Set<string>();

      for (const track of data.data ?? []) {
        const key = `${track.title?.toLowerCase()}|${track.artist?.name?.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);

        results.push({
          title: track.title ?? "",
          artist: track.artist?.name ?? "",
          thumbnail: track.album?.cover_medium ?? track.album?.cover_small ?? "",
          source: "lyrics.ovh",
        });
      }

      return results.slice(0, 15);
    } catch {
      return [];
    }
  }

  async getLyrics(artist: string, title: string): Promise<string | null> {
    try {
      const url = `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`;
      const response = await fetch(url);
      if (!response.ok) return null;

      const data = await response.json();
      if (!data.lyrics) return null;

      let text = data.lyrics as string;
      // Normalize line breaks and trim
      text = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

      return text;
    } catch {
      return null;
    }
  }
}
