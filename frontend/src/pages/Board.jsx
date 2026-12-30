import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import ItemPicture from "../components/ItemPicture.jsx";
import { Chip, EmptyState, ErrorNote } from "../components/ui.jsx";
import { formatDate } from "../lib/format.js";
import { usePageTitle } from "../lib/usePageTitle.js";

const GRID = "mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4";

function BoardItem({ item, index }) {
  return (
    <li className="rise" style={{ animationDelay: `${Math.min(index, 11) * 40}ms` }}>
      <Link to={`/item/${item._id}`} className="group block">
        <div className="relative">
          <ItemPicture item={item} className="h-40 sm:h-44" artClassName="h-[62%] -translate-y-3" />
          <span className="place-tag !absolute bottom-3 right-0">{item.location}</span>
          {item.sample && <span className="absolute left-3 top-3"><Chip>Sample</Chip></span>}
        </div>
        <h2 className="mt-3 line-clamp-3 [overflow-wrap:anywhere] text-lg leading-snug decoration-brick decoration-2 underline-offset-4 group-hover:underline sm:text-[19px]">
          {item.description}
        </h2>
        <p className="mt-1 text-sm text-soft">
          {formatDate(item.date)}, {item.type} by {item.reporter?.name?.split(" ")[0] || "a student"}
        </p>
      </Link>
    </li>
  );
}

function Skeleton() {
  return (
    <div className={GRID} role="status" aria-label="Loading reports">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="animate-pulse">
          <div className="h-40 bg-mist sm:h-44" />
          <div className="mt-3 h-5 w-4/5 bg-mist" />
          <div className="mt-2 h-4 w-1/2 bg-mist" />
        </div>
      ))}
    </div>
  );
}

export default function Board() {
  const { token } = useAuth();
  const [params, setParams] = useSearchParams();
  const type = params.get("type") === "lost" ? "lost" : "found";
  const category = params.get("category") || "";
  const [categories, setCategories] = useState([]);
  const [state, setState] = useState({ items: null, error: "" });
  usePageTitle(type === "lost" ? "Lost around campus" : "Found around campus");

  useEffect(() => {
    api.meta(token).then((m) => setCategories(m.categories)).catch(() => {});
  }, [token]);

  useEffect(() => {
    let stale = false; // ignore a slow reply for a filter that has since changed
    setState({ items: null, error: "" });
    api.listItems({ type, status: "active", ...(category && { category }) }, token)
      .then((d) => { if (!stale) setState({ items: d.items, error: "" }); })
      .catch((e) => { if (!stale) setState({ items: null, error: e.message }); });
    return () => { stale = true; };
  }, [type, category, token]);

  function setFilter(next) {
    const merged = { type, category, ...next };
    setParams({ type: merged.type, ...(merged.category && { category: merged.category }) }, { replace: true });
  }

  const { items, error } = state;

  return (
    <main className="page pb-20 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="text-[40px] leading-none sm:text-5xl">
          {type === "lost" ? "Lost" : "Found"} around campus
        </h1>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <select aria-label="Category" value={category} onChange={(e) => setFilter({ category: e.target.value })}
            className="field w-full truncate sm:w-60">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <div role="group" aria-label="Show" className="flex gap-2">
            {["found", "lost"].map((t) => (
              <button key={t} type="button" aria-pressed={type === t} onClick={() => setFilter({ type: t })}
                className={type === t ? "btn-pine" : "btn-plain"}>
                {t === "lost" ? "Lost" : "Found"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error ? (
        <ErrorNote className="mt-8">{error}</ErrorNote>
      ) : !items ? (
        <Skeleton />
      ) : items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title={category ? "Nothing in this category" : `No open ${type} reports`}
            action={category
              ? <button type="button" onClick={() => setFilter({ category: "" })} className="btn-pine">Show all categories</button>
              : <Link to={`/report/${type}`} className="btn-pine">Report a {type} item</Link>}
          >
            {type === "found"
              ? "If you've lost something, report it now. New finds are compared with your report as they come in."
              : "If you've found something, report it so its owner can see it here."}
          </EmptyState>
        </div>
      ) : (
        <ul className={GRID}>
          {items.map((item, i) => <BoardItem key={item._id} item={item} index={i} />)}
        </ul>
      )}
    </main>
  );
}
