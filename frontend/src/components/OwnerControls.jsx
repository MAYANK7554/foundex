import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { ConfirmDialog, ErrorNote } from "./ui.jsx";

export default function OwnerControls({ item, onChanged }) {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(null);
  const isLost = item.type === "lost";

  async function run(fn) {
    setConfirming(null);
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const setStatus = (status) => run(async () => {
    await api.setItemStatus(item._id, status, token);
    await onChanged();
  });

  // Taking a found item off the board rejects its pending claims, so ask first.
  const takeOff = (status, title, confirmLabel) => {
    if (isLost) return setStatus(status);
    setConfirming({
      title,
      confirmLabel,
      body: "Any claims you haven't answered will be rejected.",
      onConfirm: () => setStatus(status),
    });
  };

  const askDelete = () => setConfirming({
    title: "Delete this report?",
    body: "It will be gone for good. This can't be undone.",
    confirmLabel: "Delete report",
    danger: true,
    onConfirm: () => run(async () => {
      await api.deleteItem(item._id, token);
      navigate("/mine", { replace: true });
    }),
  });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {item.status === "active" ? (
          <>
            <button type="button" disabled={busy} className="btn-pine"
              onClick={() => takeOff("resolved", "Mark as returned?", "Mark as returned")}>
              {isLost ? "I got it back" : "Returned to owner"}
            </button>
            <button type="button" disabled={busy} className="btn-plain"
              onClick={() => takeOff("closed", "Close this report?", "Close report")}>
              Close report
            </button>
          </>
        ) : (
          <button type="button" disabled={busy} className="btn-pine" onClick={() => setStatus("active")}>Reopen</button>
        )}
        <button type="button" disabled={busy} onClick={askDelete}
          className="min-h-[44px] px-3 font-bold text-brick-dark underline-offset-4 hover:underline disabled:opacity-60">
          Delete
        </button>
      </div>
      <ErrorNote className="mt-4">{error}</ErrorNote>
      {confirming && <ConfirmDialog {...confirming} onCancel={() => setConfirming(null)} />}
    </div>
  );
}
