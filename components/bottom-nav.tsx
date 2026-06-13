"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesColumnIncreasing, CircleDot } from "lucide-react";

const items = [
  {
    href: "/",
    label: "今日记录",
    icon: CircleDot
  },
  {
    href: "/trends",
    label: "趋势图表",
    icon: ChartNoAxesColumnIncreasing
  }
];

export function BottomNav() {
  const pathname = usePathname() ?? "/";

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line/80 bg-white/92 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 shadow-[0_-10px_30px_rgba(35,48,47,0.06)] backdrop-blur">
      <div className="mx-auto grid max-w-3xl grid-cols-2 gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition ${
                active
                  ? "bg-mist text-leaf"
                  : "text-ink/58 hover:bg-mist/70 hover:text-ink"
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
