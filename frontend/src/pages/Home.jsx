import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import ItemArt from "../components/ItemArt.jsx";
import ItemTag from "../components/ItemTag.jsx";
import ScoreBreakdown from "../components/ScoreBreakdown.jsx";
import Tagline from "../components/Tagline.jsx";
import { usePageTitle } from "../lib/usePageTitle.js";

const STEPS = [
  ["Report it.", "Category, place, date and details."],
  ["See what fits.", "Every match shows why it scored."],
  ["Prove it's yours.", "Answer the finder's question."],
];

// Sample data for the worked example. The numbers are what the
// backend's matcher returns for these two reports.
const EXAMPLE = {
  lost: {
    type: "lost",
    category: "Water Bottle",
    description: "Blue steel bottle with a robotics club sticker",
    location: "Sports Complex",
    date: "2026-01-19",
  },
  found: {
    type: "found",
    category: "Water Bottle",
    description: "Steel bottle, robotics club sticker, dented base",
    location: "Sports Complex",
    date: "2026-01-20",
  },
  score: 0.774,
  breakdown: { text: 0.547, location: 1, time: 1 },
};

function OnShelf({ name, place, height, tagClass = "", className = "" }) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <ItemArt name={name} className={`block w-auto ${height}`} />
      {place && <span className={`place-tag !absolute !max-w-none whitespace-nowrap ${tagClass}`}>{place}</span>}
    </div>
  );
}

export default function Home() {
  usePageTitle("");
  const { user } = useAuth();

  return (
    <main className="fade">
      {/* Pulled up so the pink runs behind the navbar */}
      <section className="relative -mt-[76px] overflow-hidden bg-pink pt-[76px]">
        {/* An ID card hanging from the top of the page */}
        <div className="pointer-events-none absolute right-[max(20%,calc(50%-390px))] top-0 hidden flex-col items-center xl:flex" aria-hidden="true">
          <div className="h-[220px] w-[34px] bg-gradient-to-r from-[#C23320] from-50% to-[#A92B1A] to-50%" />
          <ItemArt name="idCard" className="h-[190px] w-auto" />
        </div>

        <div className="page relative pt-8 sm:pt-10">
          {/* The navbar has no room for the tagline on small screens */}
          <Tagline className="mb-5 flex flex-wrap gap-y-2 xl:hidden" />
          <h1 className="max-w-[860px] text-[44px] leading-none sm:text-6xl lg:text-[80px] lg:leading-[0.98]">
            Lost it on campus? Someone may have it.
          </h1>
          <p className="mt-5 max-w-[35rem] text-lg sm:text-xl">
            Tell us what went missing. We compare it with everything people have found around NSUT and
            email you when there's a strong match.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={user ? "/report/lost" : "/register"} state={{ from: { pathname: "/report/lost" } }} className="btn-brick min-h-[56px] px-7 text-lg">
              I lost something
            </Link>
            <Link to={user ? "/report/found" : "/register"} state={{ from: { pathname: "/report/found" } }} className="btn-pine min-h-[56px] px-7 text-lg">
              I found something
            </Link>
          </div>

          <div className="mt-16 flex items-end justify-between gap-6 sm:mt-14 sm:px-6" aria-hidden="true">
            <OnShelf name="backpack" height="h-[190px]" className="hidden md:block" />
            <OnShelf name="bottle" place="Sports Complex" height="h-[136px] sm:h-[172px]" tagClass="-top-7 left-[-12px] -rotate-[5deg]" />
            <OnShelf name="wallet" place="Central Library" height="h-[92px] sm:h-[128px]" tagClass="-top-9 left-[30%] hidden rotate-[4deg] sm:inline-block" />
            <OnShelf name="notebook" height="h-[158px]" className="hidden lg:block" />
            <OnShelf name="earbuds" place="Main Canteen" height="h-[104px] sm:h-[146px]" tagClass="-top-11 right-[-4px] -rotate-[3deg]" />
          </div>
        </div>
        <div className="relative h-[22px] bg-pine-light shadow-[inset_0_-8px_0_#0D352E]" />
      </section>

      <section className="bg-pine text-white" aria-label="How it works">
        <ol className="page grid gap-4 py-8 md:grid-cols-3 md:gap-10">
          {STEPS.map(([title, text]) => (
            <li key={title}><strong>{title}</strong> {text}</li>
          ))}
        </ol>
      </section>

      <section className="page py-16 sm:py-20">
        <h2 className="max-w-2xl text-4xl leading-[1.05] sm:text-5xl">Two reports, one bottle</h2>
        <p className="mt-4 max-w-2xl text-lg text-soft">
          This is a made-up example. One student reports a bottle lost, another reports one found, and
          foundEX puts them side by side.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <ItemTag item={EXAMPLE.lost} heading="Lost" headingLevel="h3" />
          <ItemTag item={EXAMPLE.found} heading="Found" headingLevel="h3" />
        </div>
      </section>

      <section className="on-dark bg-pine text-white">
        <div className="page grid gap-12 py-14 md:grid-cols-2 md:gap-16">
          <ScoreBreakdown score={EXAMPLE.score} breakdown={EXAMPLE.breakdown} />
          <div>
            <h2 className="text-3xl sm:text-4xl">The finder has the last word</h2>
            <p className="mt-4 max-w-lg text-lg">
              A score only suggests. Whoever found the item sets a question the real owner can answer,
              reads the answers, and approves one. Email addresses stay hidden until then.
            </p>
            <Link to={user ? "/feed" : "/register"} className="btn mt-6 bg-sun text-ink hover:bg-white">
              {user ? "See the board" : "Create an account"}
            </Link>
          </div>
        </div>
        <div className="border-t border-pine-line" />
      </section>
    </main>
  );
}
