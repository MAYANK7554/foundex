import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { ErrorNote } from "./ui.jsx";

// Sits on a pine background, next to the score.
export default function ClaimForm({ foundItem, lostItemId, matchScore }) {
  const { token } = useAuth();
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const finder = foundItem.reporter?.name?.split(" ")[0] || "The finder";

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.submitClaim({ foundItemId: foundItem._id, lostItemId, answer, matchScore }, token);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div role="status">
        <h2 className="text-3xl">Your answer is with {finder}</h2>
        <p className="mt-3 text-lg">
          {foundItem.sample
            ? "This is a sample report, so no one will reply. On a real one, the finder would check your answer."
            : "If they approve it, you'll get their email address."}{" "}
          You can follow it under <Link to="/mine" className="link">My reports</Link>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <p className="font-bold">{finder} wants to check it's yours</p>
      <h2 className="mt-2 [overflow-wrap:anywhere] text-3xl leading-tight">
        <label htmlFor="claim-answer">{foundItem.verificationQuestion}</label>
      </h2>
      <input id="claim-answer" required maxLength={500} value={answer} onChange={(e) => setAnswer(e.target.value)}
        placeholder="Your answer" className="field mt-4" />
      <ErrorNote className="mt-3">{error}</ErrorNote>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button disabled={loading} className="btn-brick">{loading ? "Sending…" : "Send my answer"}</button>
        <p className="text-[15px]">If {finder} approves, you get their email.</p>
      </div>
    </form>
  );
}
