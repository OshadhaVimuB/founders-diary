// Shared shape for docs and long-form marketing pages
export type Block =
  | { t: "p"; text: string }
  | { t: "h3"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "table"; head: string[]; rows: string[][] }
  | { t: "note"; title?: string; text: string };

export type Section = { id: string; heading: string; blocks: Block[] };

export type Doc = {
  slug: string;
  title: string;
  group: string;
  summary: string;
  // ISO date of the last real edit, for the sitemap
  updated?: string;
  sections: Section[];
};
