"use client";

import { useRef, useState } from "react";
import { Download, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import { speakerName } from "@/components/meeting/parts";
import {
  STATS,
  founderNumber,
  shapesFor,
  themeFor,
  type Badge,
  type Rarity,
} from "@/lib/profile/card";

export type CardData = {
  name: string;
  archetype: string;
  sector: string;
  stage: string;
  seed: string;
  number: string;
  rarity: Rarity;
  stats: Record<string, number>;
  signatureMove: string;
  kryptonite: string;
  favourite: string | null;
  toughest: string | null;
  badges: Badge[];
};

export { founderNumber };

const rarityRing: Record<Rarity, string> = {
  common: "rgba(255,255,255,0.25)",
  rare: "#7cc4ff",
  epic: "#c58bff",
  legendary: "#ffd166",
};

// Generative background drawn from the seed
function Pattern({ data }: Readonly<{ data: CardData }>) {
  const t = themeFor(data.archetype);
  return (
    <svg
      viewBox="0 0 100 140"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
      aria-hidden
    >
      <defs>
        <linearGradient id={`g-${data.seed}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.from} />
          <stop offset="1" stopColor={t.to} />
        </linearGradient>
      </defs>
      <rect width="100" height="140" fill={`url(#g-${data.seed})`} />
      {shapesFor(data.seed).map((s, i) =>
        s.k === "circle" ? (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={s.ring ? "none" : t.accent}
            stroke={t.accent}
            strokeWidth={s.ring ? 0.6 : 0}
            opacity={s.o}
          />
        ) : (
          <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={t.accent} strokeWidth={0.5} opacity={s.o} />
        ),
      )}
    </svg>
  );
}

function Front({ data }: Readonly<{ data: CardData }>) {
  const t = themeFor(data.archetype);
  const initials = data.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="absolute inset-0 flex flex-col p-5" style={{ color: t.ink }}>
      <div className="flex items-start justify-between text-[12px]">
        <span className="tabular opacity-80">#{data.number}</span>
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-medium capitalize"
          style={{ background: "rgba(255,255,255,0.14)", border: `1px solid ${rarityRing[data.rarity]}` }}
        >
          {data.rarity}
        </span>
      </div>
      <div className="mt-4 grid place-items-center">
        <div
          className="grid size-24 place-items-center rounded-full text-[34px] font-semibold"
          style={{ background: "rgba(255,255,255,0.12)", border: `2px solid ${t.accent}` }}
        >
          {initials || "F"}
        </div>
      </div>
      <p className="mt-4 text-center text-[22px] leading-tight font-semibold tracking-[-0.02em]">{data.name}</p>
      <p className="mt-0.5 text-center text-[14px]" style={{ color: t.accent }}>{data.archetype}</p>
      <p className="mt-1 text-center text-[12px] opacity-75">
        {[data.sector, data.stage].filter(Boolean).join(" · ")}
      </p>
      <ul className="mt-auto grid grid-cols-2 gap-x-4 gap-y-2 pt-4">
        {STATS.map(([k, label]) => (
          <li key={k} className="text-[11px]">
            <span className="flex justify-between opacity-85">
              {label}
              <span className="tabular font-medium">{data.stats[k] ?? "-"}</span>
            </span>
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/15">
              <span className="block h-full rounded-full" style={{ width: `${data.stats[k] ?? 0}%`, background: t.accent }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Back({ data }: Readonly<{ data: CardData }>) {
  const t = themeFor(data.archetype);
  const row = (label: string, value: string | null) =>
    value ? (
      <div>
        <dt className="text-[11px] tracking-[0.02em] opacity-60">{label}</dt>
        <dd className="mt-0.5 text-[13px] leading-snug">{value}</dd>
      </div>
    ) : null;
  return (
    <div className="absolute inset-0 flex flex-col gap-4 p-5" style={{ color: t.ink }}>
      <p className="text-[12px] opacity-70">Founder card, back</p>
      <dl className="grid gap-3">
        {row("Signature move", data.signatureMove)}
        {row("Kryptonite", data.kryptonite)}
        {row("Favourite seat", data.favourite ? speakerName(data.favourite) : "Not enough votes yet")}
        {row("Toughest seat", data.toughest ? speakerName(data.toughest) : "Not enough votes yet")}
      </dl>
      <div className="mt-auto">
        <p className="text-[11px] opacity-60">Badges</p>
        {data.badges.length ? (
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {data.badges.map((b) => (
              <li key={b.id} className="rounded-md px-2 py-0.5 text-[11px]" style={{ background: "rgba(255,255,255,0.14)" }}>
                {b.label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-[12px] opacity-75">Hold a board meeting to earn the first one.</p>
        )}
      </div>
    </div>
  );
}

// Draws one face to a canvas for the PNG download
function drawFace(data: CardData, back: boolean) {
  const W = 750;
  const H = 1050;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const t = themeFor(data.archetype);
  const k = W / 100;
  const grad = g.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, t.from);
  grad.addColorStop(1, t.to);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  for (const s of shapesFor(data.seed)) {
    g.globalAlpha = s.o;
    g.strokeStyle = t.accent;
    g.fillStyle = t.accent;
    if (s.k === "circle") {
      g.beginPath();
      g.arc(s.x * k, s.y * k, s.r * k, 0, Math.PI * 2);
      if (s.ring) {
        g.lineWidth = 0.6 * k;
        g.stroke();
      } else g.fill();
    } else {
      g.lineWidth = 0.5 * k;
      g.beginPath();
      g.moveTo(s.x1 * k, s.y1 * k);
      g.lineTo(s.x2 * k, s.y2 * k);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  g.strokeStyle = rarityRing[data.rarity];
  g.lineWidth = 8;
  g.strokeRect(4, 4, W - 8, H - 8);
  const font = (px: number, w = 400) => `${w} ${px}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  g.fillStyle = t.ink;
  g.textAlign = "left";
  if (!back) {
    g.font = font(26);
    g.fillText(`#${data.number}`, 48, 70);
    g.textAlign = "right";
    g.fillText(data.rarity.toUpperCase(), W - 48, 70);
    g.textAlign = "center";
    g.beginPath();
    g.arc(W / 2, 250, 100, 0, Math.PI * 2);
    g.fillStyle = "rgba(255,255,255,0.12)";
    g.fill();
    g.strokeStyle = t.accent;
    g.lineWidth = 5;
    g.stroke();
    g.fillStyle = t.ink;
    g.font = font(84, 600);
    g.fillText(data.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "F", W / 2, 280);
    g.font = font(52, 600);
    g.fillText(data.name.slice(0, 26), W / 2, 450);
    g.fillStyle = t.accent;
    g.font = font(34);
    g.fillText(data.archetype, W / 2, 505);
    g.fillStyle = t.ink;
    g.globalAlpha = 0.75;
    g.font = font(26);
    g.fillText([data.sector, data.stage].filter(Boolean).join(" · "), W / 2, 550);
    g.globalAlpha = 1;
    STATS.forEach(([key, label], i) => {
      const x = 60 + (i % 2) * 330;
      const y = 650 + Math.floor(i / 2) * 110;
      g.textAlign = "left";
      g.font = font(26);
      g.fillText(label, x, y);
      g.textAlign = "right";
      g.fillText(String(data.stats[key] ?? "-"), x + 270, y);
      g.fillStyle = "rgba(255,255,255,0.15)";
      g.fillRect(x, y + 14, 270, 10);
      g.fillStyle = t.accent;
      g.fillRect(x, y + 14, (270 * (data.stats[key] ?? 0)) / 100, 10);
      g.fillStyle = t.ink;
    });
  } else {
    const wrap = (text: string, x: number, y: number, max: number, lh: number) => {
      const words = text.split(" ");
      let line = "";
      for (const w of words) {
        if (g.measureText(`${line} ${w}`).width > max && line) {
          g.fillText(line, x, y);
          line = w;
          y += lh;
        } else line = line ? `${line} ${w}` : w;
      }
      g.fillText(line, x, y);
      return y + lh;
    };
    let y = 90;
    const item = (label: string, value: string) => {
      g.globalAlpha = 0.6;
      g.font = font(24);
      g.fillText(label, 48, y);
      g.globalAlpha = 1;
      g.font = font(30);
      y = wrap(value, 48, y + 40, W - 96, 38) + 30;
    };
    item("Signature move", data.signatureMove || "Not set");
    item("Kryptonite", data.kryptonite || "Not set");
    item("Favourite seat", data.favourite ? speakerName(data.favourite) : "Not enough votes yet");
    item("Toughest seat", data.toughest ? speakerName(data.toughest) : "Not enough votes yet");
    g.globalAlpha = 0.6;
    g.font = font(24);
    g.fillText("Badges", 48, y);
    g.globalAlpha = 1;
    g.font = font(28);
    wrap(data.badges.map((b) => b.label).join(", ") || "None yet", 48, y + 40, W - 96, 38);
  }
  return c;
}

// Flip card with a holographic tilt; click or the button flips it
export function TradingCard({ data }: Readonly<{ data: CardData }>) {
  const [back, setBack] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const holo = data.rarity !== "common";

  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    for (const v of ["--rx", "--ry"]) el.style.setProperty(v, "0deg");
  };

  const download = () => {
    const url = drawFace(data, back).toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `founder-card-${back ? "back" : "front"}.png`;
    a.click();
  };

  const face = "absolute inset-0 overflow-hidden rounded-[22px] [backface-visibility:hidden]";
  return (
    <div className="grid justify-items-center gap-5">
      <div className="[perspective:1100px]">
        <div
          ref={ref}
          onPointerMove={move}
          onPointerLeave={leave}
          className="relative aspect-[5/7] w-[min(320px,80vw)] transition-transform duration-150 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]"
        >
          <button
            type="button"
            aria-label={back ? "Show the front of the card" : "Show the back of the card"}
            onClick={() => setBack((b) => !b)}
            className={cn(
              "absolute inset-0 rounded-[22px] text-left shadow-[0_18px_50px_-20px_rgba(0,0,0,0.55)] transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none",
              back && "[transform:rotateY(180deg)]",
            )}
          >
            <span className={face} style={{ boxShadow: `inset 0 0 0 2px ${rarityRing[data.rarity]}` }}>
              <Pattern data={data} />
              <Front data={data} />
              {holo && (
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-0 mix-blend-color-dodge",
                    data.rarity === "rare" ? "opacity-30" : "opacity-55",
                  )}
                  style={{
                    background:
                      "radial-gradient(circle at var(--mx,30%) var(--my,20%), rgba(255,255,255,0.9), transparent 45%), linear-gradient(115deg, #ff5ea8 0%, #ffd166 25%, #5eead4 50%, #7c9bff 75%, #ff5ea8 100%)",
                    backgroundBlendMode: "overlay",
                  }}
                />
              )}
            </span>
            <span className={cn(face, "[transform:rotateY(180deg)]")} style={{ boxShadow: `inset 0 0 0 2px ${rarityRing[data.rarity]}` }}>
              <Pattern data={data} />
              <Back data={data} />
            </span>
          </button>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className={btn.light} onClick={() => setBack((b) => !b)}>
          <RotateCw className="size-4" aria-hidden />
          Flip
        </button>
        <button type="button" className={btn.dark} onClick={download}>
          <Download className="size-4" aria-hidden />
          Download PNG
        </button>
      </div>
    </div>
  );
}
