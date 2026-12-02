import React from "react";
import Link from "next/link";

export function SnapzyLogo({
  href = "/",
  dark = false,
  showTagline = false,
}: {
  href?: string;
  dark?: boolean;
  showTagline?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 focus:outline-none"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#222222]/10 bg-[#171717] shadow-sm transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="2.5"
            width="16"
            height="19"
            rx="3.5"
            stroke="#FAF8F5"
            strokeWidth="1.75"
          />
          <rect
            x="6.5"
            y="5"
            width="11"
            height="5.5"
            rx="1.5"
            fill="#E9AFC0"
          />
          <rect
            x="6.5"
            y="12"
            width="11"
            height="5.5"
            rx="1.5"
            fill="#B8A8DD"
          />
          <circle cx="12" cy="19.5" r="1" fill="#FAF8F5" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-lg font-extrabold tracking-tight ${
            dark ? "text-[#FAF8F5]" : "text-[#222222]"
          }`}
        >
          SNAPZY
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 text-[10px] font-medium tracking-wide ${
              dark ? "text-[#A7A29D]" : "text-[#85817D]"
            }`}
          >
            Snap it. Style it. Save it.
          </span>
        )}
      </span>
    </Link>
  );
}
