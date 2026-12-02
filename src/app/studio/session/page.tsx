import React, { Suspense } from "react";
import { SiteHeader } from "@/components/marketing/site-header";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import { Skeleton } from "@/components/ui/card";

export default function StudioSessionPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#222222]">
      <SiteHeader />
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-8">
            <Skeleton className="h-[620px] w-full rounded-3xl" />
          </div>
        }
      >
        <StudioWorkspace focusedSession />
      </Suspense>
    </div>
  );
}
