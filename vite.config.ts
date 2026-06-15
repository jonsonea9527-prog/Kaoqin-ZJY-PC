import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function figmaAssetPlugin(): Plugin {
  const prefix = "\0figma-asset:";

  return {
    name: "figma-asset",
    resolveId(id) {
      if (id.startsWith("figma:asset/")) return prefix + id;
      return null;
    },
    load(id) {
      if (id.startsWith(prefix)) {
        const raw = id.slice(prefix.length);
        const assetId = raw.replace("figma:asset/", "").replace(/\.[^.]+$/, "");
        const shortId = assetId.slice(0, 10);
        const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffe4e6"/>
      <stop offset="100%" stop-color="#fecdd3"/>
    </linearGradient>
  </defs>
  <rect width="960" height="540" fill="url(#bg)"/>
  <rect x="40" y="40" width="880" height="460" rx="16" fill="none" stroke="#fb7185" stroke-width="3" stroke-dasharray="10 8"/>
  <text x="480" y="250" text-anchor="middle" font-size="32" fill="#be123c" font-family="Arial, sans-serif">Missing Figma Asset</text>
  <text x="480" y="292" text-anchor="middle" font-size="24" fill="#9f1239" font-family="Arial, sans-serif">${shortId}</text>
</svg>`.trim();
        const svgDataUrl = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
        return `export default ${JSON.stringify(svgDataUrl)};`;
      }
      return null;
    },
  };
}

function stripVersionInImportPlugin(): Plugin {
  // Example: "lucide-react@0.487.0" -> "lucide-react"
  // Example: "@radix-ui/react-slot@1.1.2" -> "@radix-ui/react-slot"
  const versionSuffix = /^(?<base>(?:@[^/]+\/[^@]+|[^@/][^@]*))@\d[\w.\-]*$/;
  return {
    name: "strip-version-in-import-id",
    enforce: "pre",
    resolveId(id, importer, options) {
      const match = id.match(versionSuffix);
      if (!match?.groups?.base) return null;
      return this.resolve(match.groups.base, importer, {
        ...options,
        skipSelf: true,
      });
    },
  };
}

export default defineConfig({
  plugins: [stripVersionInImportPlugin(), react(), tailwindcss(), figmaAssetPlugin()],
  server: {
    port: 5174,
    strictPort: true,
    host: true,
    // 公网隧道（localtunnel / cloudflare 等）每次子域名不同，开发预览时允许所有 Host
    allowedHosts: true,
    // 经隧道访问时，HMR 会误连访问者本机 localhost，导致白屏；分享预览请关闭
    hmr: false,
  },
  preview: {
    port: 5174,
    strictPort: true,
    host: true,
    allowedHosts: true,
  },
});
