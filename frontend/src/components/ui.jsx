import React, { useEffect, useId, useRef } from "react";

export function ErrorNote({ children, className = "" }) {
  if (!children) return null;
  return (
    <p role="alert" className={`rounded-xl bg-[#FDE7E3] px-4 py-3 font-semibold text-brick-dark ${className}`}>
      {children}
    </p>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="bg-mist px-6 py-10 sm:px-10">
      <h3 className="text-2xl">{title}</h3>
      <p className="mt-2 max-w-xl text-soft">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const CHIP_TONES = {
  lost: "bg-pink text-ink",
  found: "bg-sky text-ink",
  neutral: "bg-mist text-ink",
  waiting: "bg-sun text-ink",
  good: "bg-pine text-white",
  bad: "bg-[#FDE7E3] text-brick-dark",
  alert: "bg-brick text-white",
};

export function Chip({ tone = "neutral", children }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-0.5 text-sm font-bold ${CHIP_TONES[tone]}`}>
      {children}
    </span>
  );
}

// Label + control + optional hint, wired together for screen readers.
// `children` is a function that receives the ids to spread on the control.
export function Field({ label, hint, className = "", children }) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      {children({ id, "aria-describedby": hintId })}
      {hint && <p id={hintId} className="mt-1.5 text-sm opacity-90">{hint}</p>}
    </div>
  );
}

export function ConfirmDialog({ title, body, confirmLabel, danger = false, onConfirm, onCancel }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
      onClick={(e) => { if (e.target === ref.current) onCancel(); }}
      className="pop w-[calc(100%-2.5rem)] max-w-md rounded-2xl p-0 text-ink"
    >
      <div className="p-7">
        <h2 id={titleId} className="text-2xl">{title}</h2>
        <p className="mt-2 text-soft">{body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={onConfirm} className={danger ? "btn-brick" : "btn-pine"}>{confirmLabel}</button>
          <button type="button" onClick={onCancel} className="btn-plain">Cancel</button>
        </div>
      </div>
    </dialog>
  );
}
