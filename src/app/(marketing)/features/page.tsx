import React from "react";
import Link from "next/link";
import {
  Camera,
  Download,
  Frame,
  Images,
  Lock,
  Palette,
  Sliders,
  Sparkles,
  Sticker,
  Timer,
} from "lucide-react";
import { Badge, Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const GROUPS = [
  {
    title: "Capture & Camera Control",
    items: [
      {
        icon: Camera,
        name: "Desktop & Mobile Camera Switching",
        detail:
          "Enumerate available webcams, laptops, and mobile front/rear cameras using the native browser MediaDevices API.",
      },
      {
        icon: Timer,
        name: "Configurable Countdown Timer",
        detail:
          "Choose 3s, 5s, 10s, or zero-delay capture with clear visual countdown animations between poses.",
      },
      {
        icon: Images,
        name: "Multi-Pose Burst Sessions",
        detail:
          "Capture single portraits, 3-photo strips, 4-photo strips, or 6-photo collages — then retake or reorder any shot.",
      },
    ],
  },
  {
    title: "Design Studio & Canvas Export",
    items: [
      {
        icon: Frame,
        name: "7+ Photo Strip & Collage Layouts",
        detail:
          "Classic vertical strips, two-column collages, square grids, Polaroid frames, minimalist cards, and 35mm film strips.",
      },
      {
        icon: Sliders,
        name: "Real-Time Filters & Adjustments",
        detail:
          "Apply Original, B&W, Vintage, Warm, Cool, Soft, Retro, or Sepia plus Brightness, Contrast, Saturation, and Blur.",
      },
      {
        icon: Palette,
        name: "Borders, Backgrounds & Spacing",
        detail:
          "Customize background hues, border colors, thickness, corner radius, spacing, and strip captions.",
      },
      {
        icon: Sticker,
        name: "Interactive Stickers & Labels",
        detail:
          "Place, move, resize, and remove hearts, stars, flowers, sparkles, and custom text stickers directly on your composition.",
      },
      {
        icon: Download,
        name: "Crisp PNG & JPG Canvas Exports",
        detail:
          "Every filter, frame, and sticker renders straight to high-resolution HTML Canvas for instant local download.",
      },
    ],
  },
  {
    title: "Privacy-First Cloud Gallery",
    items: [
      {
        icon: Lock,
        name: "Local Processing by Default",
        detail:
          "Raw webcam frames stay in your browser memory. Files only upload to Convex File Storage when you click Save to My Creations.",
      },
      {
        icon: Sparkles,
        name: "Automatic 7-Day Pro Trial",
        detail:
          "Every new account starts with 7 days of SNAPZY Pro — no card required and zero automatic billing.",
      },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <Badge tone="pink">Features</Badge>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#222222] sm:text-5xl">
          Everything you need for a studio-grade browser photo booth.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#85817D] sm:text-lg">
          SNAPZY combines real browser camera capture, HTML Canvas rendering, and
          private cloud storage so every pose looks crisp and intentional.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/studio">
            <Button size="lg">Launch Studio</Button>
          </Link>
          <Link href="/sign-up">
            <Button size="lg" variant="secondary">
              Start 7-Day Free Trial
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-16 space-y-14">
        {GROUPS.map((group) => (
          <section key={group.title}>
            <h2 className="text-2xl font-bold text-[#222222]">{group.title}</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.name} className="p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F1EEEA] text-[#222222]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#222222]">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#85817D]">
                      {item.detail}
                    </p>
                  </Card>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
