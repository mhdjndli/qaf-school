"use client";

import { useState } from "react";

export default function PayButton({ token, label }: { token: string; label: string }) {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  async function startCheckout() {
    setState("loading");
    setMessage("");
    try {
      const res = await fetch("/api/camp-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data.url === "string") {
        window.location.assign(data.url);
        return;
      }
      setMessage(
        typeof data.error === "string"
          ? data.error
          : "Could not open checkout. Please try again.",
      );
      setState("error");
    } catch {
      setMessage("Network error. Please try again.");
      setState("error");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={startCheckout}
        disabled={state === "loading"}
        className="block w-full text-center bg-orange text-white px-6 py-4 rounded-lg font-semibold text-lg hover:bg-orange-dark transition-all hover:shadow-lg disabled:opacity-60"
      >
        {state === "loading" ? "Opening secure checkout…" : label}
      </button>
      {state === "error" && (
        <p role="alert" className="text-red text-sm mt-3">
          {message}
        </p>
      )}
    </div>
  );
}
