import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import { Field } from "../components/ui.jsx";
import { usePageTitle } from "../lib/usePageTitle.js";
import { useRedirectTarget } from "../lib/useRedirectTarget.js";

export default function Login() {
  usePageTitle("Log in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const redirectTo = useRedirectTarget();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login({ email, password });
      login(data);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      intro="Log in with the email you signed up with."
      drawing="keys"
      ground="bg-sky"
      error={error}
      onSubmit={handleSubmit}
      loading={loading}
      submitLabel={loading ? "Logging in…" : "Log in"}
      footer={<>New here? <Link to="/register" state={state} className="link">Create an account</Link></>}
    >
      <Field label="Email">
        {(p) => (
          <input {...p} type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field" />
        )}
      </Field>
      <Field label="Password">
        {(p) => (
          <input {...p} type="password" required autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)} className="field" />
        )}
      </Field>
    </AuthLayout>
  );
}
