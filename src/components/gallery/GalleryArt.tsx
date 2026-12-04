import type { UniverseSlug } from "@/config/universes";
import { cn } from "@/lib/cn";

/**
 * Drawn illustrations for curated gallery designs — each universe has its
 * own visual language (garment silhouettes, building massing, jewellery
 * forms, room perspectives, interface wireframes). These are illustrations
 * of a curated brief, deliberately not presented as AI renders.
 */
type Props = {
  universe: UniverseSlug;
  category: string;
  palette: [string, string, string];
  title: string;
  className?: string;
};

function Fashion({ category, p }: { category: string; p: string[] }) {
  const [, a, b] = p;
  if (category === "sneakers" || category === "footwear")
    return (
      <g>
        <path d="M90 200c30-8 60-40 95-46 18-3 30 10 52 14 30 6 70 4 78 22 4 10-6 22-30 24H104c-16 0-26-8-14-14z" fill={a} opacity=".92" />
        <path d="M100 220h214" stroke={b} strokeWidth="5" strokeLinecap="round" />
        <path d="M186 160c10 14 30 22 52 22" stroke={b} strokeWidth="1.5" fill="none" opacity=".7" />
      </g>
    );
  if (category === "suit" || category === "jacket-or-coat")
    return (
      <g>
        <path d="M150 70l50-14 50 14 22 60-14 150H142l-14-150z" fill={a} opacity=".92" />
        <path d="M200 56v224M200 56l-22 60 22 40 22-40z" stroke={b} strokeWidth="1.5" fill="none" />
        <circle cx="200" cy="180" r="3" fill={b} />
        <circle cx="200" cy="205" r="3" fill={b} />
      </g>
    );
  if (category === "streetwear-set" || category === "full-outfit" || category === "shirt" || category === "trousers")
    return (
      <g>
        <path d="M140 64h120l26 70-30 8v40H144v-40l-30-8z" fill={a} opacity=".9" />
        <path d="M150 186h100l-8 104h-34l-8-70-8 70h-34z" fill={b} opacity=".75" />
      </g>
    );
  // gowns, dresses, bridal, traditional
  return (
    <g>
      <path d="M182 52h36l-4 50 74 196H112l74-196z" fill={a} opacity=".9" />
      <path d="M186 102c-20 60-50 120-74 196M214 102c20 60 50 120 74 196" stroke={b} strokeWidth="1.2" fill="none" opacity=".6" />
      <path d="M176 112h48" stroke={b} strokeWidth="2" />
    </g>
  );
}

function Architecture({ category, p }: { category: string; p: string[] }) {
  const [, a, b] = p;
  const ground = <path d="M30 250h340" stroke={a} strokeWidth="1" opacity=".5" />;
  if (category === "apartment-building" || category === "office-building")
    return (
      <g>
        {ground}
        <rect x="150" y="50" width="100" height="200" fill={a} opacity=".85" />
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x={i % 2 ? 142 : 158} y={62 + i * 23} width="100" height="9" fill={b} opacity=".55" />
        ))}
      </g>
    );
  if (category === "pavilion")
    return (
      <g>
        <path d="M70 120h260" stroke={a} strokeWidth="6" />
        {[110, 170, 230, 290].map((x) => (
          <path key={x} d={`M${x} 123v100`} stroke={a} strokeWidth="1.5" />
        ))}
        <rect x="120" y="150" width="160" height="73" fill={b} opacity=".18" />
        <path d="M40 226h320" stroke={b} strokeWidth="1" opacity=".6" />
        <path d="M60 238h280M90 248h220" stroke={b} strokeWidth=".8" opacity=".35" />
      </g>
    );
  if (category === "cultural-building")
    return (
      <g>
        {ground}
        <path d="M70 250c20-120 90-170 130-170s110 50 130 170z" fill={a} opacity=".85" />
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={`M${100 + i * 40} 250c4-60 30-120 ${60 - i * 8}-140`} stroke={b} strokeWidth="1" fill="none" opacity=".5" />
        ))}
      </g>
    );
  if (category === "residential-house" || category === "hotel-or-resort")
    return (
      <g>
        {ground}
        <rect x="90" y="150" width="220" height="100" fill={a} opacity=".85" />
        <rect x="160" y="185" width="80" height="65" fill={p[0]} opacity=".9" />
        <rect x="160" y="185" width="80" height="65" fill={b} opacity=".25" />
        <path d="M80 150h240" stroke={b} strokeWidth="3" />
        <rect x="120" y="105" width="110" height="45" fill={a} opacity=".6" />
      </g>
    );
  // villa, mansion, showroom, landscape: cantilevered stacks
  return (
    <g>
      {ground}
      <rect x="80" y="190" width="180" height="60" fill={a} opacity=".9" />
      <rect x="150" y="140" width="200" height="50" fill={a} opacity=".75" />
      <rect x="110" y="100" width="150" height="40" fill={a} opacity=".6" />
      <path d="M160 160h180M120 120h130M90 215h160" stroke={b} strokeWidth="2" opacity=".85" />
    </g>
  );
}

function Accessories({ category, p }: { category: string; p: string[] }) {
  const [, a, b] = p;
  if (category === "watch")
    return (
      <g>
        <rect x="178" y="40" width="44" height="220" rx="10" fill={a} opacity=".35" />
        <circle cx="200" cy="150" r="62" fill={p[0]} stroke={a} strokeWidth="8" />
        <circle cx="200" cy="150" r="50" fill={b} opacity=".5" />
        <path d="M200 150V112M200 150l26 14" stroke={a} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  if (category === "necklace")
    return (
      <g>
        <path d="M110 60c0 90 50 120 90 120s90-30 90-120" stroke={a} strokeWidth="3" fill="none" />
        <path d="M200 180l-34 22 34 60 34-60z" fill={a} />
        <path d="M200 192l-16 12 16 34 16-34z" fill={b} opacity=".85" />
      </g>
    );
  if (category === "handbag" || category === "wallet" || category === "belt")
    return (
      <g>
        <path d="M150 120c0-40 100-40 100 0" stroke={a} strokeWidth="6" fill="none" />
        <path d="M120 120h160l20 130H100z" fill={a} opacity=".9" />
        <path d="M140 120l-10 20h140l-10-20" fill={b} opacity=".35" />
        <rect x="190" y="150" width="20" height="14" rx="2" fill={b} />
      </g>
    );
  if (category === "sunglasses")
    return (
      <g>
        <path d="M80 130h240" stroke={a} strokeWidth="8" />
        <path d="M90 130h90c0 40-15 60-45 60s-45-20-45-60zM220 130h90c0 40-15 60-45 60s-45-20-45-60z" fill={a} opacity=".9" />
        <circle cx="110" cy="134" r="3" fill={b} />
        <circle cx="290" cy="134" r="3" fill={b} />
      </g>
    );
  if (category === "earrings")
    return (
      <g>
        {[150, 250].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="150" rx="34" ry="56" stroke={a} strokeWidth="4" fill="none" transform={`rotate(-18 ${x} 150)`} />
            <circle cx={x + 26} cy="108" r="6" fill={b} />
          </g>
        ))}
      </g>
    );
  // rings, bracelets, cufflinks, objects
  return (
    <g>
      <ellipse cx="200" cy="170" rx="80" ry="70" stroke={a} strokeWidth="16" fill="none" />
      <path d="M170 102l30-36 30 36-30 22z" fill={b} />
      <path d="M170 102l30 22 30-22" stroke={a} strokeWidth="1.5" fill="none" />
    </g>
  );
}

function Interior({ category, p }: { category: string; p: string[] }) {
  const [, a, b] = p;
  const room = (
    <g stroke={a} strokeWidth="1" fill="none" opacity=".55">
      <path d="M40 40l90 60h140l90-60M130 100v120M270 100v120M40 280l90-60h140l90 60" />
    </g>
  );
  if (category === "kitchen")
    return (
      <g>
        {room}
        <rect x="140" y="170" width="120" height="50" fill={a} opacity=".9" />
        <rect x="140" y="160" width="120" height="10" fill={b} />
        <rect x="140" y="105" width="120" height="30" fill={a} opacity=".4" />
      </g>
    );
  if (category === "bedroom" || category === "hotel-suite")
    return (
      <g>
        {room}
        <rect x="150" y="150" width="100" height="18" fill={a} opacity=".7" />
        <rect x="130" y="168" width="140" height="44" rx="4" fill={a} opacity=".9" />
        <rect x="150" y="176" width="40" height="14" rx="3" fill={b} opacity=".8" />
        <rect x="210" y="176" width="40" height="14" rx="3" fill={b} opacity=".8" />
      </g>
    );
  if (category === "dining-room" || category === "restaurant")
    return (
      <g>
        {room}
        <rect x="140" y="178" width="120" height="8" fill={b} />
        <path d="M150 186v30M250 186v30" stroke={b} strokeWidth="3" />
        {[150, 183, 216, 249].map((x) => (
          <rect key={x} x={x - 8} y="160" width="16" height="22" rx="3" fill={a} opacity=".85" />
        ))}
        <circle cx="200" cy="120" r="12" fill={b} opacity=".8" />
      </g>
    );
  if (category === "home-office" || category === "office")
    return (
      <g>
        {room}
        {[110, 130, 150].map((y) => (
          <path key={y} d={`M140 ${y}h120`} stroke={a} strokeWidth="5" opacity=".8" />
        ))}
        <rect x="150" y="180" width="100" height="8" fill={b} />
        <path d="M160 188v28M240 188v28" stroke={b} strokeWidth="3" />
      </g>
    );
  // living rooms and others: sofa
  return (
    <g>
      {room}
      <rect x="135" y="170" width="130" height="40" rx="6" fill={a} opacity=".92" />
      <rect x="135" y="150" width="130" height="26" rx="6" fill={a} opacity=".7" />
      <rect x="175" y="218" width="50" height="8" rx="4" fill={b} />
      <circle cx="285" cy="150" r="10" fill={b} opacity=".7" />
    </g>
  );
}

function Digital({ category, p }: { category: string; p: string[] }) {
  const [, a, b] = p;
  if (category === "mobile-app")
    return (
      <g>
        <rect x="150" y="40" width="100" height="220" rx="16" stroke={a} strokeWidth="2" fill="none" />
        <rect x="162" y="62" width="76" height="46" rx="4" fill={b} opacity=".8" />
        {[120, 142, 164, 186].map((y) => (
          <rect key={y} x="162" y={y} width="76" height="14" rx="3" fill={a} opacity=".35" />
        ))}
        <rect x="175" y="226" width="50" height="14" rx="7" fill={a} />
      </g>
    );
  if (category === "dashboard" || category === "internal-tool" || category === "saas-platform")
    return (
      <g>
        <rect x="60" y="50" width="280" height="200" rx="8" stroke={a} strokeWidth="1.5" fill="none" />
        <rect x="60" y="50" width="54" height="200" fill={a} opacity=".18" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={126 + i * 70} y="66" width="60" height="34" rx="4" fill={i === 0 ? b : a} opacity={i === 0 ? 0.85 : 0.3} />
        ))}
        <path d="M128 210c30-10 40-50 70-42s40-40 70-30 40-20 60-28" stroke={b} strokeWidth="2" fill="none" />
      </g>
    );
  if (category === "e-commerce-store")
    return (
      <g>
        <rect x="60" y="50" width="280" height="200" rx="8" stroke={a} strokeWidth="1.5" fill="none" />
        <path d="M60 76h280" stroke={a} strokeWidth="1" opacity=".5" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={80 + (i % 3) * 84} y={92 + Math.floor(i / 3) * 76} width="70" height="50" rx="4" fill={a} opacity=".3" />
            <rect x={80 + (i % 3) * 84} y={146 + Math.floor(i / 3) * 76} width="40" height="5" rx="2" fill={b} />
          </g>
        ))}
      </g>
    );
  if (category === "ai-product")
    return (
      <g>
        <circle cx="200" cy="150" r="70" stroke={a} strokeWidth="1.5" fill="none" strokeDasharray="3 6" />
        <circle cx="200" cy="150" r="24" fill={b} opacity=".85" />
        {[0, 72, 144, 216, 288].map((deg) => {
          const r = (deg * Math.PI) / 180;
          return (
            <g key={deg}>
              <path d={`M200 150L${200 + Math.cos(r) * 70} ${150 + Math.sin(r) * 70}`} stroke={a} strokeWidth="1" opacity=".6" />
              <circle cx={200 + Math.cos(r) * 70} cy={150 + Math.sin(r) * 70} r="6" fill={a} />
            </g>
          );
        })}
      </g>
    );
  // websites & landing pages
  return (
    <g>
      <rect x="60" y="50" width="280" height="200" rx="8" stroke={a} strokeWidth="1.5" fill="none" />
      <path d="M60 76h280" stroke={a} strokeWidth="1" opacity=".5" />
      <rect x="84" y="100" width="140" height="18" rx="3" fill={a} opacity=".9" />
      <rect x="84" y="126" width="100" height="8" rx="3" fill={a} opacity=".4" />
      <rect x="84" y="150" width="70" height="20" rx="10" fill={b} />
      <circle cx="270" cy="150" r="44" fill={b} opacity=".3" />
    </g>
  );
}

export function GalleryArt({ universe, category, palette, title, className }: Props) {
  const p = palette;
  const id = `g-${universe}-${category}-${palette.join("").replace(/#/g, "")}`;
  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={`Illustration: ${title}`}
      className={cn("block h-full w-full", className)}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={id} cx="50%" cy="45%" r="75%">
          <stop offset="0%" stopColor={p[1]} stopOpacity=".16" />
          <stop offset="70%" stopColor={p[0]} stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={p[0]} />
      <rect width="400" height="300" fill={`url(#${id})`} />
      {universe === "fashion" && <Fashion category={category} p={p} />}
      {universe === "architecture" && <Architecture category={category} p={p} />}
      {universe === "accessories" && <Accessories category={category} p={p} />}
      {universe === "interior" && <Interior category={category} p={p} />}
      {universe === "digital" && <Digital category={category} p={p} />}
    </svg>
  );
}
