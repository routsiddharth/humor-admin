// Server-rendered charts. Marks are plain HTML sized with CSS, so they stay
// crisp at any width and need no client JavaScript; hover detail comes from the
// shared <Tooltips /> via `data-tip`. Every chart ships a table view, because
// two of the light-mode series colors sit below 3:1 against the surface.

import type { CategoryRow, DayRow, StarRow } from "@/lib/stats";
import { fixed, fullName, niceMax, num, pct } from "@/lib/format";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function shortDay(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// ---------- daily activity: single-series columns ----------

export function ActivityColumns({ days }: { days: DayRow[] }) {
  const totals = days.map((d) => d.posts + d.ratings + d.votes + d.generations);
  const max = niceMax(Math.max(...totals, 1));
  const ticks = [0, max / 2, max];

  return (
    <div className="ad-chart">
      <div className="ad-cols">
        <div className="ad-cols__grid" aria-hidden="true">
          {ticks.map((t) => (
            <div key={t} className="ad-cols__line" style={{ top: `${100 - (t / max) * 100}%` }}>
              <span className="ad-cols__tick">{num(t)}</span>
            </div>
          ))}
        </div>
        <div className="ad-cols__bars">
          {days.map((d, i) => (
            <div
              key={d.day}
              className="ad-cols__col"
              data-tip={`${shortDay(d.day)} — ${totals[i]} actions\n${d.posts} posts · ${d.ratings} ratings\n${d.votes} showdown votes · ${d.generations} generations`}
            >
              <div className="ad-cols__stack" style={{ height: `${(totals[i] / max) * 100}%` }}>
                <div className="ad-cols__seg" style={{ flex: 1, background: "var(--seq-4)" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="ad-cols__axis" aria-hidden="true">
        <span>{shortDay(days[0].day)}</span>
        <span>{shortDay(days[Math.floor(days.length / 2)].day)}</span>
        <span>Today</span>
      </div>
      <details className="ad-table-view">
        <summary>View as table</summary>
        <div className="ad-table-wrap">
          <table>
            <thead><tr><th>Day</th><th className="ad-r">Posts</th><th className="ad-r">Ratings</th><th className="ad-r">Votes</th><th className="ad-r">Generations</th></tr></thead>
            <tbody>
              {days.filter((_, i) => totals[i] > 0).reverse().map((d) => (
                <tr key={d.day}><td>{shortDay(d.day)}</td><td className="ad-r">{d.posts}</td><td className="ad-r">{d.ratings}</td><td className="ad-r">{d.votes}</td><td className="ad-r">{d.generations}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}


function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <span className="ad-heat__row">{label}</span>
      {children}
    </>
  );
}

// ---------- star distributions: small multiples ----------

const GROUPS = [
  { key: "human", label: "Human jokes", color: "var(--s-human)" },
  { key: "ai", label: "AI jokes", color: "var(--s-ai)" },
  { key: "meme", label: "Memes", color: "var(--s-meme)" },
] as const;

export function StarHistograms({ rows }: { rows: StarRow[] }) {
  const data = GROUPS.map((g) => {
    const counts = [1, 2, 3, 4, 5].map((s) => rows.find((r) => r.grp === g.key && r.stars === s)?.n ?? 0);
    const total = counts.reduce((a, b) => a + b, 0);
    const avg = total ? counts.reduce((a, n, i) => a + n * (i + 1), 0) / total : null;
    return { ...g, counts, total, avg };
  });
  // One shared scale across panels, so heights compare across them.
  const maxShare = Math.max(0.01, ...data.flatMap((d) => d.counts.map((n) => (d.total ? n / d.total : 0))));

  return (
    <div className="ad-chart">
      <div className="ad-hists">
        {data.map((d) => (
          <div key={d.key}>
            <div className="ad-hist__title">
              <span className="ad-key__sw" style={{ background: d.color }} />
              <span>{d.label}</span>
              <span>{d.avg ? `${d.avg.toFixed(2)}★ avg` : "no votes"}</span>
            </div>
            <div className="ad-hist__plot">
              {d.counts.map((n, i) => {
                const share = d.total ? n / d.total : 0;
                return (
                  <div key={i} className="ad-hist__bar" data-tip={`${d.label}: ${i + 1}★\n${n} of ${d.total} ratings (${pct(n, d.total)})`}>
                    {share > 0 ? <span className="ad-hist__val">{pct(n, d.total)}</span> : null}
                    <div className="ad-hist__fill" style={{ height: `${(share / maxShare) * 82}%`, background: d.color }} />
                  </div>
                );
              })}
            </div>
            <div className="ad-hist__axis" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((s) => <span key={s}>{s}★</span>)}
            </div>
          </div>
        ))}
      </div>
      <details className="ad-table-view">
        <summary>View as table</summary>
        <table>
          <thead><tr><th>Group</th>{[1, 2, 3, 4, 5].map((s) => <th key={s} className="ad-r">{s}★</th>)}<th className="ad-r">Total</th><th className="ad-r">Avg</th></tr></thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.key}><td>{d.label}</td>{d.counts.map((n, i) => <td key={i} className="ad-r">{n}</td>)}<td className="ad-r">{d.total}</td><td className="ad-r">{fixed(d.avg)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}


// ---------- categories: stacked horizontal bars ----------

export function CategoryBars({ rows }: { rows: CategoryRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.human + r.ai + r.memes));
  const parts = [
    { key: "human", label: "Human", color: "var(--s-human)" },
    { key: "ai", label: "AI", color: "var(--s-ai)" },
    { key: "memes", label: "Memes", color: "var(--s-meme)" },
  ] as const;
  return (
    <div className="ad-chart">
      <div className="ad-legend" style={{ marginBottom: 12 }}>
        {parts.map((p) => <span key={p.key} className="ad-key"><span className="ad-key__sw" style={{ background: p.color }} />{p.label}</span>)}
      </div>
      <div className="ad-hbars">
        {rows.map((r) => {
          const total = r.human + r.ai + r.memes;
          const segs = parts.filter((p) => r[p.key] > 0);
          return (
            <div key={r.category} className="ad-hbar" data-tip={`${r.category}: ${total} posts\n${r.human} human · ${r.ai} AI · ${r.memes} memes\nAvg ${r.avg_stars ? r.avg_stars.toFixed(2) + "★" : "unrated"}`}>
              <span className="ad-hbar__label" title={r.category}>{r.category}</span>
              <span className="ad-hbar__track" style={{ width: `${(total / max) * 100}%` }}>
                {segs.map((p) => (
                  <span key={p.key} className="ad-hbar__seg" style={{ flex: r[p.key], background: p.color }} />
                ))}
              </span>
              <span className="ad-hbar__val">{total}<small>{r.avg_stars ? `${r.avg_stars.toFixed(1)}★` : "—"}</small></span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

