import fs from "fs";
import path from "path";
import publicAssetManifest from "@/lib/public-asset-manifest.json";

const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;
const MANIFEST_FILES: readonly string[] = publicAssetManifest.files;
const MANIFEST_SET = new Set(MANIFEST_FILES);

function readDirSafe(dir: string): string[] {
  try {
    if (!fs.existsSync(dir)) {
      return [];
    }
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
}

function isDirectory(absPath: string): boolean {
  try {
    return fs.statSync(absPath).isDirectory();
  } catch {
    return false;
  }
}

function normalizeRelative(relativeDir: string): string {
  return relativeDir.split(/[/\\]/).filter((segment) => segment.length > 0).join("/");
}

function manifestNamesInDir(relativeDir: string): string[] {
  const prefix = relativeDir.length > 0 ? `${relativeDir}/` : "";
  return MANIFEST_FILES.filter((file) => {
    if (!file.startsWith(prefix)) {
      return false;
    }
    const rest = file.slice(prefix.length);
    return rest.length > 0 && !rest.includes("/") && IMAGE_EXT.test(rest);
  })
    .map((file) => file.slice(prefix.length))
    .sort();
}

function manifestChildDirs(relativeDir: string): string[] {
  const prefix = relativeDir.length > 0 ? `${relativeDir}/` : "";
  const names = new Set<string>();
  for (const file of MANIFEST_FILES) {
    if (!file.startsWith(prefix)) {
      continue;
    }
    const rest = file.slice(prefix.length);
    const slash = rest.indexOf("/");
    if (slash > 0) {
      names.add(rest.slice(0, slash));
    }
  }
  return [...names].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

function hasPublicFile(relativeFile: string): boolean {
  const normalized = normalizeRelative(relativeFile);
  const abs = path.join(process.cwd(), "public", ...normalized.split("/"));
  if (fs.existsSync(abs)) {
    return true;
  }
  return MANIFEST_SET.has(normalized);
}

function publicSrc(relativeDir: string, filename: string): string {
  const segments = relativeDir.split(/[/\\]/).filter((segment) => segment.length > 0);
  return `/${[...segments, filename].map((segment) => encodeURIComponent(segment)).join("/")}`;
}

function categorySlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Raster files under a folder inside /public, e.g. "Images" or "baked-bites/gallery".
 */
function listRasterInPublicRelative(relativeDir: string): GalleryFileEntry[] {
  const normalized = normalizeRelative(relativeDir);
  const absDir = path.join(process.cwd(), "public", ...normalized.split("/"));
  const diskNames = readDirSafe(absDir)
    .filter((filename) => IMAGE_EXT.test(filename) && !isDirectory(path.join(absDir, filename)))
    .sort();
  const filenames = diskNames.length > 0 ? diskNames : manifestNamesInDir(normalized);
  return filenames.map((filename) => {
    const id = [...normalized.split("/"), filename].join("/");
    return {
      id,
      src: publicSrc(normalized, filename),
      filename,
    };
  });
}

export interface GalleryFileEntry {
  readonly id: string;
  readonly src: string;
  readonly filename: string;
}

export interface GalleryCategory {
  readonly id: string;
  readonly title: string;
  readonly images: readonly GalleryFileEntry[];
}

const PICTURES_RELATIVE = path.join("baked-bites", "BakedBites pictures");
const FOLLOW_ON_NAME = /^(cakes\d*|client\d+)\.(jpe?g|png|webp|gif)$/i;

/** One section per folder inside `public/baked-bites/BakedBites pictures`. */
export function getGalleryCategories(): GalleryCategory[] {
  const normalizedRoot = normalizeRelative(PICTURES_RELATIVE);
  const absRoot = path.join(process.cwd(), "public", ...normalizedRoot.split("/"));
  const diskFolders = readDirSafe(absRoot)
    .filter((name) => isDirectory(path.join(absRoot, name)))
    .sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
  const folders = diskFolders.length > 0 ? diskFolders : manifestChildDirs(normalizedRoot);

  const categories: GalleryCategory[] = [];
  for (const folder of folders) {
    const images = listRasterInPublicRelative(path.join(PICTURES_RELATIVE, folder));
    if (images.length === 0) {
      continue;
    }
    categories.push({
      id: categorySlug(folder),
      title: folder,
      images,
    });
  }
  return categories;
}

/** Older kitchen photos that sit after the folder categories. */
export function getGalleryFollowOnImages(): GalleryFileEntry[] {
  return listRasterInPublicRelative("baked-bites").filter((entry) =>
    FOLLOW_ON_NAME.test(entry.filename)
  );
}

/**
 * Merge `public/baked-bites/` (root), `public/baked-bites/gallery/`, and `public/Images/`.
 * Same filename in two folders → one entry (first wins: baked-bites root, then gallery, then Images).
 */
function mergeGalleryEntries(): GalleryFileEntry[] {
  const sources = [
    listRasterInPublicRelative("baked-bites"),
    listRasterInPublicRelative(path.join("baked-bites", "gallery")),
    listRasterInPublicRelative("Images"),
  ];
  const seen = new Set<string>();
  const out: GalleryFileEntry[] = [];
  for (const group of sources) {
    for (const entry of group) {
      const key = entry.filename.toLowerCase();
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      out.push(entry);
    }
  }
  return out.sort((a, b) => a.src.localeCompare(b.src));
}

/** Mulberry32 PRNG — deterministic from numeric seed. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function stringToSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Fisher–Yates shuffle so client / cake photos are interleaved (not clustered by filename). */
function shuffleGalleryEntries(entries: GalleryFileEntry[]): GalleryFileEntry[] {
  if (entries.length <= 1) {
    return [...entries];
  }
  const idsFingerprint = entries
    .map((e) => e.id)
    .sort()
    .join("\0");
  const seed =
    stringToSeed(`baked-bites-gallery|${entries.length}|${idsFingerprint}`) ^
    entries.length;
  const rng = mulberry32(seed);
  const arr = [...entries];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j]!;
    arr[j] = tmp!;
  }
  return arr;
}

/** Shop / hero internals — stable alphabetical list by URL. */
export function getBakedBitesGalleryImages(): GalleryFileEntry[] {
  return mergeGalleryEntries();
}

/** Gallery page only — full shuffle so similar filenames are not grouped. */
export function getGalleryPageImages(): GalleryFileEntry[] {
  return shuffleGalleryEntries(mergeGalleryEntries());
}

function isYolandaPortraitFilename(filename: string): boolean {
  const base = path.basename(filename).replace(/\.[^.]+$/, "");
  return /^yolanda$/i.test(base);
}

function isExcludedFromHeroBackground(filename: string): boolean {
  return /^bg\.(jpe?g|png|webp)$/i.test(filename);
}

/**
 * Full-bleed hero background: explicit `hero.*` files, then first suitable image
 * (not Yolanda portrait, not about `bg.*`).
 */
export function getHeroBackgroundSrc(): string {
  const heroNames = ["hero.jpg", "hero.jpeg", "hero.png", "hero.webp"];
  for (const name of heroNames) {
    if (hasPublicFile(`baked-bites/${name}`)) {
      return `/baked-bites/${name}`;
    }
  }
  for (const name of heroNames) {
    if (hasPublicFile(`Images/${name}`)) {
      return `/Images/${name}`;
    }
  }
  const candidates = mergeGalleryEntries().filter(
    (e) =>
      !isYolandaPortraitFilename(e.filename) &&
      !isExcludedFromHeroBackground(e.filename)
  );
  if (candidates.length > 0) {
    return candidates.sort((a, b) =>
      a.filename.localeCompare(b.filename)
    )[0].src;
  }
  return "/baked-bites/hero.svg";
}

/**
 * Portrait beside hero copy — `public/Images/yolanda.jpg` or `public/baked-bites/yolanda-hero.png`.
 */
export function getYolandaPortraitSrc(): string | null {
  if (hasPublicFile("Images/yolanda.jpg")) {
    return "/Images/yolanda.jpg";
  }
  if (hasPublicFile("baked-bites/yolanda-hero.png")) {
    return "/baked-bites/yolanda-hero.png";
  }
  if (hasPublicFile("baked-bites/yolanda.jpg")) {
    return "/baked-bites/yolanda.jpg";
  }
  return null;
}

export function galleryTitleFromFilename(filename: string): string {
  const base = path.basename(filename).replace(/\.[^.]+$/, "");
  const words = base.replace(/[-_]+/g, " ").trim();
  if (words.length === 0) {
    return "Baked Bites";
  }
  return words.replace(/\b\w/g, (c) => c.toUpperCase());
}
