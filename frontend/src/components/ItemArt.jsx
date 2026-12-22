import React from "react";

const DARK = "#0D2F29";
const RED = "#E8432E";
const RED_SHADE = "#C23320";
const SUN = "#FFD45C";
const WHITE = "#FFFFFF";
const GREY = "#D3E1DF";

// One flat drawing per category, lit from the left. Each viewBox is cropped
// to the object, so the drawings stand flush on a shelf and size by height.
const DRAWINGS = {
  wallet: {
    viewBox: "22 44 156 122",
    body: (
      <>
        <rect x="52" y="44" width="92" height="50" rx="6" fill={SUN} />
        <rect x="60" y="52" width="40" height="6" fill={DARK} />
        <rect x="22" y="62" width="156" height="104" rx="12" fill="#8A4B2F" />
        <path d="M22 132h156v22a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12z" fill="#6B3621" />
        <path d="M178 96h-42a18 18 0 0 0 0 36h42z" fill="#6B3621" />
        <circle cx="140" cy="114" r="7" fill={SUN} />
        <path d="M32 74h134" stroke={DARK} strokeWidth="2" strokeDasharray="6 5" />
      </>
    ),
  },
  bottle: {
    viewBox: "62 14 76 172",
    body: (
      <>
        <rect x="80" y="14" width="40" height="28" rx="5" fill={DARK} />
        <path d="M76 42h48v10c0 8 14 12 14 30v90a14 14 0 0 1-14 14H76a14 14 0 0 1-14-14V82c0-18 14-22 14-30z" fill="#3F94BD" />
        <path d="M112 42h12v10c0 8 14 12 14 30v90a14 14 0 0 1-14 14h-14c8-20 8-110 2-144z" fill="#2B769B" />
        <rect x="62" y="98" width="76" height="46" fill={WHITE} />
        <path d="M74 114h36M74 126h22" stroke={DARK} strokeWidth="5" />
      </>
    ),
  },
  keys: {
    viewBox: "34 14 134 166",
    body: (
      <>
        <path fillRule="evenodd" d="M88 14a38 38 0 1 0 .1 0zM88 24a28 28 0 1 1-.1 0z" fill="#5F8A81" />
        <g transform="rotate(24 84 84)">
          <path fillRule="evenodd" d="M84 72a24 24 0 0 1 10 46v58l-10 10-10-10v-8l7-6-7-6v-6l7-6-7-6v-20a24 24 0 0 1 10-46zM84 80a7 7 0 1 0 .1 0z" fill="#DCA935" />
        </g>
        <g transform="rotate(-24 96 84)">
          <path fillRule="evenodd" d="M96 70a26 26 0 0 1 10 50v56l-10 10-10-10v-8l7-6-7-6v-6l7-6-7-6v-18a26 26 0 0 1 10-50zM96 79a7 7 0 1 0 .1 0z" fill={SUN} />
        </g>
        <rect x="96" y="76" width="30" height="46" rx="6" fill={RED} transform="rotate(-62 110 66)" />
      </>
    ),
  },
  idCard: {
    viewBox: "40 6 120 182",
    body: (
      <>
        <path d="M62 6l32 52h12l32-52h-18l-20 34L80 6z" fill={RED_SHADE} />
        <rect x="88" y="52" width="24" height="16" rx="3" fill={DARK} />
        <rect x="40" y="66" width="120" height="122" rx="9" fill={WHITE} />
        <path d="M40 92V75a9 9 0 0 1 9-9h102a9 9 0 0 1 9 9v17z" fill={RED} />
        <rect x="54" y="106" width="40" height="48" fill={RED_SHADE} />
        <circle cx="74" cy="122" r="9" fill={WHITE} />
        <path d="M58 154c0-24 32-24 32 0z" fill={WHITE} />
        <path d="M106 112h40M106 126h30M106 140h36M54 170h92" stroke={DARK} strokeWidth="5" />
      </>
    ),
  },
  earbuds: {
    viewBox: "32 30 136 154",
    body: (
      <>
        <path d="M52 34a20 20 0 0 1 32 16v36a7 7 0 0 1-14 0V66a18 18 0 0 1-18-32z" fill={WHITE} />
        <path d="M148 34a20 20 0 0 0-32 16v36a7 7 0 0 0 14 0V66a18 18 0 0 0 18-32z" fill={WHITE} />
        <rect x="32" y="98" width="136" height="86" rx="34" fill={WHITE} />
        <path d="M32 132h136v18a34 34 0 0 1-34 34H66a34 34 0 0 1-34-34z" fill={GREY} />
        <circle cx="100" cy="150" r="5" fill={WHITE} />
      </>
    ),
  },
  backpack: {
    viewBox: "40 12 120 176",
    body: (
      <>
        <path fillRule="evenodd" d="M76 40V28a16 16 0 0 1 16-16h16a16 16 0 0 1 16 16v12h-10V30a8 8 0 0 0-8-8H94a8 8 0 0 0-8 8v10z" fill={DARK} />
        <path d="M40 86a50 50 0 0 1 50-50h20a50 50 0 0 1 50 50v88a14 14 0 0 1-14 14H54a14 14 0 0 1-14-14z" fill="#5B7F9C" />
        <path d="M130 40a50 50 0 0 1 30 46v88a14 14 0 0 1-14 14h-16z" fill="#456681" />
        <rect x="56" y="112" width="88" height="60" rx="10" fill={SUN} />
        <path d="M56 130h88M58 78h84" stroke={DARK} strokeWidth="4" />
        <rect x="94" y="126" width="12" height="16" rx="3" fill={DARK} />
      </>
    ),
  },
  charger: {
    viewBox: "26 42 158 152",
    body: (
      <>
        <path d="M126 92c60 0 60 46 20 46H70c-40 0-40 44 0 44h62" stroke="#EAF4F6" strokeWidth="9" fill="none" />
        <rect x="130" y="172" width="34" height="20" rx="4" fill={WHITE} />
        <path d="M164 176h16v12h-16zM30 60h20v10H30zM30 92h20v10H30z" fill={DARK} />
        <rect x="48" y="42" width="80" height="78" rx="12" fill={WHITE} />
        <path d="M104 42h12a12 12 0 0 1 12 12v54a12 12 0 0 1-12 12h-12z" fill={GREY} />
        <rect x="66" y="74" width="24" height="10" rx="3" fill={SUN} />
      </>
    ),
  },
  notebook: {
    viewBox: "31 24 127 152",
    body: (
      <>
        <path d="M44 24h104a10 10 0 0 1 10 10v132a10 10 0 0 1-10 10H44z" fill={RED} />
        <path d="M44 24h20v152H44z" fill="#B92E1C" />
        <rect x="82" y="52" width="58" height="38" fill={WHITE} />
        <path d="M90 64h42M90 76h28" stroke={DARK} strokeWidth="4" />
        <path d="M34 44h20M34 72h20M34 100h20M34 128h20M34 156h20" stroke={DARK} strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  hoodie: {
    viewBox: "18 20 164 160",
    body: (
      <>
        <path d="M66 46L34 62 18 158l30 6 10-50z" fill={RED_SHADE} />
        <path d="M134 46l32 16 16 96-30 6-10-50z" fill={RED_SHADE} />
        <path d="M60 46h80l8 122a12 12 0 0 1-12 12H64a12 12 0 0 1-12-12z" fill={RED} />
        <path d="M66 50c0-40 68-40 68 0 0 18-18 28-34 32-16-4-34-14-34-32z" fill={RED_SHADE} />
        <path d="M78 50c0-22 44-22 44 0 0 10-10 17-22 21-12-4-22-11-22-21z" fill={DARK} />
        <path d="M88 72v30M112 72v24" stroke={WHITE} strokeWidth="4" strokeLinecap="round" />
        <path d="M74 126h52l10 32H64z" fill={RED_SHADE} />
      </>
    ),
  },
  umbrella: {
    viewBox: "20 14 160 174",
    body: (
      <>
        <path d="M100 100v66a14 14 0 0 1-28 0" stroke={DARK} strokeWidth="9" strokeLinecap="round" fill="none" />
        <rect x="96" y="14" width="8" height="20" rx="4" fill={DARK} />
        <path d="M20 108a80 80 0 0 1 160 0c-10-12-34-12-44 0-10-12-62-12-72 0-10-12-34-12-44 0z" fill="#2B769B" />
        <path d="M100 28c-26 18-36 46-36 80 10-12 62-12 72 0 0-34-10-62-36-80z" fill="#3F94BD" />
      </>
    ),
  },
};

const BY_CATEGORY = {
  "ID Card": { drawing: "idCard", ground: "bg-pink" },
  "Water Bottle": { drawing: "bottle", ground: "bg-sun" },
  "Charger / Cable": { drawing: "charger", ground: "bg-sky" },
  "Electronics (phone, earbuds, etc.)": { drawing: "earbuds", ground: "bg-sky" },
  "Bag / Backpack": { drawing: "backpack", ground: "bg-pink" },
  "Wallet / Purse": { drawing: "wallet", ground: "bg-pink" },
  Keys: { drawing: "keys", ground: "bg-pine" },
  "Books / Stationery": { drawing: "notebook", ground: "bg-sun" },
  "Clothing / Accessories": { drawing: "hoodie", ground: "bg-sky" },
  Other: { drawing: "umbrella", ground: "bg-sun" },
};

export function categoryLook(category) {
  return BY_CATEGORY[category] || BY_CATEGORY.Other;
}

export default function ItemArt({ name, className = "" }) {
  const { viewBox, body } = DRAWINGS[name];
  return (
    <svg viewBox={viewBox} className={className} fill="none" aria-hidden="true">
      {body}
    </svg>
  );
}
