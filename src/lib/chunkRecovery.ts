const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false;
  const err = error as { name?: string; message?: string };
  const name = String(err.name || "");
  const message = String(err.message || "");
  return (
    name === "ChunkLoadError" ||
    /ChunkLoadError|Loading (?:CSS )?chunk .* failed|Failed to fetch dynamically imported module|Importing a module script failed|MIME type \('text\/html'\)/i.test(
      message
    )
  );
}

export function attemptChunkReloadOnce(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const key = `partsly_chunk_reload:${window.location.pathname}`;
    const lastAttempt = Number(window.sessionStorage.getItem(key) || "0");
    if (!Number.isFinite(lastAttempt) || Date.now() - lastAttempt > CHUNK_RELOAD_COOLDOWN_MS) {
      window.sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
      return true;
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
  return false;
}
