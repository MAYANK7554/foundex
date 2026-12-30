import React from "react";
import { formatDate } from "../lib/format.js";
import ItemPicture from "./ItemPicture.jsx";
import { Chip } from "./ui.jsx";

// A report drawn as a luggage tag: pink for lost, blue for found.
export default function ItemTag({ item, heading, headingLevel: Heading = "h2", className = "", children }) {
  const size = item.description.length > 90 ? "text-xl sm:text-2xl" : "text-2xl sm:text-[29px]";
  return (
    <article className={`item-tag ${item.type === "lost" ? "bg-pink" : "bg-sky"} ${className}`}>
      <div className="flex h-full flex-col-reverse justify-end gap-5 sm:flex-row sm:items-center sm:justify-between md:flex-col-reverse md:items-stretch md:justify-end lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 sm:flex-1 md:flex-none lg:flex-1">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-bold">{heading}{item.sample && <Chip>Sample</Chip>}</p>
          <Heading className={`mt-2 [overflow-wrap:anywhere] leading-[1.12] ${size}`}>{item.description}</Heading>
          <p className="mt-3">
            {item.location}
            <br />
            {formatDate(item.date, { long: true })}
          </p>
          {item.photoUrl && item.photoCredit && (
            <p className="mt-3 text-sm">
              Photo: <a href={item.photoCredit.url} target="_blank" rel="noreferrer" className="underline">{item.photoCredit.author}</a>,{" "}
              <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer" className="underline">CC BY 2.0</a>
            </p>
          )}
          {children}
        </div>
        <ItemPicture
          item={item}
          plain
          artClassName="h-full max-w-full"
          className={item.photoUrl ? "h-44 w-full shrink-0 rounded-xl sm:w-44 md:w-full lg:w-44" : "h-28 w-36 shrink-0 !justify-start sm:h-36 sm:w-44 sm:!justify-center md:!justify-start lg:!justify-center"}
        />
      </div>
    </article>
  );
}
