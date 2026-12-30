import React, { useState } from "react";
import { photoSrc } from "../api.js";
import ItemArt, { categoryLook } from "./ItemArt.jsx";

// The reporter's photo, or the category drawing when there is no photo (or
// it fails to load). Decorative: the description next to it says what it is.
export default function ItemPicture({ item, className = "", artClassName = "h-[74%]", plain = false }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const look = categoryLook(item.category);
  const src = photoSrc(item.photoUrl);

  if (src && failedUrl !== src) {
    return (
      <div className={`overflow-hidden bg-mist ${className}`}>
        <img src={src} alt="" loading="lazy" onError={() => setFailedUrl(src)} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
      </div>
    );
  }
  return (
    <div className={`flex items-center justify-center overflow-hidden ${plain ? "" : look.ground} ${className}`}>
      <ItemArt name={look.drawing} className={`max-w-[82%] transition-transform duration-300 group-hover:scale-105 ${artClassName}`} />
    </div>
  );
}
