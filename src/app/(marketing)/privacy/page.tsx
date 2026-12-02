import React from "react";
import { Badge } from "@/components/ui/card";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <Badge tone="default">Legal</Badge>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#222222]">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-[#85817D]">
        Last updated: December 1, 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#222222]">
        <section>
          <h2 className="text-lg font-bold">1. Camera & Photo Privacy</h2>
          <p className="mt-2 text-[#85817D]">
            SNAPZY only activates your webcam or mobile camera when you
            explicitly trigger camera access inside the Photo Booth Studio. We
            never record background video or automatically upload raw camera
            frames. All photo capture, filtering, and strip composition happen
            locally in your browser using HTML Canvas.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold">2. Saved Creations</h2>
          <p className="mt-2 text-[#85817D]">
            Your finished photo strip or collage is uploaded to Convex File
            Storage only when you explicitly click &ldquo;Save to My Creations.&rdquo;
            Saved creations are private to your authenticated account and can be
            renamed or permanently deleted by you at any time.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold">3. Account & Subscription Data</h2>
          <p className="mt-2 text-[#85817D]">
            We store your email address, display name, preferred booth style,
            session metadata, and trial/subscription timestamps to provide
            authentication, enforce plan limits, and manage your 7-day Pro
            trial.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold">4. Stream Cleanup</h2>
          <p className="mt-2 text-[#85817D]">
            When you end a photo booth session or navigate away from the Studio,
            SNAPZY stops all active MediaStream camera tracks immediately.
          </p>
        </section>
      </div>
    </div>
  );
}
