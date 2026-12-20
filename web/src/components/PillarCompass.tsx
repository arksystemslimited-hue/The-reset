"use client";

import { useEffect, useRef, useState } from "react";
import { pillars, sentence, type PillarId } from "@/lib/content";
import { ButtonLink, TextLink } from "./ui";

/*
 * The four pillars as a compass. Each pillar holds one quarter of the ring;
 * choosing one moves the clay marker round the bezel to it and opens it below.
 * Grow sits at north, then Discover, Connect and Move clockwise.
 */

const R_OUT = 176;
const R_IN = 112;
const R_LABEL = 144;
const HALF = 41; // degrees either side of each pillar's bearing (8° gaps between quarters)

const bearing: Record<PillarId, number> = { grow: 0, discover: 90, connect: 180, move: 270 };

function pt(r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)] as const;
}

function segmentPath(center: number) {
  const [x1, y1] = pt(R_OUT, center - HALF);
  const [x2, y2] = pt(R_OUT, center + HALF);
  const [x3, y3] = pt(R_IN, center + HALF);
  const [x4, y4] = pt(R_IN, center - HALF);
  return `M${x1} ${y1} A${R_OUT} ${R_OUT} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${R_IN} ${R_IN} 0 0 0 ${x4} ${y4} Z`;
}

/** Arc for the label. The bottom quarter runs anticlockwise so its word reads upright. */
function labelPath(center: number) {
  const flip = center === 180;
  const from = flip ? center + HALF : center - HALF;
  const to = flip ? center - HALF : center + HALF;
  const [x1, y1] = pt(R_LABEL, from);
  const [x2, y2] = pt(R_LABEL, to);
  return `M${x1} ${y1} A${R_LABEL} ${R_LABEL} 0 0 ${flip ? 0 : 1} ${x2} ${y2}`;
}

const ticks = Array.from({ length: 72 }, (_, i) => i * 5);

export default function PillarCompass() {
  const [active, setActive] = useState<PillarId>("grow");
  // Cumulative rotation so the marker always takes the short way round.
  const [angle, setAngle] = useState(-120);
  const angleRef = useRef(-120);

  // The one orchestrated moment on the page: the marker swings round to north on load.
  useEffect(() => {
    const t = setTimeout(() => {
      angleRef.current = 0;
      setAngle(0);
    }, 250);
    return () => clearTimeout(t);
  }, []);

  function choose(id: PillarId) {
    setActive(id);
    const target = bearing[id];
    const current = angleRef.current;
    let delta = (((target - current) % 360) + 540) % 360 - 180;
    if (delta === -180) delta = 180;
    angleRef.current = current + delta;
    setAngle(current + delta);
  }

  const p = pillars.find((x) => x.id === active)!;

  return (
    <div>
      <div className="relative mx-auto aspect-square w-full max-w-[30rem]">
        <svg viewBox="-210 -210 420 420" className="absolute inset-0 h-full w-full overflow-visible" role="group" aria-label="The four pillars">
          <defs>
            {pillars.map((x) => (
              <path key={x.id} id={`label-${x.id}`} d={labelPath(bearing[x.id])} fill="none" />
            ))}
          </defs>

          {/* bezel */}
          {ticks.map((t) => {
            const major = t % 90 === 0;
            const [x1, y1] = pt(major ? 186 : 189, t);
            const [x2, y2] = pt(196, t);
            return (
              <line
                key={t}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--color-merlot)"
                strokeOpacity={major ? 0.55 : 0.2}
                strokeWidth={major ? 1.6 : 1}
              />
            );
          })}

          {pillars.map((x) => {
            const on = x.id === active;
            return (
              <g
                key={x.id}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={sentence(x.name)}
                className="cursor-pointer outline-none [&:focus-visible>path:first-child]:stroke-clay"
                onClick={() => choose(x.id)}
                onMouseEnter={() => choose(x.id)}
                onFocus={() => choose(x.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    choose(x.id);
                  }
                }}
              >
                <path
                  d={segmentPath(bearing[x.id])}
                  fill={x.colorVar}
                  fillOpacity={on ? 1 : 0.32}
                  stroke="transparent"
                  strokeWidth={3}
                  style={{ transition: "fill-opacity 500ms var(--ease-breath)" }}
                />
                <text
                  className="font-serif"
                  fontSize={21}
                  fontWeight={500}
                  letterSpacing={0.5}
                  fill={on ? x.inkOnColor : "var(--color-merlot)"}
                  style={{ transition: "fill 500ms var(--ease-breath)" }}
                  dominantBaseline="central"
                >
                  <textPath href={`#label-${x.id}`} startOffset="50%" textAnchor="middle">
                    {sentence(x.name)}
                  </textPath>
                </text>
              </g>
            );
          })}

          {/* centre */}
          <circle r={98} fill="var(--color-ivory)" stroke="var(--color-merlot)" strokeOpacity={0.15} />

          {/* marker */}
          <g
            style={{
              transform: `rotate(${angle}deg)`,
              transformBox: "view-box",
              transformOrigin: "center",
              transition: "transform 1100ms var(--ease-breath)",
            }}
            aria-hidden
          >
            <path d="M0 -183 L-8 -203 L8 -203 Z" fill="var(--color-clay)" />
          </g>
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-merlot">
          <span className="brand-mark block h-12 w-11 sm:h-14 sm:w-12" aria-hidden />
          <span className="mt-1 font-serif text-2xl sm:text-3xl" aria-live="polite">
            {sentence(p.name)}
          </span>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-[30rem] text-center">
        <p className="font-serif text-[1.45rem] leading-snug text-merlot">{p.invitation}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-charcoal-soft">{p.meaning}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <ButtonLink href={`/${p.id}`} tone="merlot">
            Explore {sentence(p.name)}
          </ButtonLink>
          <TextLink href={p.links[0].href} className="text-[15px]">
            {p.links[0].label}
          </TextLink>
        </div>
      </div>
    </div>
  );
}
