import React from "react";

export default function Tagline({ className = "" }) {
  return (
    <p className={`items-center gap-3 font-semibold ${className}`}>
      <span>Reunites you with everything you've lost.</span>
      <span className="place-tag shrink-0 -rotate-[4deg] !bg-sun !text-[15px]">except your ex</span>
    </p>
  );
}
