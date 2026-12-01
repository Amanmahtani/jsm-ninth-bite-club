import type { CapacitorConfig } from "@capacitor/cli";

// This app is server-rendered (TanStack Start + server functions), so the native
// shell loads the deployed site directly via server.url instead of bundling a
// static export. webDir below is never served — Capacitor just requires it to exist.
//
// server.url is a placeholder pointing at the current Lovable-hosted deployment.
// Swap it for the real production URL (likely a subdomain of jsmcorp.in, which
// is already owned) before building for app store submission.
const config: CapacitorConfig = {
  appId: "app.jsmcollective",
  appName: "JSM Collective",
  webDir: "capacitor-www",
  server: {
    url: "https://jsm-ninth-bite-club.lovable.app",
    androidScheme: "https",
  },
};

export default config;
