import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { useRedirectTarget } from "../lib/useRedirectTarget.js";
import { ErrorNote, Field } from "./ui.jsx";

// Public, not a secret. Must match the one in backend/utils/google.js.
const CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID || "509043359037-h65g3i28aocvuipevgghnvlu68ig2fec.apps.googleusercontent.com";

let script;
function loadGoogle() {
  script ||= new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = "https://accounts.google.com/gsi/client";
    el.async = true;
    el.onload = () => resolve(window.google.accounts.id);
    el.onerror = () => { script = null; el.remove(); reject(new Error("blocked")); };
    document.head.append(el);
  });
  return script;
}

// "Continue with Google", above the email form. If the address already has an
// account with a password, asks for that password once to connect the two.
export default function GoogleSignIn({ onConnecting }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const redirectTo = useRedirectTarget();
  const button = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [pending, setPending] = useState(null); // { credential, email }
  const [password, setPassword] = useState("");

  async function send(payload) {
    setError("");
    setBusy(true);
    try {
      login(await api.google(payload));
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err.code === "password_needed") {
        setPending({ credential: payload.credential, email: err.email });
        onConnecting(true);
      } else {
        setError(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  const latest = useRef(send);
  latest.current = send;

  useEffect(() => {
    if (pending) return;
    let gone = false;
    loadGoogle().then((google) => {
      if (gone || !button.current) return;
      google.initialize({ client_id: CLIENT_ID, callback: (r) => latest.current({ credential: r.credential }) });
      google.renderButton(button.current, {
        text: "continue_with",
        shape: "pill",
        size: "large",
        width: Math.min(400, button.current.offsetWidth),
      });
    }).catch(() => { if (!gone) setBlocked(true); });
    return () => { gone = true; };
  }, [pending]);

  function cancel() {
    setPending(null);
    setPassword("");
    setError("");
    onConnecting(false);
  }

  if (pending) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); send({ credential: pending.credential, password }); }} className="mt-8 space-y-5">
        <p className="[overflow-wrap:anywhere]">
          <strong>{pending.email}</strong> already has a FoundEX account. Enter its password once, and you can use Google from then on.
        </p>
        <Field label="FoundEX password">
          {(p) => (
            <input {...p} type="password" required autoFocus autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} className="field" />
          )}
        </Field>
        <ErrorNote>{error}</ErrorNote>
        <button disabled={busy} className="btn-brick w-full text-lg">{busy ? "Connecting…" : "Connect Google"}</button>
        <button type="button" onClick={cancel} className="link min-h-[44px]">Go back</button>
      </form>
    );
  }

  if (blocked) return null;

  return (
    <div className="mt-8">
      <div ref={button} className="flex min-h-[44px] justify-center" />
      {busy && <p role="status" className="mt-3 text-center text-soft">Signing you in…</p>}
      <ErrorNote className="mt-3">{error}</ErrorNote>
      <div className="mt-6 flex items-center gap-4 text-sm text-soft">
        <span className="h-px flex-1 bg-rule" />or use your email<span className="h-px flex-1 bg-rule" />
      </div>
    </div>
  );
}
