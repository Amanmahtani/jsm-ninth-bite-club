import type { CapacitorConfig } from "@capacitor/cli";

// This app is server-rendered (TanStack Start + server functions), so the native
// shell loads the deployed site directly via server.url instead of bundling a
// static export. webDir below is never served — Capacitor just requires it to exist.
const config: CapacitorConfig = {
  appId: "app.jsmcollective",
  appName: "JSM Collective",
  webDir: "capacitor-www",
  server: {
    url: "https://jsmcollective.app",
    androidScheme: "https",
  },
};

export default config;
