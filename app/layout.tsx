import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Nav, ViewAs } from "@/components/controls";
import { Tooltip } from "@/components/tooltip";
import { formatDate } from "@/lib/format";
import { viewer } from "@/lib/params";
import { PLAYERS } from "@/lib/players";
import { syncIfStale, syncStatus } from "@/lib/sync";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

// Everything comes from the database, so render on each request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chess League",
  description: "Ratings, rivalries and tournaments for our chess club.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const me = await viewer();
  syncIfStale();
  const { running, error, lastSync } = syncStatus();
  return (
    <html lang="en" className={inter.className}>
      <body>
        <div className="shell">
          <aside className="side">
            <div className="brand"><div className="brandmark">♞</div> Chess League</div>
            <Nav />
            <ViewAs names={PLAYERS.map((p) => p.name)} value={me} />
            <div className="sidefoot"><span className="good">●</span> Chess.com public data</div>
          </aside>
          <main className="main">
            <div className="topline">
              <span>League</span>
              <span className="status">
                <span className="dot" />
                {running ? "Updating from Chess.com…" : lastSync ? `Updated ${formatDate(lastSync / 1000)}` : "No data yet"}
              </span>
            </div>
            {running && !lastSync && <div className="notice">First import from Chess.com is running and can take a few minutes. Reload to see progress.</div>}
            {error && !running && <div className="notice">The last Chess.com update failed: {error}</div>}
            {children}
          </main>
        </div>
        <Tooltip />
      </body>
    </html>
  );
}
