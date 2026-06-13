import webpush from "web-push";

let configured = false;

export function getWebPushClient() {
  if (!configured) {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT;

    if (!publicKey || !privateKey || !subject) {
      throw new Error("VAPID keys are not fully configured.");
    }

    webpush.setVapidDetails(subject, publicKey, privateKey);
    configured = true;
  }

  return webpush;
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

export async function sendWebPush(
  subscription: webpush.PushSubscription,
  payload: PushPayload,
) {
  const client = getWebPushClient();
  return client.sendNotification(subscription, JSON.stringify(payload));
}
