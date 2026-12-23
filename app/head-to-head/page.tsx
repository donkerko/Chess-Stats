import { RatingChart } from "@/components/rating-chart";
import { Picker } from "@/components/controls";
import { Avatar, Card, COLORS, Header, label, ModeTabs, PeriodTabs, Stack } from "@/components/ui";
import { fmt } from "@/lib/format";
import { periodFrom, PERIODS } from "@/lib/periods";
import { modeFrom, readParams, type SearchParams, viewer } from "@/lib/params";
import { findPlayer, MODES, PLAYERS } from "@/lib/players";
import { headToHead, members, ratingHistory } from "@/lib/stats";

export default async function HeadToHead({ searchParams }: { searchParams: SearchParams }) {
  const params = await readParams(searchParams);
  const mode = modeFrom(params.mode);
  const period = periodFrom(params.period, "6m");
  const list = members();
  const nameA = findPlayer(params.a)?.name ?? (await viewer());
  const picked = findPlayer(params.b)?.name;
  const nameB = picked && picked !== nameA ? picked : PLAYERS.find((p) => p.name !== nameA)!.name;
  const a = list.find((p) => p.name === nameA)!;
  const b = list.find((p) => p.name === nameB)!;
  const direct = headToHead(a.name, b.name);
  const played = direct.wins + direct.losses + direct.draws;
  const max = Math.max(1, ...MODES.flatMap((m) => [a.ratings[m] ?? 0, b.ratings[m] ?? 0]));
  const options = (exclude: string) => PLAYERS.filter((p) => p.name !== exclude).map((p) => [p.name, p.name] as [string, string]);
  const gap = a.ratings[mode] != null && b.ratings[mode] != null ? Math.abs(a.ratings[mode]! - b.ratings[mode]!) : null;
  return (
    <>
      <Header title="Head-to-head" text="Compare two players across ratings and direct encounters.">
        <ModeTabs path="/head-to-head" mode={mode} params={params} />
      </Header>
      <Card title="Player comparison" note="Current ratings">
        <div className="versus">
          {[a, b].map((p, i) => (
            <div className="vplayer" key={i} style={{ order: i * 2 }}>
              <Avatar name={p.name} />
              <Picker param={i ? "b" : "a"} title={`Player ${i + 1}`} value={p.name} options={options(i ? a.name : b.name)} />
              <div className="value" style={{ color: COLORS[i] }}>{fmt(p.ratings[mode])}</div>
              <div className="small">{label(mode)}</div>
            </div>
          ))}
          <div className="small" style={{ order: 1 }}><strong>VS</strong><br />{gap != null && <span className="pill">{gap} pts</span>}</div>
        </div>
      </Card>
      <div className="spacer" />
      <div className="grid2">
        <Card title="Rating breakdown" note="All formats">
          {MODES.map((m) => (
            <div key={m}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span>{fmt(a.ratings[m])}</span><span className="small">{label(m)}</span><span>{fmt(b.ratings[m])}</span>
              </div>
              <div className="compare">
                {[a, b].map((p, i) => <div className="track" key={i} data-tip={`${p.name} ${label(m)}: ${fmt(p.ratings[m])}`}><div className="fill" style={{ width: `${((p.ratings[m] ?? 0) / max) * 100}%`, background: COLORS[i] }} /></div>)}
              </div>
            </div>
          ))}
        </Card>
        <Card title="Direct match record" note="Chess.com games">
          <div className="matchstats">
            <div><strong className="good">{direct.wins}</strong><span className="small">{a.name} wins</span></div>
            <div><strong>{direct.draws}</strong><span className="small">Draws</span></div>
            <div><strong style={{ color: COLORS[1] }}>{direct.losses}</strong><span className="small">{b.name} wins</span></div>
          </div>
          <Stack parts={[[direct.wins, COLORS[0], `${a.name} wins`], [direct.draws, "var(--draw)", "Draws"], [direct.losses, COLORS[1], `${b.name} wins`]]} />
          <p style={{ marginTop: 11, fontSize: 12 }}>{played ? `${played} ${played === 1 ? "game" : "games"} against each other.` : "These two have not played each other on Chess.com."}</p>
        </Card>
      </div>
      <Card title="Rating race" note={PERIODS[period].name}>
        <PeriodTabs path="/head-to-head" period={period} params={params} />
        <div className="spacer" />
        <RatingChart {...ratingHistory([a.name, b.name], mode, period)} />
      </Card>
    </>
  );
}
