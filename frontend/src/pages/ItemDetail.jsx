import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import ClaimForm from "../components/ClaimForm.jsx";
import ClaimsReview from "../components/ClaimsReview.jsx";
import ItemPicture from "../components/ItemPicture.jsx";
import ItemTag from "../components/ItemTag.jsx";
import OwnerControls from "../components/OwnerControls.jsx";
import ScoreBreakdown from "../components/ScoreBreakdown.jsx";
import { EmptyState, ErrorNote } from "../components/ui.jsx";
import { formatDate, percent, statusLabel } from "../lib/format.js";
import { usePageTitle } from "../lib/usePageTitle.js";

const firstName = (item) => item.reporter?.name?.split(" ")[0] || "A student";

function tagHeading(item, userId) {
  const who = item.reporter?._id === userId ? "You" : firstName(item);
  return `${who} ${item.type === "lost" ? "lost" : "found"}`;
}

function pageHeading({ isLost, isMine, isActive, hasMatches, status }) {
  if (!isActive) return status === "resolved" ? "Back with its owner" : "Report closed";
  if (isMine && isLost) return hasMatches ? "Is this yours?" : "Still looking";
  if (isMine) return "You found this";
  return isLost ? "Have you seen this?" : "Is this yours?";
}

// What goes beside the score when there is no claim to make.
function MatchAside({ item, isMine }) {
  const isLost = item.type === "lost";
  if (isMine) {
    return (
      <>
        <h2 className="text-3xl">This may be the owner</h2>
        <p className="mt-3 text-lg">
          If the item is theirs, they can answer your question from their own report. You'll get an email when they do.
        </p>
      </>
    );
  }
  return (
    <>
      <h2 className="text-3xl">{isLost ? "Found something like it?" : "Lost something like it?"}</h2>
      <p className="mt-3 text-lg">
        {isLost
          ? "Report what you found and we'll compare it with this one."
          : "Report what you lost. If it matches, you can answer the finder's question from your report."}
      </p>
      <Link to={isLost ? "/report/found" : "/report/lost"} className="btn mt-5 bg-sun text-ink hover:bg-white">
        {isLost ? "I found something" : "I lost something"}
      </Link>
    </>
  );
}

function OtherMatches({ matches, onSelect }) {
  return (
    <section className="page pt-14">
      <h2 className="text-3xl">Other possible matches</h2>
      <ul className="mt-5 grid gap-x-10 border-t-2 border-ink md:grid-cols-2">
        {matches.map((m) => (
          <li key={m.item._id} className="border-b border-rule">
            <button type="button" onClick={() => onSelect(m.item._id)} className="group flex w-full items-center gap-4 py-4 text-left">
              <ItemPicture item={m.item} className="h-20 w-20 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 [overflow-wrap:anywhere] font-display text-lg font-bold leading-snug decoration-brick decoration-2 underline-offset-4 group-hover:underline">
                  {m.item.description}
                </span>
                <span className="mt-1 block text-sm text-soft">{m.item.location}, {formatDate(m.item.date)}</span>
              </span>
              <span className="font-display text-3xl font-extrabold tracking-tight">{percent(m.score)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ItemDetail() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () => api.getItem(id, token).then(setData).catch((e) => setError(e.message)),
    [id, token]
  );

  // Reset when navigating from one item to another.
  useEffect(() => {
    setData(null);
    setError("");
    load();
  }, [load]);

  usePageTitle(data?.item.description.slice(0, 60) || "Report");

  if (error) {
    return (
      <main className="page py-10">
        <ErrorNote>{error}</ErrorNote>
        <Link to="/feed" className="btn-pine mt-6">Back to the board</Link>
      </main>
    );
  }
  if (!data) return <main key="loading" className="page min-h-[70vh] py-10"><p role="status" className="text-soft">Loading report…</p></main>;

  const { item, matches } = data;
  const isLost = item.type === "lost";
  const isMine = item.reporter?._id === user?.id;
  const isActive = item.status === "active";
  const selected = matches.find((m) => m.item._id === params.get("match")) || matches[0];
  const others = matches.filter((m) => m !== selected);
  const canClaim = isLost && isMine && selected?.item.verificationQuestion;

  function select(matchId) {
    setParams({ match: matchId }, { replace: true });
    window.scrollTo(0, 0);
  }

  return (
    <main key={item._id} className="pb-20">
      <div className="page pt-2">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h1 className="text-[40px] leading-none sm:text-[54px]">
            {pageHeading({ isLost, isMine, isActive, hasMatches: matches.length > 0, status: item.status })}
          </h1>
          {isMine && <OwnerControls key={item._id} item={item} onChanged={load} />}
        </div>
        <div className="mt-7 grid gap-6 md:grid-cols-2">
          <ItemTag item={item} heading={tagHeading(item, user?.id)} className={selected ? "" : "md:min-h-[300px]"} />
          {selected ? (
            <ItemTag key={selected.item._id} item={selected.item} heading={tagHeading(selected.item, user?.id)} className="rise" />
          ) : (
            <EmptyState title={isActive ? "No matches yet" : "Not being matched"}>
              {isActive
                ? `New ${isLost ? "found" : "lost"} reports are compared with this one as they come in.`
                : `This report is ${statusLabel(item.status).toLowerCase()}, so it's off the board.`}
            </EmptyState>
          )}
        </div>
      </div>

      {selected && (
        <section className="on-dark mt-8 bg-pine text-white" aria-label="Why it matched">
          <div className="page grid gap-12 py-10 md:grid-cols-2 md:gap-16">
            <ScoreBreakdown score={selected.score} breakdown={selected.breakdown} />
            <div>
              {canClaim ? (
                <ClaimForm key={selected.item._id} foundItem={selected.item} lostItemId={item._id} matchScore={selected.score} />
              ) : (
                <MatchAside item={item} isMine={isMine} />
              )}
            </div>
          </div>
        </section>
      )}

      {!isLost && isMine && (
        <div className="page"><ClaimsReview itemId={item._id} itemStatus={item.status} onChanged={load} /></div>
      )}
      {others.length > 0 && <OtherMatches matches={others} onSelect={select} />}
    </main>
  );
}
