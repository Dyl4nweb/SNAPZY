import React from "react";
import { Badge, Card } from "@/components/ui/card";
import { FeedbackForm } from "@/components/shared/feedback-dialog";

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      <Badge tone="pink">Feedback</Badge>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#222222] sm:text-4xl">
        Help us make SNAPZY better.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#85817D] sm:text-base">
        Share ideas for new photo strip templates, camera improvements, or bug
        reports. Every submission is emailed directly to our founder.
      </p>

      <Card className="mt-8 p-6 sm:p-8">
        <FeedbackForm />
      </Card>
    </div>
  );
}
