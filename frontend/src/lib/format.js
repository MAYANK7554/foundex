// Report dates are stored as midnight UTC, so read them back in UTC too.
export function formatDate(value, { long = false } = {}) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const sameYear = date.getUTCFullYear() === new Date().getFullYear();
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: long ? "long" : "short",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: "UTC",
  });
}

// Today in the user's own time zone, as YYYY-MM-DD for <input type="date">.
export function todayInputValue() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const STATUS_LABELS = {
  active: "Open",
  matched: "Open", // legacy value
  resolved: "Returned",
  closed: "Closed",
};

export function statusLabel(status) {
  return STATUS_LABELS[status] || status;
}

export function percent(score) {
  return `${Math.round(score * 100)}%`;
}
