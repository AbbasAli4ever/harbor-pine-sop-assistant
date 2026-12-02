import "server-only";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

/**
 * SOP loader.
 *
 * Every `.md` file in the `sops/` folder is an SOP. Nothing about the SOPs is hard-coded:
 * drop in a new file, or edit one, and it is picked up on the next request.
 *
 * Each SOP is split into sections at its `##` and `###` headings, so an answer can cite
 * "SOP 03: Parking at Each Property, 3.2 Oak Street Cottage" instead of a whole file.
 */

export type SopSection = {
  /** Stable id used in prompts and citations, e.g. "03-parking#3.2". */
  id: string;
  /** File name without extension, e.g. "03-parking". */
  sopSlug: string;
  /** The SOP's title from its `#` heading, e.g. "SOP 03: Parking at Each Property". */
  sopTitle: string;
  /** Section heading, e.g. "3.2 Oak Street Cottage (58 Oak Street)". */
  section: string;
  /** Parent `##` heading when the section is a `###` subsection. */
  parent?: string;
  /** The section's markdown text, without its heading line. */
  text: string;
};

export type Sop = {
  slug: string;
  title: string;
  meta: string;
  sections: SopSection[];
};

const SOP_DIR = process.env.SOP_DIR
  ? path.resolve(process.env.SOP_DIR)
  : path.join(process.cwd(), "sops");

let cache: { key: string; sops: Sop[] } | null = null;

/** Loads all SOPs. Re-reads from disk whenever a file is added, removed or edited. */
export async function loadSops(): Promise<Sop[]> {
  const files = (await readdir(SOP_DIR)).filter((f) => f.toLowerCase().endsWith(".md")).sort();
  const stamps = await Promise.all(files.map((f) => stat(path.join(SOP_DIR, f))));
  const key = files.map((f, i) => `${f}:${stamps[i].mtimeMs}:${stamps[i].size}`).join("|");
  if (cache?.key === key) return cache.sops;

  const sops = await Promise.all(
    files.map(async (file) => parseSop(file.replace(/\.md$/i, ""), await readFile(path.join(SOP_DIR, file), "utf8"))),
  );
  cache = { key, sops };
  return sops;
}

export async function loadSections(): Promise<SopSection[]> {
  return (await loadSops()).flatMap((s) => s.sections);
}

export function parseSop(slug: string, markdown: string): Sop {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const titleLine = lines.find((l) => /^#\s+/.test(l));
  const title = titleLine ? clean(titleLine.replace(/^#\s+/, "")) : slug;

  const sections: SopSection[] = [];
  const metaLines: string[] = [];
  let current: { heading: string; parent?: string; body: string[] } | null = null;
  let parent: string | undefined;

  const flush = () => {
    if (!current) return;
    const text = current.body.join("\n").replace(/^\s*---\s*$/gm, "").trim();
    if (text) {
      sections.push({
        id: `${slug}#${sectionKey(current.heading)}`,
        sopSlug: slug,
        sopTitle: title,
        section: current.heading,
        parent: current.parent,
        text,
      });
    }
  };

  for (const line of lines) {
    const h2 = line.match(/^##\s+(.*)$/);
    const h3 = line.match(/^###\s+(.*)$/);
    if (h2) {
      flush();
      parent = clean(h2[1]);
      current = { heading: parent, body: [] };
    } else if (h3) {
      flush();
      current = { heading: clean(h3[1]), parent, body: [] };
    } else if (current) {
      current.body.push(line);
    } else if (line !== titleLine) {
      metaLines.push(line);
    }
  }
  flush();

  // Make ids unique even if two headings share a number or name.
  const seen = new Map<string, number>();
  for (const s of sections) {
    const n = seen.get(s.id) ?? 0;
    seen.set(s.id, n + 1);
    if (n > 0) s.id = `${s.id}-${n + 1}`;
  }

  return { slug, title, meta: metaLines.join("\n").trim(), sections };
}

/** "3.2 Oak Street Cottage (58 Oak Street)" -> "3.2", "Bellview Tower 1207 extra step" -> "bellview-tower-1207-extra-step" */
function sectionKey(heading: string) {
  const num = heading.match(/^(\d+(?:\.\d+)*)\.?\s/);
  if (num) return num[1];
  return heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function clean(s: string) {
  return s.replace(/\*\*/g, "").trim();
}

/** Human label for a section, e.g. "4. Creating door codes › Bellview Tower 1207 extra step". */
export function sectionLabel(s: Pick<SopSection, "section" | "parent">) {
  if (s.parent && !/^\d/.test(s.section)) return `${s.parent} › ${s.section}`;
  return s.section;
}
