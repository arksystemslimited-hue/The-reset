import { pillars, type PillarId } from "@/lib/content";

const bearing: Record<PillarId, number> = { grow: 0, discover: 90, connect: 180, move: 270 };

function pt(r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)] as const;
}

function seg(center: number, rOut: number, rIn: number, half: number) {
  const [x1, y1] = pt(rOut, center - half);
  const [x2, y2] = pt(rOut, center + half);
  const [x3, y3] = pt(rIn, center + half);
  const [x4, y4] = pt(rIn, center - half);
  return `M${x1} ${y1} A${rOut} ${rOut} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${rIn} ${rIn} 0 0 0 ${x4} ${y4} Z`;
}

/** The homepage compass, with this pillar's quarter lit. Decorative. */
export default function PillarQuarter({ id, className = "" }: { id: PillarId; className?: string }) {
  return (
    <svg viewBox="-200 -200 400 400" className={className} aria-hidden>
      {pillars.map((p) => (
        <path
          key={p.id}
          d={seg(bearing[p.id], 196, 120, 41)}
          fill={p.colorVar}
          fillOpacity={p.id === id ? 1 : 0.16}
        />
      ))}
      <circle r={104} fill="none" stroke="var(--color-merlot)" strokeOpacity={0.15} />
    </svg>
  );
}
