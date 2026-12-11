export default function cloudflareImageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (!src) return src;
  // Local/data/blob URLs or already-proxied URLs pass through unchanged
  if (src.startsWith("/") || src.startsWith("data:") || src.startsWith("blob:") || src.includes("/cdn-cgi/image")) {
    return src;
  }
  const params = [`width=${width}`, `quality=${quality || 75}`, "format=auto"];
  return `/cdn-cgi/image/${params.join(",")}/${src}`;
}
