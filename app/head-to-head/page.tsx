import { i18n } from "@/lib/locale";
import { RatingChart } from "@/components/rating-chart";
import { Picker } from "@/components/controls";
import { Avatar, Card, COLORS, Header, ModeTabs, PeriodTabs, Stack } from "@/components/ui";
import { periodFrom } from "@/lib/periods";
import { modeFrom, readParams, type SearchParams, viewer } from "@/lib/params";
import { findPlayer, MODES, PLAYERS } from "@/lib/players";
import { headToHead, members, ratingHistory } from "@/lib/stats";

export default async function HeadToHead({ searchParams }: { searchParams: SearchParams }) {
  const format = await i18n();
  const { t, fmt } = format;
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
      <Header title={t.nav.headToHead} text={t.h2h.text}>
        <ModeTabs path="/head-to-head" mode={mode} params={params} />
      </Header>
      <Card title={t.h2h.comparison} note={t.currentRatings}>
        <div className="versus">
          {[a, b].map((p, i) => (
            <div className="vplayer" key={i} style={{ order: i * 2 }}>
              <Avatar name={p.name} />
              <Picker param={i ? "b" : "a"} title={t.h2h.playerN(i + 1)} value={p.name} options={options(i ? a.name : b.name)} />
              <div className="value" style={{ color: COLORS[i] }}>{fmt(p.ratings[mode])}</div>
              <div className="small">{t.modes[mode]}</div>
            </div>
          ))}
          <div className="small" style={{ order: 1 }}><strong>VS</strong><br />{gap != null && <span className="pill">{fmt(gap)} {t.h2h.points}</span>}</div>
        </div>
      </Card>
      <div className="spacer" />
      <div className="grid2">
        <Card title={t.h2h.breakdown} note={t.allFormats}>
          {MODES.map((m) => (
            <div key={m}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span>{fmt(a.ratings[m])}</span><span className="small">{t.modes[m]}</span><span>{fmt(b.ratings[m])}</span>
              </div>
              <div className="compare">
                {[a, b].map((p, i) => <div className="track" key={i} data-tip={`${p.name} ${t.modes[m]}: ${fmt(p.ratings[m])}`}><div className="fill" style={{ width: `${((p.ratings[m] ?? 0) / max) * 100}%`, background: COLORS[i] }} /></div>)}
              </div>
            </div>
          ))}
        </Card>
        <Card title={t.h2h.direct} note={t.h2h.chesscomGames}>
          <div className="matchstats">
            <div><strong className="good">{direct.wins}</strong><span className="small">{t.playerWins(a.name)}</span></div>
            <div><strong>{direct.draws}</strong><span className="small">{t.draws}</span></div>
            <div><strong style={{ color: COLORS[1] }}>{direct.losses}</strong><span className="small">{t.playerWins(b.name)}</span></div>
          </div>
          <Stack parts={[[direct.wins, COLORS[0], t.playerWins(a.name)], [direct.draws, "var(--draw)", t.draws], [direct.losses, COLORS[1], t.playerWins(b.name)]]} />
          <p style={{ marginTop: 11, fontSize: 12 }}>{played ? t.h2h.against(played) : t.h2h.never}</p>
        </Card>
      </div>
      <Card title={t.ratingRace} note={t.periods[period].name}>
        <PeriodTabs path="/head-to-head" period={period} params={params} />
        <div className="spacer" />
        <RatingChart {...ratingHistory([a.name, b.name], mode, period, format)} />
      </Card>
    </>
  );
}
