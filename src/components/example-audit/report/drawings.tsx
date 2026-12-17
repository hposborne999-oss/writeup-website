// The example report's two drawings, made for it and drawn in code: an
// isometric block of an invented town with the subject building picked out
// (the cover), and an invented street plan (the location section). No
// photographs, maps or image files, so nothing real can be in them.

const U = 15;
const C = Math.cos(Math.PI / 6);
const S = 0.5;
type P3 = [number, number, number];
/** Grid to screen. x runs down to the right, y down to the left, z up. */
const at = ([x, y, z]: P3) => `${((x - y) * C * U).toFixed(1)},${((x + y) * S * U - z * U).toFixed(1)}`;
const face = (...p: P3[]) => `M${p.map(at).join("L")}Z`;

interface Tone { top: string; left: string; right: string; glass: string }
const TOWN: Tone = { top: "#1d4a50", left: "#143a40", right: "#0f2f35", glass: "#0a2226" };
const SUBJECT: Tone = { top: "#e3efec", left: "#a9cdc8", right: "#5fa09c", glass: "#0a2226" };

/** A box standing on the ground at (x, y), w by d by h, with rows of windows
 *  on the two sides that face the viewer. */
function Box({ x, y, w, d, h, tone, floors = 0, bays = [0, 0], z = 0 }: { x: number; y: number; w: number; d: number; h: number; tone: Tone; floors?: number; bays?: [number, number]; z?: number }) {
  const t = z + h;
  const glass: string[] = [];
  const storey = floors ? h / floors : 0;
  for (let f = 0; f < floors; f++) {
    const lo = z + storey * f + storey * 0.28, hi = z + storey * f + storey * 0.76;
    const a = w / (bays[0] || 1), b = d / (bays[1] || 1);
    for (let i = 0; i < bays[0]; i++) {
      const l = x + a * i + a * 0.25, r = x + a * i + a * 0.75;
      glass.push(face([l, y + d, lo], [r, y + d, lo], [r, y + d, hi], [l, y + d, hi]));
    }
    for (let i = 0; i < bays[1]; i++) {
      const l = y + b * i + b * 0.25, r = y + b * i + b * 0.75;
      glass.push(face([x + w, l, lo], [x + w, r, lo], [x + w, r, hi], [x + w, l, hi]));
    }
  }
  return (
    <g>
      <path d={face([x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t])} fill={tone.top} />
      <path d={face([x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t])} fill={tone.left} />
      <path d={face([x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t])} fill={tone.right} />
      {glass.length > 0 && <path d={glass.join("")} fill={tone.glass} fillOpacity={tone === SUBJECT ? 0.82 : 0.6} />}
    </g>
  );
}

export function CoverDrawing() {
  // Back to front, so nearer buildings cover the ones behind them.
  const back: [number, number, number, number, number, number, [number, number]][] = [
    [-13, -13, 5, 4, 4, 2, [3, 2]], [-6, -13, 4, 4, 7, 4, [3, 3]], [0, -13, 5, 4, 5, 3, [3, 3]], [7, -13, 5, 4, 3, 2, [3, 2]],
    [-13, -7, 5, 5, 6, 3, [3, 3]], [-13, 0, 5, 4, 3, 2, [3, 2]], [-13, 6, 5, 5, 5, 3, [3, 3]],
    [8, -7, 4, 5, 5, 3, [2, 3]], [13.5, -13, 4, 5, 6, 3, [2, 3]], [13.5, -6, 4, 4, 3, 2, [2, 2]],
  ];
  const front: [number, number, number, number, number, number, [number, number]][] = [
    [8, 0, 4, 5, 2.6, 1, [2, 3]], [-6, 8, 5, 4, 2.6, 1, [3, 2]], [1, 8, 5, 4, 3.4, 2, [3, 2]], [-13, 13, 5, 4, 2.4, 1, [3, 2]],
    [8, 8, 4, 4, 2.4, 1, [2, 2]], [13.5, 0, 4, 5, 2.4, 1, [2, 3]],
  ];
  const spaces: string[] = [];
  for (let i = 0; i <= 11; i++) {
    const x = -5.7 + i * 0.98;
    spaces.push(`M${at([x, -6.6, 0])}L${at([x, -5.1, 0])}`, `M${at([x, -3.9, 0])}L${at([x, -2.5, 0])}`);
  }
  return (
    <svg viewBox="-320 -275 640 520" className="kr-cover-art" aria-hidden preserveAspectRatio="xMidYMid slice">
      {/* Streets, as gaps between plots of slightly lighter ground */}
      {([[-14, -14, 7, 33], [-6.5, -14, 13, 6], [-6.5, -7, 13, 13.5], [-6.5, 7.5, 13, 11.5], [7.5, -14, 5, 33], [13, -14, 5, 33]] as const).map(([x, y, w, d], i) => (
        <path key={i} d={face([x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0])} fill="#0e2c31" />
      ))}
      {back.map(([x, y, w, d, h, f, b], i) => <Box key={i} x={x} y={y} w={w} d={d} h={h} floors={f} bays={b} tone={TOWN} />)}
      {/* The subject: yard and car park behind, the old exchange in front */}
      <path d={spaces.join("")} stroke="#5fa09c" strokeWidth={0.9} fill="none" />
      <Box x={-5.5} y={-1.6} w={11} d={7} h={5.4} floors={3} bays={[7, 4]} tone={SUBJECT} />
      <Box x={-5.5} y={-1.6} w={11} d={7} h={0.35} z={5.4} tone={{ ...SUBJECT, left: "#c6dedb", right: "#7bb3af" }} />
      <Box x={-3.6} y={0.2} w={3} d={2.6} h={1.2} z={5.75} tone={SUBJECT} />
      {/* Unit E: the mast */}
      <path d={`M${at([3.4, 1, 5.75])}L${at([3.4, 1, 10.4])}M${at([2.7, 1, 9.4])}L${at([4.1, 1, 9.4])}M${at([2.9, 1, 8.6])}L${at([3.9, 1, 8.6])}`} stroke="#e3efec" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      {front.map(([x, y, w, d, h, f, b], i) => <Box key={i} x={x} y={y} w={w} d={d} h={h} floors={f} bays={b} tone={TOWN} />)}
    </svg>
  );
}

export function StreetPlan() {
  const road = { stroke: "#fff", strokeLinecap: "butt" as const, fill: "none" };
  const label = { fontSize: 11, fill: "#475569", fontFamily: "inherit" };
  const blocks: [number, number, number, number][] = [
    [0, 0, 118, 70], [140, 0, 128, 70], [290, 0, 138, 70], [450, 0, 150, 70],
    [0, 92, 118, 88], [290, 92, 138, 88], [450, 92, 150, 88],
    [0, 206, 118, 74], [140, 206, 128, 74], [290, 206, 138, 74], [450, 206, 150, 74],
  ];
  return (
    <svg viewBox="0 0 600 280" className="kr-plan" role="img" aria-label="Street plan of the invented town centre, with Kestrel House marked on the corner of Mercer Street and Kestrel Lane">
      <rect width={600} height={280} fill="#f4f8f7" />
      {blocks.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="#dde9e7" />)}
      <path d="M0 193H600" strokeWidth={26} {...road} />
      <rect x={140} y={92} width={128} height={46} fill="#eef5f3" stroke="#2c7a7b" strokeWidth={1} strokeDasharray="3 3" />
      <rect x={140} y={138} width={128} height={42} fill="#2c7a7b" />
      <text x={204} y={163} textAnchor="middle" fontSize={12} fontWeight={600} fill="#fff">Kestrel House</text>
      <text x={204} y={119} textAnchor="middle" {...label}>Yard and car park</text>
      <text x={350} y={197} textAnchor="middle" {...label}>Mercer Street</text>
      <text x={350} y={85} textAnchor="middle" {...label}>Halberd Street</text>
      <text transform="translate(283 137) rotate(-90)" textAnchor="middle" {...label}>Kestrel Lane</text>
      <text transform="translate(133 137) rotate(-90)" textAnchor="middle" {...label}>Tanners Row</text>
      <text transform="translate(443 137) rotate(-90)" textAnchor="middle" {...label}>Pelham Parade</text>
      <g transform="translate(572 30)"><path d="M0 14V-12M-5 -5L0 -13L5 -5" stroke="#0a2226" strokeWidth={1.5} fill="none" /><text y={26} textAnchor="middle" fontSize={10} fill="#0a2226">N</text></g>
    </svg>
  );
}
