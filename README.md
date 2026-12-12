# NookDoku

### Description:
A trivia-like web application that tests your knowledge about the Animal Crossing intellectual property. Villager data comes from the [Nookipedia API](https://api.nookipedia.com/) and is bundled with the app, so the site never calls the API.

[Check it out](https://nook-doku-next.vercel.app/])

### How It Works:
Similar to grid-based games such as PokeDoku or HoopGrids, you need to find answer that fits the category. Let's say that there's a cell in the grid with the categories of Penguin and Jock for example. You need to find a villager that is in penguin species and has a jock personality (in this example, one answer would be Roald). In the case, you got stuck, there is also a hint system

The app also records all of your answers just to see which villagers you usually pick (aka your favorites)

### Development:
Use the Node version in `.nvmrc` (`nvm use`), then `npm ci`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run the unit tests once (`npm run test:watch` to re-run on save) |
| `npm run test:coverage` | Run the tests with a coverage report; fails if game-logic coverage drops |
| `npm run typecheck` | Type-check the project, tests included |
| `npm run lint` | Lint (`npm run lint -- --fix` also sorts and groups imports) |
| `npm run build` | Production build |
| `npm run data:villagers` | Refresh `src/constants/villagers.json` from the Nookipedia API |

#### Refreshing villager data
`npm run data:villagers` needs a Nookipedia API key. Put it in `.env.local`, which git ignores:

```
NOOKIPEDIA_API_KEY=your-key
```

The key is only used by that script on your machine. Do **not** add it to Vercel or give it a `NEXT_PUBLIC_` prefix: those variables are built into the public JavaScript. The script checks the response before writing, so a bad or partial download never replaces the file. Commit the updated JSON.

CI runs lint, typecheck, tests with coverage and the build on every pull request.

To document a known bug before fixing it, write the test with `it.fails`: it passes while the bug exists. When the bug is fixed, change it to `it`.
