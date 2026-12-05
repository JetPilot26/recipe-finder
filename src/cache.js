import fs from "fs";
import path from "path";

const CACHE_DIR = path.join(process.cwd(), ".cache");
const CACHE_FILE = path.join(CACHE_DIR, "recipe-finder-cache.json");
const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function loadCache() {
  ensureCacheDir();
  if (!fs.existsSync(CACHE_FILE)) return {};
  try {
    const data = fs.readFileSync(CACHE_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return {};
  }
}

function saveCache(cache) {
  ensureCacheDir();
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
}

function isExpired(entry, ttlMs = DEFAULT_TTL_MS) {
  if (!entry.timestamp) return true;
  return Date.now() - entry.timestamp > ttlMs;
}

export function getCached(key, ttlMs = DEFAULT_TTL_MS) {
  const cache = loadCache();
  const entry = cache[key];
  if (entry && !isExpired(entry, ttlMs)) {
    return entry.data;
  }
  return null;
}

export function setCache(key, data) {
  const cache = loadCache();
  cache[key] = { data, timestamp: Date.now() };
  saveCache(cache);
}

export function clearCache() {
  if (fs.existsSync(CACHE_FILE)) {
    fs.unlinkSync(CACHE_FILE);
  }
}

export function getCacheStats() {
  const cache = loadCache();
  const now = Date.now();
  let valid = 0, expired = 0;
  for (const entry of Object.values(cache)) {
    if (isExpired(entry)) expired++;
    else valid++;
  }
  return { total: Object.keys(cache).length, valid, expired };
}