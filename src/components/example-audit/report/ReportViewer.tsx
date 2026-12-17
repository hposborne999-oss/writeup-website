"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import type { ExampleIssue } from "../ExampleAudit";
import "./report-view.css";

/**
 * The app's report view, for the example audit: the report beside the
 * findings, with the chosen finding's passage outlined where it stands and a
 * card docked along the bottom.
 *
 * Copied from the app's components/report/ReportViewer.tsx and Glass.tsx (app
 * main, 17 Dec 2026): the outline's shape, colours and dimming, the card, the
 * hover tip, where a passage is scrolled to, and the keys (up/down or j/k step
 * through the findings, Escape closes the card).
 *
 * It is the read-only view, which is what a free account gets: the card shows
 * the suggested wording to copy, with no Apply, editing or download.
 *
 * Differences from the app: the report is part of the page rather than an
 * uploaded file, so passages are marked in it (data-f, see KestrelReport.tsx)
 * instead of being searched for.
 */

interface Rect { left: number; top: number; width: number; height: number }
const COLOUR: Record<string, string> = { critical: "#ef4444", warning: "#f59e0b", suggestion: "#3b82f6" };
const LABEL: Record<string, string> = { critical: "Critical", warning: "Warning", suggestion: "Suggestion" };
const same = (a: string, b: string) => a.replace(/\s+/g, " ").trim() === b.replace(/\s+/g, " ").trim();
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The app's outline: follows the lines of the passage, with lines that sit
 *  apart each given their own shape. */
function lensPath(lines: Rect[], padX = 4, padY = 2): string {
  const rows = [...lines].sort((a, b) => a.top - b.top).map((r) => ({ l: r.left - padX, r: r.left + r.width + padX, t: r.top - padY, b: r.top + r.height + padY }));
  if (!rows.length) return "";
  const groups = [[rows[0]]];
  for (let i = 1; i < rows.length; i++) {
    const prev = rows[i - 1], row = rows[i];
    if (row.t - prev.b > Math.max(6, Math.min(prev.b - prev.t, row.b - row.t) * 0.9)) groups.push([row]);
    else groups[groups.length - 1].push(row);
  }
  return groups.map((g) => {
    for (let i = 0; i < g.length - 1; i++) {
      const mid = (g[i].b + g[i + 1].t) / 2;
      g[i].b = mid;
      g[i + 1].t = mid;
    }
    const pts: [number, number][] = [];
    for (const row of g) pts.push([row.r, row.t], [row.r, row.b]);
    for (const row of [...g].reverse()) pts.push([row.l, row.b], [row.l, row.t]);
    return "M" + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L") + "Z";
  }).join(" ");
}

/** The passage's lines, measured from the top of the report. Pieces on the
 *  same line (bold words, the cells of a table row) are joined into one. */
function linesOf(content: HTMLElement, id: string): Rect[] {
  const base = content.getBoundingClientRect();
  const lines: Rect[] = [];
  for (const el of content.querySelectorAll(`[data-f="${id}"]`)) {
    const range = document.createRange();
    range.selectNodeContents(el);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const next = { left: r.left - base.left, top: r.top - base.top, width: r.width, height: r.height };
      const on = lines.find((l) => Math.min(l.top + l.height, next.top + next.height) - Math.max(l.top, next.top) > Math.min(l.height, next.height) * 0.5);
      if (!on) { lines.push(next); continue; }
      const right = Math.max(on.left + on.width, next.left + next.width), bottom = Math.max(on.top + on.height, next.top + next.height);
      on.left = Math.min(on.left, next.left);
      on.top = Math.min(on.top, next.top);
      on.width = right - on.left;
      on.height = bottom - on.top;
    }
  }
  return lines;
}

const Arrow = ({ up }: { up?: boolean }) => (
  <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={up ? { transform: "rotate(180deg)" } : undefined} aria-hidden><path d="m6 9 6 6 6-6" /></svg>
);

export function ReportViewer({ children, issues, ordered, selected, onSelect, onBack }: {
  /** The report itself, with its passages marked data-f="<finding id>". */
  children: ReactNode;
  issues: ExampleIssue[];
  /** The findings as the list shows them, for stepping. */
  ordered: ExampleIssue[];
  selected: string | null;
  onSelect: (id: string) => void;
  /** Back to the findings, where only one of the two fits on the screen. */
  onBack: () => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const group = useRef<SVGGElement>(null);
  const scrolledFor = useRef<string | null>(null);
  const raf = useRef(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  // The card closed by Escape or a click elsewhere; choosing a finding opens it.
  const [closedFor, setClosedFor] = useState<string | null>(null);
  const [lines, setLines] = useState<Rect[]>([]);
  const [scrollTop, setScrollTop] = useState(0);
  const [hover, setHover] = useState<{ id: string; lines: Rect[]; x: number; y: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const issue = selected ? issues.find((i) => i.id === selected) ?? null : null;
  const open = !!issue && closedFor !== issue.id && size.h > 0;
  const position = issue ? ordered.findIndex((i) => i.id === issue.id) : -1;

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      // The text has moved, so the passage is put back in view at once.
      scrolledFor.current = null;
      setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    // Once the fonts are in, lines can break differently: measure again.
    let live = true;
    document.fonts?.ready.then(() => { if (live) setSize((s) => ({ ...s })); });
    return () => { live = false; ro.disconnect(); };
  }, []);

  // Choosing a finding (again) opens its card.
  const [last, setLast] = useState(selected);
  if (last !== selected) { setLast(selected); setClosedFor(null); setCopied(false); }

  const resized = useRef(size);
  useLayoutEffect(() => {
    const el = scroller.current, doc = content.current;
    if (!el || !doc || !open || !selected) return;
    const found = linesOf(doc, selected);
    setLines(found);
    setScrollTop(el.scrollTop);
    const jump = resized.current !== size;
    resized.current = size;
    if (!found.length || scrolledFor.current === selected) return;
    scrolledFor.current = selected;
    const top = Math.min(...found.map((l) => l.top)), bottom = Math.max(...found.map((l) => l.top + l.height));
    // A little above the middle, clear of the card along the bottom.
    const to = bottom - top > el.clientHeight * 0.45 ? top - 24 : (top + bottom) / 2 - el.clientHeight * 0.36;
    el.scrollTo({ top: Math.max(0, to), behavior: jump || reducedMotion() ? "auto" : "smooth" });
  }, [selected, open, size]);

  const step = useCallback((dir: 1 | -1) => {
    if (!ordered.length) return;
    const next = position < 0 ? (dir > 0 ? 0 : ordered.length - 1) : Math.max(0, Math.min(ordered.length - 1, position + dir));
    onSelect(ordered[next].id);
  }, [ordered, position, onSelect]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") { if (open) { e.preventDefault(); setClosedFor(selected); } }
    else if (e.key === "ArrowDown" || e.key === "j") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); step(-1); }
  };

  const passageAt = (target: EventTarget) => (target as HTMLElement).closest?.("[data-f]")?.getAttribute("data-f") ?? null;
  const onMove = (e: MouseEvent) => {
    const { clientX, clientY, target } = e;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const doc = content.current;
      const id = doc ? passageAt(target) : null;
      if (!doc || !id) { setHover(null); return; }
      const c = doc.getBoundingClientRect();
      setHover({ id, lines: linesOf(doc, id), x: clientX - c.left, y: clientY - c.top });
    });
  };
  const leave = () => { cancelAnimationFrame(raf.current); setHover(null); };
  const onClick = (e: MouseEvent) => {
    if (window.getSelection()?.toString()) return; // selecting text, not choosing a passage
    const id = passageAt(e.target);
    setHover(null);
    if (id) { setClosedFor(null); onSelect(id); } else if (selected) setClosedFor(selected);
  };

  const hovered = hover ? issues.find((i) => i.id === hover.id) : null;
  const hoverNo = hover ? ordered.findIndex((i) => i.id === hover.id) + 1 : 0;
  const shape = open ? lensPath(lines) : "";
  const wording = issue && !same(issue.original, issue.corrected) ? issue.corrected : "";
  const copy = () => { navigator.clipboard?.writeText(wording).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }, () => {}); };

  return (
    <div className="rv-root" onKeyDown={onKey}>
      <div className="rv-back"><button type="button" onClick={onBack}>Back to the findings</button></div>
      <div className="rv-pane">
        <div ref={scroller} className="rv-scroller" tabIndex={0} role="region" aria-label="The report. Use the up and down arrows to step through the findings." onScroll={(e) => group.current?.setAttribute("transform", `translate(0,${-e.currentTarget.scrollTop})`)}>
          <div ref={content} className="rv-content" onMouseMove={onMove} onMouseLeave={leave} onClick={onClick}>
            <div className="rv-inner">{children}</div>
            {hover && !open && hover.lines.map((r, i) => <div key={i} className="rv-underline" style={{ left: r.left, top: r.top + r.height - 1, width: r.width }} />)}
            {hover && hovered && !open && (
              <div className="rv-tip" style={{ left: Math.max(8, Math.min(hover.x + 12, size.w - 296)), top: hover.y + 18 }}>
                <span className="rv-tip-head"><span className="rv-dot" style={{ background: COLOUR[hovered.severity] }} />{LABEL[hovered.severity]} · {hovered.category}{hoverNo > 0 ? ` · ${hoverNo} of ${ordered.length}` : ""}</span>
                <span className="rv-tip-why">{hovered.explanation}</span>
              </div>
            )}
          </div>
        </div>
        {open && shape && (
          <svg key={selected} className="rv-lens" width={size.w} height={size.h} aria-hidden>
            <g ref={group} transform={`translate(0,${-scrollTop})`}>
              <path d={`M-100000,-100000H100000V100000H-100000Z ${shape}`} fillRule="evenodd" fill="rgba(13,22,27,0.08)" />
              <path d={shape} fill="none" stroke="#2c7a7b" strokeOpacity={0.18} strokeWidth={5} strokeLinejoin="round" />
              <path d={shape} fill={COLOUR[issue!.severity]} fillOpacity={0.08} stroke="#2c7a7b" strokeWidth={1.5} strokeLinejoin="round" />
            </g>
          </svg>
        )}
        {open && issue && (
          <div key={`card-${issue.id}`} role="group" aria-label={`${LABEL[issue.severity]} finding`} className="rv-card" style={{ borderLeftColor: COLOUR[issue.severity] }}>
            {wording && <div className="rv-card-fix">{wording}</div>}
            <div className="rv-card-why" title={issue.explanation}>{issue.explanation}</div>
            <div className="rv-card-bar">
              <span className="rv-card-count"><span className="rv-dot" style={{ background: COLOUR[issue.severity] }} />{LABEL[issue.severity]} · {position >= 0 ? `${position + 1} of ${ordered.length}` : "not in this view"}</span>
              <span className="rv-card-controls">
                <button type="button" onClick={() => step(-1)} disabled={position <= 0} aria-label="Previous finding" title="Previous (↑ or k)"><Arrow up /></button>
                <button type="button" onClick={() => step(1)} disabled={position >= ordered.length - 1} aria-label="Next finding" title="Next (↓ or j)"><Arrow /></button>
                {wording && <button type="button" onClick={copy} title="Copy the wording">{copied ? "Copied" : "Copy"}</button>}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
