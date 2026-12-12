# NOTES

## Feature 1

### Prompt

```text
Створи сторінку-каталог з картками [що на картках].
Дані бери з [назва API].
Документація API: [посилання].
Стек: [твій стек і чим стилізувати].
Готово, коли [що видно на сторінці: картки, індикатор завантаження, повідомлення про помилку, і як це перевірити].
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

Готово, коли на сторінці є 20 карток із картинкою і назвою. Поки дані завантажуються, видно індикатор
```

### Plan changes

None

### Plan

#### Plan: Feature 1 — character catalog page

##### Context
The project is empty (only `.gitignore` and `NOTES.md`). The user wants a catalog page with cards.
Answers to the open questions:
- API: Rick and Morty API, https://rickandmortyapi.com/documentation. `GET https://rickandmortyapi.com/api/character` returns 20 characters with `image` and `name`. No key.
- Stack: Vite + React + plain CSS (JavaScript template).
- Error message: yes.
- UI language: Ukrainian.

Done when: the page shows 20 cards with image and name; a loading indicator is visible while data loads; an error message is shown if the request fails.

Environment: Node v24.13.0, npm 11.18.0. No browser MCP tools in this session.

##### Step 0 — NOTES.md (first, right after approval)
Append to `NOTES.md` (under `# NOTES`):
- `## Feature 1`
  - `### Prompt` — the pasted prompt plus the user's "Готово, коли…" line, unchanged, inside a fenced ```text block.
  - `### Plan changes` — in Ukrainian, what the user asked to change in the plan; else `None`.
  - `### Plan` — this approved plan unchanged, every heading three levels lower (`#` → `####`, `##` → `#####`).

##### Step 1 — Scaffold Vite + React
- `create-vite` refuses or prompts in a non-empty folder. So scaffold into the scratchpad (`npm create vite@latest catalog -- --template react`, check flags with the installed version first), then copy into the project root: `index.html`, `package.json`, `vite.config.js`, `eslint.config.js`, `src/`, `public/`.
- Do not overwrite the existing `.gitignore`. Add Vite's missing lines to it (`dist-ssr`, `*.local`, `pnpm-debug.log*`, `lerna-debug.log*`).
- Delete template demo code and assets (counter, `react.svg`, `vite.svg` usage) not needed.
- `npm install` in the project.

##### Step 2 — Page
- `src/App.jsx`: one `useEffect` with `fetch` + `AbortController` (safe under StrictMode double-run). State: `status` (`loading` | `error` | `success`), `characters`. Check `response.ok`; on failure set `error`.
- Render:
  - `loading` → indicator: spinner + text «Завантаження…», `role="status"`.
  - `error` → `role="alert"` text «Не вдалося завантажити дані. Спробуйте пізніше.»
  - `success` → `<ul class="grid">` with 20 `CharacterCard`.
- `src/components/CharacterCard.jsx`: `<li class="card">` with `<img src alt={name} loading="lazy">` and `<h2>{name}</h2>`.
- Page heading «Каталог персонажів»; `<html lang="uk">` and `<title>` in `index.html`.
- `src/App.css` / `src/index.css`: responsive CSS grid (`repeat(auto-fill, minmax(180px, 1fr))`), card style, spinner keyframes.

##### Step 3 — Checks
- `npm run lint` and `npm run build` must pass.
- Browser check with `playwright-core` installed **in the scratchpad only** (not a project dependency), using the system Microsoft Edge (`channel: 'msedge'`), so no browser download. Script against `npm run dev` (http://localhost:5173):
  1. Delay the API route 2 s → screenshot; assert the loading indicator is visible.
  2. Normal load → assert 20 `.card`, each with a loaded `img` (`naturalWidth > 0`) and non-empty name → full-page screenshot.
  3. Abort the API route → assert the error message is visible → screenshot.
  4. Collect `console` errors and `pageerror` in all runs and print them.
- Show the screenshots to the user; report what was checked, what was seen, what was not checked (e.g. other browsers, mobile widths, real slow networks).
- Stop the dev server I started.

##### Not in scope
No commit, no push, no tests framework (project has none).

### Code review

`/code-review` знайшов 4 зауваження: 1 важливе і 3 дрібні.

1. **Важливе, `src/App.jsx`.** Якщо API повертає HTTP 200 без масиву `results`, у стан потрапляє `undefined`. Тоді `characters.map` падає, і сторінка стає порожньою замість повідомлення про помилку.
   Рішення: виправити, тобто перевіряти, що `data.results` є масивом (`Array.isArray`).
2. **Дрібне, `NOTES.md`.** Затверджений план вимагав `eslint.config.js`, а в проєкті був oxlint (`.oxlintrc.json`). Відхилення від плану ніде не записане.
   Рішення: замінити oxlint на ESLint, щоб реалізація точно відповідала плану.
3. **Дрібне, `NOTES.md`.** Розділ Prompt, можливо, не збігається з промптом без змін: у ньому лишилися заповнювачі шаблону, а останній рядок обривається.
   Рішення: не ухвалене.
4. **Дрібне, `src/App.css`.** Спінер крутиться навіть тоді, коли в системі ввімкнено «зменшити рух» (немає `prefers-reduced-motion`).
   Рішення: не ухвалене.

### After review

- Виправити зауваження 1: додати перевірку `Array.isArray(data.results)`, щоб при некоректній відповіді API застосунок не падав, а показував повідомлення про помилку.
- Виправити зауваження 2: замінити oxlint на ESLint, щоб реалізація відповідала затвердженому плану.

### Browser check

Усі перевірки виконував скрипт Playwright у Microsoft Edge. Скрипт тільки відкривав сторінку `http://localhost:5173` і підміняв відповідь API. Кліків, введення тексту чи ручних перезавантажень не було. Повний скрипт я запускав 7 разів.

- **Індикатор завантаження:** відкрив сторінку із затримкою відповіді API на 3 с. Побачив спінер і текст «Завантаження…», а після завантаження індикатор зник. У 2 з 7 запусків індикатор не з'явився за 2 с.
- **20 карток:** відкрив сторінку зі справжнім API і прокрутив униз. Побачив 20 карток із картинками та іменами, від «Rick Sanchez» до «Ants in my Eyes Johnson». У 3 з 7 запусків перевірка впала: один раз картки не з'явилися за 15 с, двічі не всі картинки завантажилися за 20 с.
- **Збій мережі:** відкрив сторінку з обірваним запитом до API. Побачив «Не вдалося завантажити дані. Спробуйте пізніше.» і 0 карток. У 1 з 7 запусків повідомлення не з'явилося за 10 с.
- **HTTP 500:** відкрив сторінку, API відповів статусом 500. Побачив те саме повідомлення про помилку в усіх 7 запусках.
- **HTTP 200 без `results`** (додав після ревью): відкрив сторінку, API відповів `{"error": "There is nothing here"}`. Побачив повідомлення про помилку і 0 карток в усіх 5 запусках цього сценарію.
- **Окрема діагностика картинок:** відкрив сторінку, прокрутив униз і стежив за картинками. Картки з'явилися за 3977 мс, а всі 20 картинок завантажилися за перші 5 с.
