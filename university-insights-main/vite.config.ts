// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const EXPLICIT_BACKEND_PREFIXES = [
  "/api",
  "/health",
  "/uploads",
  "/auth",
  "/assessments",
  "/methodology",
  "/reports",
  "/institutional-data",
  "/enquiries",
  "/admin/login",
  "/admin/api",
  "/benchmarking",
  "/entitlements",
];

function isExplicitBackendPath(url?: string): boolean {
  if (!url) return false;
  const pathname = url.split("?")[0] || "";
  if (pathname.startsWith("/samples/")) {
    return false;
  }
  return EXPLICIT_BACKEND_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

const apiProxy = {
  target: process.env["VITE_API_PROXY_TARGET"] || "http://localhost:4000",
  changeOrigin: true,
  bypass: (req: any) => {
    if (!isExplicitBackendPath(req.url)) {
      return req.url;
    }
    return undefined;
  },
};

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    server: {
      allowedHosts: true,
      proxy: {
        "/api": apiProxy,
        "/health": apiProxy,
        "/uploads": apiProxy,
        "/auth": apiProxy,
        "/assessments": apiProxy,
        "/methodology": apiProxy,
        "/reports": apiProxy,
        "/institutional-data": apiProxy,
        "/enquiries": apiProxy,
        "/admin/login": apiProxy,
        "/admin/api": apiProxy,
        "/benchmarking": apiProxy,
        "/entitlements": apiProxy,
      },
    },
  },
});
