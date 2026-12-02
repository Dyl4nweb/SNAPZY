import React, { type ReactNode } from "react";
import Link from "next/link";
import { SnapzyLogo } from "@/components/shared/snapzy-logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#FAF8F5] px-4 py-8 studio-grid-bg sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <SnapzyLogo />
        <Link
          href="/studio"
          className="text-xs font-semibold text-[#85817D] transition hover:text-[#222222]"
        >
          Try Studio →
        </Link>
      </div>

      <main className="mx-auto my-8 w-full max-w-md">{children}</main>

      <footer className="mx-auto flex w-full max-w-md items-center justify-between text-xs text-[#85817D]">
        <span>© 2026 SNAPZY</span>
        <div className="flex gap-4">
          <Link href="/privacy" className="hover:text-[#222222]">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[#222222]">
            Terms
          </Link>
        </div>
      </footer>
    </div>
  );
}
