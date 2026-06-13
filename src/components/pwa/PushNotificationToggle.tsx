"use client";

import { useCallback, useState } from "react";
import {
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
} from "@/lib/push/client";

export function PushNotificationToggle() {
  const [status, setStatus] = useState<"idle" | "loading" | "enabled" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string>("");

  const handleEnable = useCallback(async () => {
    setStatus("loading");
    setMessage("");

    try {
      const subscription = await subscribeToPushNotifications();
      if (!subscription) {
        setStatus("idle");
        setMessage("Notification permission was denied.");
        return;
      }

      setStatus("enabled");
      setMessage("Push notifications enabled.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Failed to enable push.");
    }
  }, []);

  const handleDisable = useCallback(async () => {
    setStatus("loading");
    await unsubscribeFromPushNotifications();
    setStatus("idle");
    setMessage("Push notifications disabled.");
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleEnable}
          disabled={status === "loading" || status === "enabled"}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Enable Push
        </button>
        <button
          type="button"
          onClick={handleDisable}
          disabled={status === "loading" || status === "idle"}
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 disabled:opacity-50"
        >
          Disable Push
        </button>
      </div>
      {message && <p className="text-sm text-zinc-600">{message}</p>}
    </div>
  );
}
