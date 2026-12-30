import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { formatDate, percent, todayInputValue } from "../lib/format.js";
import { usePageTitle } from "../lib/usePageTitle.js";
import ItemArt, { categoryLook } from "./ItemArt.jsx";
import ItemPicture from "./ItemPicture.jsx";
import { ErrorNote, Field } from "./ui.jsx";

const MAX_PHOTO_DIM = 800;

// Resize + compress the image in the browser before storing it, so a
// 4000x3000 phone photo doesn't turn into a multi-MB database document.
async function compressPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_PHOTO_DIM / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.7);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function PhotoField({ value, onChange, onError }) {
  const [processing, setProcessing] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // so picking the same file again still fires
    if (!file) return;
    onError("");
    if (!file.type.startsWith("image/")) return onError("Please choose an image file.");
    setProcessing(true);
    try {
      onChange(await compressPhoto(file));
    } catch {
      onError("That photo couldn't be read. Please try a different image.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div>
      <p className="label">Photo (optional)</p>
      {value ? (
        <div className="flex items-center gap-5">
          <img src={value} alt="Your photo of the item" className="h-28 w-28 rounded-xl object-cover" />
          <button type="button" onClick={() => onChange("")} className="link min-h-[44px]">Remove photo</button>
        </div>
      ) : (
        <label className="flex min-h-[72px] cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-soft px-4 font-bold hover:bg-mist focus-within:ring-2 focus-within:ring-pine">
          {processing ? "Preparing photo…" : "Add a photo"}
          <input type="file" accept="image/*" disabled={processing} onChange={handleFile} className="sr-only" />
        </label>
      )}
      <p className="mt-1.5 text-sm text-soft">Helps people recognise the item. It doesn't affect the match score.</p>
    </div>
  );
}

function ReportPosted({ result }) {
  const { item, matches, autoNotified } = result;
  const own = `/item/${item._id}`;
  return (
    <main className="page pb-20 pt-6">
      <h1 className="text-[40px] leading-none sm:text-6xl">Your report is up</h1>
      <p className="mt-4 max-w-2xl text-lg text-soft">
        {autoNotified
          ? "There's already a strong match. We've let both of you know by email."
          : matches.length > 0
          ? "Some reports look similar. Compare them with yours."
          : "Nothing similar yet. New reports are compared with yours as they come in."}
      </p>
      {matches.length > 0 && (
        <ul className="mt-8 border-t-2 border-ink">
          {matches.map((m) => (
            <li key={m.item._id} className="border-b border-rule">
              <Link to={`${own}?match=${m.item._id}`} className="group flex items-center gap-4 py-4 sm:gap-6">
                <ItemPicture item={m.item} className="h-20 w-20 shrink-0 sm:h-24 sm:w-28" />
                <div className="min-w-0 flex-1">
                  <h2 className="line-clamp-2 [overflow-wrap:anywhere] text-lg leading-snug decoration-brick decoration-2 underline-offset-4 group-hover:underline sm:text-xl">
                    {m.item.description}
                  </h2>
                  <p className="mt-1 text-sm text-soft">{m.item.location}, {formatDate(m.item.date)}</p>
                </div>
                <span className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{percent(m.score)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to={own} className="btn-brick">{matches.length > 0 ? "Compare matches" : "View your report"}</Link>
        <Link to="/feed" className="btn-plain">Go to the board</Link>
      </div>
    </main>
  );
}

export default function ReportForm({ type }) {
  const { token } = useAuth();
  const isLost = type === "lost";
  const [meta, setMeta] = useState({ categories: [], locations: [] });
  const [form, setForm] = useState({
    category: "", description: "", location: "", date: "",
    verificationQuestion: "", verificationAnswer: "", photoUrl: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  usePageTitle(isLost ? "Report a lost item" : "Report a found item");

  useEffect(() => {
    api.meta(token).then(setMeta).catch((e) => setError(e.message));
  }, [token]);

  useEffect(() => { if (result) window.scrollTo(0, 0); }, [result]);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      setResult(await api.createItem({ type, ...form }, token));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (result) return <ReportPosted result={result} />;

  const drawing = form.category ? categoryLook(form.category).drawing : isLost ? "backpack" : "keys";

  return (
    <main className="fade grid flex-1 lg:grid-cols-[2fr_3fr]">
      <div className={isLost ? "bg-pink" : "bg-sky"}>
        <div className="flex items-center justify-between gap-6 px-5 py-6 sm:px-8 lg:sticky lg:top-0 lg:min-h-[560px] lg:flex-col lg:items-start lg:justify-start lg:py-14 lg:pl-[max(3rem,calc((100vw-1240px)/2+3rem))]">
          <div>
            <h1 className="text-[38px] leading-none sm:text-5xl lg:text-7xl">What did you {isLost ? "lose" : "find"}?</h1>
            <p className="mt-5 hidden max-w-sm text-lg lg:block">
              {isLost
                ? "Mention what makes it yours: brand, color, stickers, scratches. Good detail makes for better matches."
                : "Describe it well enough to be recognised, and keep one detail back for your question."}
            </p>
          </div>
          <ItemArt name={drawing} className="h-28 w-auto max-w-[40%] shrink-0 lg:mt-6 lg:h-64 lg:max-w-full" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col">
        <div className="w-full max-w-3xl space-y-6 px-5 py-8 sm:px-8 lg:px-14 lg:py-14">
          <Field label="Category">
            {(p) => (
              <select {...p} required value={form.category} onChange={update("category")} className="field">
                <option value="" disabled>Choose a category</option>
                {meta.categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
          </Field>
          <Field label="Description">
            {(p) => (
              <textarea {...p} required maxLength={500} rows={3} value={form.description} onChange={update("description")}
                placeholder={isLost ? "Black leather wallet with a college ID inside" : "Dark brown wallet, found near the canteen"}
                className="field" />
            )}
          </Field>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label={isLost ? "Last seen at" : "Found at"}>
              {(p) => (
                <select {...p} required value={form.location} onChange={update("location")} className="field">
                  <option value="" disabled>Choose a place</option>
                  {meta.locations.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              )}
            </Field>
            <Field label="Date">
              {(p) => <input {...p} type="date" required value={form.date} onChange={update("date")} max={todayInputValue()} className="field" />}
            </Field>
          </div>
          <PhotoField value={form.photoUrl} onChange={(photoUrl) => setForm((f) => ({ ...f, photoUrl }))} onError={setError} />
        </div>

        {!isLost && (
          <div className="on-dark bg-pine text-white">
            <div className="w-full max-w-3xl space-y-6 px-5 py-8 sm:px-8 lg:px-14 lg:py-10">
              <div>
                <h2 className="text-2xl sm:text-3xl">How will you know it's the owner?</h2>
                <p className="mt-2 max-w-xl">
                  Ask about something you left out of the description. You approve a claim before anyone's email is shared.
                </p>
              </div>
              <Field label="Question only the owner can answer">
                {(p) => (
                  <input {...p} required value={form.verificationQuestion} onChange={update("verificationQuestion")}
                    placeholder="What sticker is on the back?" className="field" />
                )}
              </Field>
              <Field label="The answer (only you see this)">
                {(p) => <input {...p} required value={form.verificationAnswer} onChange={update("verificationAnswer")} className="field" />}
              </Field>
            </div>
          </div>
        )}

        <div className="w-full max-w-3xl space-y-4 px-5 py-8 sm:px-8 lg:px-14">
          <ErrorNote>{error}</ErrorNote>
          <button disabled={loading} className="btn-brick min-h-[56px] w-full text-lg sm:w-auto sm:px-10">
            {loading ? "Posting…" : `Post ${type} report`}
          </button>
        </div>
      </form>
    </main>
  );
}
