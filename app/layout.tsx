import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { I18nProvider } from "@/components/i18n-provider";
import { LanguagePicker, Nav, ViewAs } from "@/components/controls";
import { Tooltip } from "@/components/tooltip";
import { i18n } from "@/lib/locale";
import { viewer } from "@/lib/params";
import { PLAYERS } from "@/lib/players";
import { syncIfStale, syncStatus } from "@/lib/sync";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

// Everything comes from the database, so render on each request.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Chess League", description: (await i18n()).t.description };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t, formatDate } = await i18n();
  const me = await viewer();
  syncIfStale();
  const { running, error, lastSync } = syncStatus();
  return (
    <html lang={locale} className={inter.className}>
      <body>
        <I18nProvider locale={locale}>
        <div className="shell">
          <aside className="side">
            <div className="brand"><div className="brandmark">♞</div> Chess League</div>
            <Nav />
            <ViewAs names={PLAYERS.map((p) => p.name)} value={me} />
            <LanguagePicker />
            <div className="sidefoot"><span className="good">●</span> {t.publicData}</div>
          </aside>
          <main className="main">
            <div className="topline">
              <span>{t.league}</span>
              <span className="status">
                <span className="dot" />
                {running ? t.updating : lastSync ? t.updated(formatDate(lastSync / 1000)) : t.noData}
              </span>
            </div>
            {running && !lastSync && <div className="notice">{t.firstImport}</div>}
            {error && !running && <div className="notice">{t.updateFailed(error)}</div>}
            {children}
          </main>
        </div>
        <Tooltip />
        </I18nProvider>
      </body>
    </html>
  );
}
