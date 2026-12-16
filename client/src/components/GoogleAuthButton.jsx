import { useEffect, useRef, useState } from "react";

let googleScriptPromise;
const loadGoogleScript = () => {
  if (window.google) return Promise.resolve();
  if (!googleScriptPromise) {
    googleScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(
        'script[src="https://accounts.google.com/gsi/client"]',
      );
      if (existing) {
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", reject, { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
  return googleScriptPromise;
};

export default function GoogleAuthButton({
  mode,
  loading,
  onCredential,
  onError,
}) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  useEffect(() => {
    if (!clientId) return;
    let active = true;
    loadGoogleScript()
      .then(() => {
        if (!active || !ref.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: ({ credential }) =>
            credential
              ? onCredential(credential)
              : onError?.("Credential Google tidak ditemukan"),
        });
        window.google.accounts.id.renderButton(ref.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          // Google renders a fixed-width iframe, so size it to the card (200–320px).
          width: Math.max(200, Math.min(320, ref.current.offsetWidth || 300)),
          text: mode === "register" ? "signup_with" : "signin_with",
        });
        setReady(true);
      })
      .catch(() => onError?.("Google Sign-In gagal dimuat"));
    return () => {
      active = false;
    };
  }, [clientId, mode, onCredential, onError]);
  if (!clientId)
    return (
      <button type="button" className="btn google full" disabled>
        G&nbsp; {mode === "register" ? "Daftar" : "Masuk"} dengan Google
      </button>
    );
  return (
    <div
      className={`google-button${loading ? " disabled" : ""}`}
      ref={ref}
      aria-busy={!ready || loading}
    />
  );
}
