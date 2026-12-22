import React, { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { Chip, ConfirmDialog, ErrorNote } from "./ui.jsx";

const STATUS_CHIPS = {
  pending: ["waiting", "Waiting for you"],
  approved: ["good", "Approved"],
  rejected: ["bad", "Rejected"],
};

// The finder reads each answer and approves one of them.
export default function ClaimsReview({ itemId, itemStatus, onChanged }) {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [approving, setApproving] = useState(null);

  const load = useCallback(
    () => api.claimsForItem(itemId, token).then(setData).catch((e) => setError(e.message)),
    [itemId, token]
  );

  // Closing or returning the item settles its claims, so reload with it.
  useEffect(() => { load(); }, [load, itemStatus]);

  async function decide(id, decision) {
    setApproving(null);
    setError("");
    setBusy(true);
    try {
      await api.decideClaim(id, decision, token);
      await load();
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!data) return <ErrorNote className="mt-12">{error}</ErrorNote>;

  return (
    <section className="mt-12">
      <h2 className="text-3xl sm:text-4xl">Claims on this item</h2>
      <dl className="mt-4 grid max-w-3xl gap-x-8 gap-y-3 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-soft">You asked</dt>
          <dd className="[overflow-wrap:anywhere] text-lg font-bold">{data.verificationQuestion}</dd>
        </div>
        {data.verificationAnswer && (
          <div>
            <dt className="text-sm text-soft">The answer you expect</dt>
            <dd className="[overflow-wrap:anywhere] text-lg font-bold">{data.verificationAnswer}</dd>
          </div>
        )}
      </dl>
      <ErrorNote className="mt-5">{error}</ErrorNote>
      {data.claims.length === 0 ? (
        <p className="mt-6 bg-mist px-6 py-5">No one has claimed this yet. We'll email you when someone does.</p>
      ) : (
        <ul className="mt-6 border-t-2 border-ink">
          {data.claims.map((c) => {
            const [tone, label] = STATUS_CHIPS[c.status];
            return (
              <li key={c._id} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-rule py-5">
                <div className="min-w-0 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-bold">{c.claimant?.name}</span>
                    <Chip tone={tone}>{label}</Chip>
                  </div>
                  <p className="mt-2 [overflow-wrap:anywhere] font-display text-2xl font-bold leading-snug">“{c.answer}”</p>
                  {c.status === "approved" && c.claimant?.email && (
                    <p className="mt-2 [overflow-wrap:anywhere]">
                      Write to <a className="link" href={`mailto:${c.claimant.email}`}>{c.claimant.email}</a> to hand it over.
                    </p>
                  )}
                </div>
                {c.status === "pending" && (
                  <div className="flex gap-3">
                    <button type="button" disabled={busy} onClick={() => setApproving(c)} className="btn-pine">Approve</button>
                    <button type="button" disabled={busy} onClick={() => decide(c._id, "rejected")} className="btn-plain">Reject</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {approving && (
        <ConfirmDialog
          title={`Approve ${approving.claimant?.name || "this claim"}?`}
          body="The item will be marked as returned, any other claims will be rejected, and the two of you will see each other's email."
          confirmLabel="Approve claim"
          onConfirm={() => decide(approving._id, "approved")}
          onCancel={() => setApproving(null)}
        />
      )}
    </section>
  );
}
