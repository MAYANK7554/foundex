import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import AuthLayout from "../components/AuthLayout.jsx";
import { Field } from "../components/ui.jsx";
import { usePageTitle } from "../lib/usePageTitle.js";
import { useRedirectTarget } from "../lib/useRedirectTarget.js";

export default function Register() {
  usePageTitle("Sign up");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const redirectTo = useRedirectTarget();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.register(form);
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
      title="Create your account"
      intro="Use your college email, so people know they're dealing with someone on campus."
      drawing="idCard"
      ground="bg-pink"
      error={error}
      onSubmit={handleSubmit}
      loading={loading}
      submitLabel={loading ? "Creating account…" : "Sign up"}
      footer={<>Already have an account? <Link to="/login" state={state} className="link">Log in</Link></>}
    >
      <Field label="Full name">
        {(p) => <input {...p} required autoComplete="name" value={form.name} onChange={update("name")} className="field" />}
      </Field>
      <Field label="College email">
        {(p) => (
          <input {...p} type="email" required autoComplete="email" value={form.email}
            onChange={update("email")} placeholder="you@nsut.ac.in" className="field" />
        )}
      </Field>
      <Field label="Password" hint="At least 6 characters.">
        {(p) => (
          <input {...p} type="password" required minLength={6} autoComplete="new-password"
            value={form.password} onChange={update("password")} className="field" />
        )}
      </Field>
    </AuthLayout>
  );
}
