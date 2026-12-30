import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import ItemPicture from "../components/ItemPicture.jsx";
import { Chip, EmptyState, ErrorNote } from "../components/ui.jsx";
import { formatDate, statusLabel } from "../lib/format.js";
import { usePageTitle } from "../lib/usePageTitle.js";

const CLAIM_CHIPS = {
  pending: ["waiting", "Waiting for the finder"],
  approved: ["good", "Approved"],
  rejected: ["bad", "Not approved"],
};

function ReportRow({ item }) {
  return (
    <li className="border-b border-rule">
      <Link to={`/item/${item._id}`} className="group flex items-center gap-4 py-4 sm:gap-6">
        <ItemPicture item={item} className="h-24 w-24 shrink-0 sm:w-32" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <Chip tone={item.type}>{item.type === "lost" ? "Lost" : "Found"}</Chip>
            {item.status !== "active" && <Chip>{statusLabel(item.status)}</Chip>}
            {item.pendingClaims > 0 && (
              <Chip tone="alert">{item.pendingClaims} claim{item.pendingClaims === 1 ? "" : "s"} to review</Chip>
            )}
          </div>
          <h3 className="mt-2 line-clamp-2 [overflow-wrap:anywhere] text-lg leading-snug decoration-brick decoration-2 underline-offset-4 group-hover:underline sm:text-xl">
            {item.description}
          </h3>
          <p className="mt-1 text-sm text-soft">{item.location}, {formatDate(item.date)}</p>
        </div>
      </Link>
    </li>
  );
}

function ClaimRow({ claim }) {
  const item = claim.foundItem;
  const finder = item?.reporter;
  const [tone, label] = CLAIM_CHIPS[claim.status];
  return (
    <li className="border-b border-rule py-5">
      <Chip tone={tone}>{label}</Chip>
      <h3 className="mt-2 [overflow-wrap:anywhere] text-lg leading-snug">
        {item ? item.description : "This found item has since been deleted."}
      </h3>
      <p className="mt-1 [overflow-wrap:anywhere] text-sm text-soft">You answered: “{claim.answer}”</p>
      {claim.status === "approved" && finder && (
        <p className="mt-3 [overflow-wrap:anywhere] bg-sky px-4 py-3">
          Contact {finder.name}
          {finder.email && <> at <a className="link" href={`mailto:${finder.email}`}>{finder.email}</a></>} to arrange pickup.
        </p>
      )}
      {claim.status === "rejected" && (
        <p className="mt-2 text-sm text-soft">Keep an eye on the board. Yours may still turn up.</p>
      )}
    </li>
  );
}

export default function MyReports() {
  usePageTitle("My reports");
  const { token } = useAuth();
  const [items, setItems] = useState(null);
  const [claims, setClaims] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Load independently so a failure in one section doesn't blank the other.
    Promise.allSettled([api.myItems(token), api.myClaims(token)]).then(([i, c]) => {
      if (i.status === "fulfilled") setItems(i.value.items);
      if (c.status === "fulfilled") setClaims(c.value.claims);
      const failed = [i, c].find((r) => r.status === "rejected");
      if (failed) setError(failed.reason.message);
      setLoading(false);
    });
  }, [token]);

  return (
    <main className="page pb-20 pt-4">
      <h1 className="text-[40px] leading-none sm:text-5xl">My reports</h1>
      <ErrorNote className="mt-6">{error}</ErrorNote>
      {loading ? (
        <p role="status" className="mt-8 min-h-[60vh] text-soft">Loading your reports…</p>
      ) : (
        <div className="rise mt-8 grid gap-14 lg:grid-cols-[3fr_2fr] lg:gap-16">
          {items && (
            <section aria-label="Reports">
              {items.length === 0 ? (
                <EmptyState
                  title="No reports yet"
                  action={
                    <div className="flex flex-wrap gap-3">
                      <Link to="/report/lost" className="btn-brick">I lost something</Link>
                      <Link to="/report/found" className="btn-pine">I found something</Link>
                    </div>
                  }
                >
                  Anything you report lost or found is kept here.
                </EmptyState>
              ) : (
                <ul className="border-t-2 border-ink">
                  {items.map((item) => <ReportRow key={item._id} item={item} />)}
                </ul>
              )}
            </section>
          )}
          {claims && (
            <section>
              <h2 className="text-3xl leading-none">My claims</h2>
              {claims.length === 0 ? (
                <p className="mt-4 text-soft">
                  You haven't claimed anything. Open one of your lost reports to see found items that might be yours.
                </p>
              ) : (
                <ul className="mt-5 border-t-2 border-ink">
                  {claims.map((c) => <ClaimRow key={c._id} claim={c} />)}
                </ul>
              )}
            </section>
          )}
        </div>
      )}
    </main>
  );
}
