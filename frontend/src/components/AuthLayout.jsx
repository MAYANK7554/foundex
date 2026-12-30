import React, { useState } from "react";
import GoogleSignIn from "./GoogleSignIn.jsx";
import ItemArt from "./ItemArt.jsx";
import { ErrorNote } from "./ui.jsx";

export default function AuthLayout({ title, intro, drawing, ground, error, onSubmit, submitLabel, loading, footer, children }) {
  const [connecting, setConnecting] = useState(false); // Google needs the account's password first
  return (
    <main className="fade grid flex-1 md:grid-cols-2">
      <div className={`hidden items-end justify-center overflow-hidden ${ground} md:flex`} aria-hidden="true">
        <div className="flex w-full flex-col items-center">
          <ItemArt name={drawing} className="h-[340px] w-auto max-w-[80%]" />
          <div className="h-[22px] w-full bg-pine-light shadow-[inset_0_-8px_0_#0D352E]" />
          <div className="h-16 w-full bg-pine" />
        </div>
      </div>
      <div className="flex items-center px-5 py-12 sm:px-8 lg:px-20 lg:py-20">
        <div className="mx-auto w-full max-w-md md:mx-0">
          <h1 className="text-4xl leading-none sm:text-5xl">{title}</h1>
          <p className="mt-3 text-lg text-soft">{intro}</p>
          <GoogleSignIn onConnecting={setConnecting} />
          {!connecting && (
            <form onSubmit={onSubmit} className="mt-6 space-y-5">
              {children}
              <ErrorNote>{error}</ErrorNote>
              <button disabled={loading} className="btn-brick w-full text-lg">{submitLabel}</button>
            </form>
          )}
          <p className="mt-6">{footer}</p>
        </div>
      </div>
    </main>
  );
}
