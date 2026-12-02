import React from "react";
import { Badge } from "@/components/ui/card";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <Badge tone="default">Legal</Badge>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#222222]">
        Terms of Service
      </h1>
      <p className="mt-3 text-sm text-[#85817D]">
        Last updated: December 1, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#222222]">
        <section>
          <h2 className="text-lg font-bold">1. Service Overview</h2>
          <p className="mt-2 text-[#85817D]">
            SNAPZY provides an online browser-based photo booth studio, design
            editor, template library, and cloud gallery for personal and creative
            use.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold">2. 7-Day Free Pro Trial</h2>
          <p className="mt-2 text-[#85817D]">
            New accounts receive a 7-day free trial of SNAPZY Pro without
            requiring a payment method. At the end of the trial period, accounts
            automatically transition to the Free plan with no automatic charges.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold">3. User Content</h2>
          <p className="mt-2 text-[#85817D]">
            You retain full ownership of all photos and compositions you capture
            and save in SNAPZY. You are responsible for ensuring your use of the
            platform complies with applicable laws and respects the privacy of
            anyone photographed.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold">4. Acceptable Use</h2>
          <p className="mt-2 text-[#85817D]">
            Do not attempt to bypass server-side subscription limits, upload
            malicious files, or interfere with other users&apos; accounts. Accounts
            violating these terms may be suspended.
          </p>
        </section>
      </div>
    </div>
  );
}
