import React from "react";
import Link from "next/link";
import { Camera, Heart, Shield, Sparkles } from "lucide-react";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Badge tone="pink">About SNAPZY</Badge>
      <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#222222] sm:text-5xl">
        A playful creative photo booth studio that lives right in your browser.
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-[#85817D]">
        We built SNAPZY because classic four-pose photo booth strips bring people
        together — whether you are celebrating a birthday with friends over a
        laptop webcam, documenting a weekend trip on your phone, or capturing a
        quiet solo moment.
      </p>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <Card className="p-6">
          <Camera className="h-6 w-6 text-[#222222]" />
          <h2 className="mt-4 text-lg font-bold">Instant & Accessible</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#85817D]">
            No hardware booth, no downloads, and no complicated editing timelines.
            Just open your browser camera and strike a pose.
          </p>
        </Card>
        <Card className="p-6">
          <Shield className="h-6 w-6 text-[#222222]" />
          <h2 className="mt-4 text-lg font-bold">Privacy by Architecture</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#85817D]">
            Your camera never activates without your explicit action, raw frames
            are processed locally on your device, and only finished strips you
            explicitly save go to your private gallery.
          </p>
        </Card>
        <Card className="p-6">
          <Heart className="h-6 w-6 text-[#D65A7E]" />
          <h2 className="mt-4 text-lg font-bold">Made for Keepsakes</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#85817D]">
            From 35mm film negatives to Polaroid frames and pastel stickers,
            every layout is designed to feel tactile and collectible.
          </p>
        </Card>
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#E5E0D8] bg-[#F1EEEA] p-8">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#85817D] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#E9AFC0]" />
            Snap it. Style it. Save it.
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#222222]">
            Ready to take your first strip?
          </h2>
        </div>
        <div className="flex gap-3">
          <Link href="/studio">
            <Button>Open Studio</Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline">Contact Us</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
