import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import Tagline from "./Tagline.jsx";

const navLink = ({ isActive }) =>
  `py-2 font-semibold decoration-brick decoration-[3px] underline-offset-8 hover:underline ${isActive ? "underline" : ""}`;

// Closes on Escape, on a click elsewhere, and when the route changes.
function useMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      ref.current?.querySelector("button")?.focus();
    };
    const onPointer = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return { open, ref, toggle: () => setOpen((o) => !o), close: () => setOpen(false) };
}

const menuItem = "block rounded-lg px-4 py-3 text-left font-semibold hover:bg-mist";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const report = useMenu();
  const mobile = useMenu();

  function handleLogout() {
    mobile.close();
    logout();
    navigate("/login");
  }

  // On the home page a lanyard hangs behind the navbar. Signed in, the links
  // would run across it, so the navbar covers it.
  const ground = pathname !== "/" ? "bg-white" : user ? "bg-pink" : "";

  return (
    <header className={`relative z-20 ${ground}`}>
      <div className="page flex h-[76px] items-center justify-between gap-3 sm:gap-6">
        <div className="flex items-center gap-5">
          <Link to="/" className="font-display text-[29px] font-extrabold tracking-tighter">foundEX</Link>
          <Tagline className="hidden xl:flex" />
        </div>

        {user ? (
          <>
            <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
              <NavLink to="/feed" className={navLink}>Board</NavLink>
              <NavLink to="/mine" className={navLink}>My reports</NavLink>
              <button type="button" onClick={handleLogout} className="py-2 font-semibold hover:underline">Log out</button>
              <div ref={report.ref} className="relative">
                <button type="button" onClick={report.toggle} aria-expanded={report.open} className="btn-pine">
                  Report an item
                </button>
                {report.open && (
                  <div className="pop absolute right-0 top-full mt-2 origin-top-right w-60 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-rule">
                    <Link to="/report/lost" onClick={report.close} className={menuItem}>I lost something</Link>
                    <Link to="/report/found" onClick={report.close} className={menuItem}>I found something</Link>
                  </div>
                )}
              </div>
            </nav>

            <div ref={mobile.ref} className="md:hidden">
              <button type="button" onClick={mobile.toggle} aria-expanded={mobile.open} className="btn-pine px-5">
                {mobile.open ? "Close" : "Menu"}
              </button>
              {mobile.open && (
                <nav aria-label="Main" className="pop absolute inset-x-3 top-full origin-top-right rounded-2xl bg-white p-2 shadow-xl ring-1 ring-rule">
                  <Link to="/feed" onClick={mobile.close} className={menuItem}>Board</Link>
                  <Link to="/mine" onClick={mobile.close} className={menuItem}>My reports</Link>
                  <Link to="/report/lost" onClick={mobile.close} className={menuItem}>I lost something</Link>
                  <Link to="/report/found" onClick={mobile.close} className={menuItem}>I found something</Link>
                  <hr className="mx-4 my-1 border-rule" />
                  <button type="button" onClick={handleLogout} className={`${menuItem} w-full`}>
                    Log out {user.name?.split(" ")[0]}
                  </button>
                </nav>
              )}
            </div>
          </>
        ) : (
          <nav aria-label="Main" className="flex items-center gap-3 sm:gap-5">
            <Link to="/login" className="whitespace-nowrap py-2 font-semibold hover:underline">Log in</Link>
            <Link to="/register" className="btn-pine whitespace-nowrap px-5 sm:px-6">Sign up</Link>
          </nav>
        )}
      </div>
    </header>
  );
}
