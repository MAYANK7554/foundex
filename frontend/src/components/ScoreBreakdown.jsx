import React from "react";
import { percent } from "../lib/format.js";

function verdict(score) {
  if (score >= 0.7) return "A strong match.";
  if (score >= 0.55) return "A fair match.";
  return "A loose match.";
}

const PARTS = [
  ["text", "Description"],
  ["location", "Place"],
  ["time", "Date"],
];

// Sits on a pine background.
export default function ScoreBreakdown({ score, breakdown }) {
  return (
    <div>
      <div className="flex items-center gap-5">
        <span className="font-display text-7xl font-extrabold leading-none tracking-tighter text-sun sm:text-[92px]">
          {percent(score)}
        </span>
        <p className="text-lg font-semibold leading-snug">
          {verdict(score)}
          <br />
          Here is what lined up.
        </p>
      </div>
      {breakdown && (
        <dl className="mt-6 space-y-4">
          {PARTS.map(([key, label]) => (
            <div key={key} className="grid grid-cols-[6rem_minmax(0,1fr)_3rem] items-center gap-3">
              <dt>{label}</dt>
              <div className="h-3.5 overflow-hidden rounded-full bg-pine-line" aria-hidden="true">
                <div className="grow h-full rounded-full bg-sun transition-[width] duration-500" style={{ width: percent(breakdown[key]) }} />
              </div>
              <dd className="text-right font-bold">{percent(breakdown[key])}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
