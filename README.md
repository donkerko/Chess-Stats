# Chess League

Ratings, rivalries and tournaments for our club of seven Chess.com players, in English and German.
The design comes from [`docs/Chess-League-Mockup.html`](docs/Chess-League-Mockup.html).

## Getting started

Needs Node.js 22.13 or newer.

```bash
npm install
cp .env.example .env.local   # then set TOURNAMENT_PASSCODE
npm run dev
```

The first page load starts the import from Chess.com, which takes a few minutes.
After that, the server fetches new games when someone opens the app and the data is more than 15 minutes old.
The Refresh button does the same on demand, at most once a minute.

## Scripts

- `npm run dev`: development server
- `npm run build` and `npm start`: production server
- `npm run lint`: ESLint

## Settings

| Variable | Purpose | Default |
|---|---|---|
| `TOURNAMENT_PASSCODE` | Shared passcode for creating tournaments and entering results | editing off |
| `DATABASE_PATH` | SQLite database file | `data/chess.db` |
| `TIME_ZONE` | Time zone for dates and the activity calendar | `Europe/Vienna` |

Members are listed in `lib/players.ts`.

## Data and backups

Everything is stored in one SQLite database. Games can be downloaded again from
Chess.com, but **tournament results exist only here**, so back the file up. In
production, set `DATABASE_PATH` to a location that survives a redeploy.

The app needs a running Node.js server, so it cannot be hosted on GitHub Pages.

## License

MIT, see `LICENSE`.
