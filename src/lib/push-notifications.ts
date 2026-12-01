import { Capacitor } from "@capacitor/core";

export function isNativePlatform() {
  return Capacitor.isNativePlatform();
}

export async function registerForPushNotifications(onToken: (token: string) => void) {
  if (!isNativePlatform()) return;
  const { PushNotifications } = await import("@capacitor/push-notifications");
  const permission = await PushNotifications.checkPermissions();
  const granted =
    permission.receive === "granted" ||
    (await PushNotifications.requestPermissions()).receive === "granted";
  if (!granted) return;
  PushNotifications.addListener("registration", (token) => onToken(token.value));
  PushNotifications.addListener("registrationError", (error) => {
    console.error("Push registration failed", error);
  });
  await PushNotifications.register();
}
