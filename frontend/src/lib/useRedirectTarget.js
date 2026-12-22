import { useLocation } from "react-router-dom";

// Where to go after signing in: the page the visitor was trying to reach,
// or the board.
export function useRedirectTarget() {
  const from = useLocation().state?.from;
  return from ? `${from.pathname}${from.search || ""}${from.hash || ""}` : "/feed";
}
