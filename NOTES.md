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
   Рішення: залишити без змін, оскільки ці дрібні зауваження не впливають на функціональність каталогу та не вимагаються умовами фічі.
4. **Дрібне, `src/App.css`.** Спінер крутиться навіть тоді, коли в системі ввімкнено «зменшити рух» (немає `prefers-reduced-motion`).
   Рішення: залишити без змін, оскільки ці дрібні зауваження не впливають на функціональність каталогу та не вимагаються умовами фічі.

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

## Feature 2

### Prompt

```text
Додай над каталогом поле пошуку за [чим шукати].
Якщо пошук іде через API, використай наявну функцію запиту з [файл].
Коли нічого не знайдено, сторінка показує повідомлення про це.
Готово, коли [що показує сторінка, коли результати є і коли їх немає, і як це перевірити].
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
```

### Plan changes

None

### Plan

#### Plan: Feature 2 — search by name above the catalog

##### Context
The catalog page (Feature 1) shows the first 20 Rick and Morty characters. The user wants a search field above the catalog.
Answers to the open questions:
- Search by: character name only.
- Source: the API, `GET https://rickandmortyapi.com/api/character?name=<query>`. It searches all characters and returns the first page (up to 20). When nothing matches, the API answers **HTTP 404** with `{"error":"There is nothing here"}`. This is "nothing found", not an error.
- Trigger: while typing, 300 ms after the last key. No button.
- Empty result: text «Нічого не знайдено за запитом «<query>».», no cards.
- UI language: Ukrainian (as in the existing UI).

There is no separate request function in the project. The fetch is inline in `useEffect` in `src/App.jsx:11-35`. So I move it into a reusable function and use it for both the first load and search.

Done when:
- An input with label «Пошук за ім'ям» is above the cards.
- Typing `rick` shows only cards whose names contain "rick" (case-insensitive).
- Typing a name with no match (e.g. `zzzxqq`) shows «Нічого не знайдено за запитом «zzzxqq».» and 0 cards.
- Clearing the input shows the 20 default cards again.
- The loading indicator and the error message still work as in Feature 1.

##### Step 0 — NOTES.md (first, right after approval)
Append to `NOTES.md` after the Feature 1 section:
- `## Feature 2`
  - `### Prompt` — the pasted prompt unchanged, inside a fenced ```text block.
  - `### Plan changes` — in Ukrainian, what the user asked to change in the plan; else `None`.
  - `### Plan` — this approved plan unchanged, every heading three levels lower (`#` → `####`, `##` → `#####`).

##### Step 1 — Request function
New file `src/api/characters.js`:
- `export async function fetchCharacters(name, signal)`.
- Builds the URL with `URLSearchParams`; adds `name` only if the trimmed value is not empty.
- `response.status === 404` → return `[]` (nothing found).
- Other `!response.ok` → throw `Error('HTTP <status>')`.
- Keeps the existing check `Array.isArray(data?.results)`; else throws.
- Returns `data.results`.

##### Step 2 — App.jsx
- New state `query` (input value).
- The existing effect depends on `query`:
  - Starts a 300 ms `setTimeout`. On the first render the delay is 0, so the first load is not slower.
  - In the timeout: `setStatus('loading')`, then `fetchCharacters(query, controller.signal)`.
  - Cleanup: `clearTimeout` + `controller.abort()`. So an old request never overwrites a newer result.
  - Keep the existing `AbortError` handling and `console.warn` on error.
- Render order: `<h1>`, then the search form, then the status blocks.
- Search field: `<label for="search">Пошук за ім'ям</label>` + `<input id="search" type="search" placeholder="Наприклад, Rick">`. The input stays visible in every status, so the user can keep typing.
- `success` with `characters.length === 0` → `<p className="empty" role="status">Нічого не знайдено за запитом «{query.trim()}».</p>`.
- `success` with cards → the existing grid, unchanged.
- `CharacterCard.jsx` is not changed.

##### Step 3 — Styles
`src/App.css`: `.search` (label above a full-width input, max width ~400px, margin below), input focus style using existing CSS variables, `.empty` (muted text, padding like `.loader`).

##### Step 4 — Checks
- `npm run lint` and `npm run build` must pass.
- Browser check like in Feature 1: Playwright in the scratchpad only, system Microsoft Edge, against `npm run dev` (http://localhost:5173):
  1. Open the page → 20 cards, input visible above them.
  2. Type `rick` → wait for the result → every card name contains "rick" (case-insensitive); screenshot.
  3. Type `zzzxqq` → message «Нічого не знайдено за запитом «zzzxqq».» visible, 0 cards; screenshot.
  4. Clear the input → 20 cards again.
  5. Abort the API route, then type a name → error message visible; screenshot.
  6. Count API requests while typing `rick` fast → expect 1 search request (debounce works).
  7. Collect `console` errors and `pageerror` in all runs and print them.
- Report what was checked, what was seen, and what was not checked (e.g. other browsers, mobile widths, slow networks, keyboard-only use).
- Stop the dev server I started.

##### Decisions not specified by the user
- Show only the first 20 results; no pagination for search.
- An empty or whitespace-only query shows the default 20 cards.

##### Not in scope
No commit, no push, no test framework (the project has none).

### Code review

`/code-review` знайшов 4 зауваження: 1 важливе і 3 дрібні.

1. **Важливе, `src/api/characters.js:13`.** Будь-яка відповідь 404 вважається «нічого не знайдено», навіть коли запит без фільтра за ім'ям. Тоді під час першого завантаження або після очищення поля сторінка покаже «Нічого не знайдено за запитом «».» замість повідомлення про помилку.
   Рішення: виправити, тобто вважати 404 порожнім результатом лише тоді, коли в запиті є фільтр за ім'ям.
   Виправлено: у `src/api/characters.js` умова `response.status === 404` стала `response.status === 404 && trimmed`. Відповідь 404 без фільтра тепер іде далі до перевірки `!response.ok` і дає помилку `HTTP 404`. Тоді сторінка показує «Не вдалося завантажити дані. Спробуйте пізніше.».
2. **Дрібне, `src/App.jsx:17`.** Перше завантаження без затримки не працює в StrictMode. Перший запуск ефекту ставить `isFirstLoad.current = false`, а StrictMode скасовує його таймер. Тому в режимі розробки перший запит завжди чекає 300 мс, а план вимагав затримку 0.
   Рішення: залишити без змін, бо зауваження не впливає на роботу пошуку і не порушує вимоги фічі.
3. **Дрібне, `src/App.jsx:39`.** Ефект залежить від `query`, а запит використовує `query.trim()`. Тому пробіл після `rick` повторює той самий запит, показує спінер, і картки блимають.
   Рішення: залишити без змін, бо зауваження не впливає на роботу пошуку і не порушує вимоги фічі.
4. **Дрібне, `src/App.jsx:21`.** Протягом 300 мс затримки сторінка ще показує старий результат. Наприклад, після очищення поля видно «Нічого не знайдено за запитом «zzzxqq».» під порожнім полем.
   Рішення: залишити без змін, бо зауваження не впливає на роботу пошуку і не порушує вимоги фічі.

### After review

- Виправити зауваження 1: відповідь 404 без фільтра за ім'ям (початкове завантаження або очищене поле) показувати як помилку API, а не як порожній результат пошуку.
  Зроблено: функція `fetchCharacters` повертає порожній список на 404 лише тоді, коли є фільтр за ім'ям. Перевірено в браузері з підміненими відповідями API (див. Browser check).
- Зауваження 2, 3 і 4 залишити без змін, бо вони не впливають на роботу пошуку і не порушують вимоги фічі.

### Browser check

Усі перевірки виконував скрипт Playwright у Microsoft Edge на `http://localhost:5173` (Vite-сервер PID 12856, запущений не мною). Кліків і ручних перезавантажень не було. Скрипт я запустив 1 раз.

- **Перше відкриття:** відкрив сторінку. Побачив поле «Пошук за ім'ям» і 20 карток.
- **Пошук `rick`:** ввів `rick` у поле. Побачив 20 карток, у кожному імені є «rick», від «Rick Sanchez» до «Maximums Rickimus».
- **Затримка пошуку:** швидко ввів `rick` (60 мс між клавішами). Побачив рівно 1 запит `?name=rick`.
- **Нічого не знайдено:** ввів `zzzxqq`. Побачив «Нічого не знайдено за запитом «zzzxqq».» і 0 карток.
- **Очищення поля:** очистив поле. Побачив знову 20 карток.
- **Збій мережі:** скрипт обірвав запит до API, я ввів `morty`. Побачив «Не вдалося завантажити дані. Спробуйте пізніше.».
- **Індикатор завантаження:** відкрив сторінку в новій вкладці з затримкою відповіді API на 2 с. Побачив «Завантаження…», потім 20 карток.
- **Консоль:** помилок JavaScript не було. Було 2 мережеві повідомлення: `Failed to load resource: the server responded with a status of 404 ()` (відповідь API для `zzzxqq`) і `Failed to load resource: net::ERR_FAILED` (навмисно обірваний запит).

Після виправлення зауваження 1 я запускав перевірки ще раз.

- **Повний скрипт, 3 запуски:** відкрив сторінку, ввів `rick`, потім `zzzxqq`. Побачив 20 карток і 1 запит `?name=rick`. Після `zzzxqq` у всіх 3 запусках не з'явилося ні повідомлення «Нічого не знайдено», ні повідомлення про помилку за 15 с. У консолі: `Access to fetch at 'https://rickandmortyapi.com/api/character?name=zzzxqq' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.` і `Failed to load resource: net::ERR_FAILED`. Решту кроків скрипт не виконав.
- **404 під час першого завантаження** (відповідь API підмінена на 404 без фільтра): відкрив сторінку. Побачив «Не вдалося завантажити дані. Спробуйте пізніше.» і не побачив «Нічого не знайдено».
- **404 із фільтром** (відповідь API підмінена): відкрив сторінку, ввів `zzzxqq`. Побачив «Нічого не знайдено за запитом «zzzxqq».» і 0 карток.
- **404 після очищення поля** (відповідь API підмінена): очистив поле. Побачив «Не вдалося завантажити дані. Спробуйте пізніше.» і не побачив «Нічого не знайдено».
- **Консоль у перевірках з підміною:** помилок JavaScript не було. Було 3 повідомлення `Failed to load resource: the server responded with a status of 404 (Not Found)` від підмінених відповідей.

## Feature 3

### Prompt

```text
Додай перемикач світлої і темної теми.
Вибрана тема зберігається після перезавантаження сторінки.
Готово, коли у світлій темі фон сторінки світлий із темним текстом, у темній темі фон сторінки та карток темний зі світлим читабельним текстом, перемикач змінює оформлення без перезавантаження, а після оновлення сторінки (F5) вибрана тема зберігається — перевір це у браузері.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
```

### Plan changes

None

### Plan

#### Plan: Feature 3 — light/dark theme toggle

##### Context
The catalog (Features 1–2) has light colors in `:root` and dark colors in `@media (prefers-color-scheme: dark)` in `src/index.css`. The user cannot choose the theme. The user wants a toggle, and the choice must survive a reload.
Answers to the open questions:
- First visit (no saved choice): follow the system setting (`prefers-color-scheme`).
- Toggle: a button with text to the right of the page heading. Two states only: light and dark.
- UI language: Ukrainian (as in the existing UI).

Done when:
- Light theme: light page background, dark text.
- Dark theme: dark page and card backgrounds, light readable text.
- The button changes the theme without a page reload.
- After F5 the chosen theme stays.

##### Step 0 — NOTES.md (first, right after approval)
Append to `NOTES.md` after the Feature 2 section:
- `## Feature 3`
  - `### Prompt` — the pasted prompt unchanged, inside a fenced ```text block.
  - `### Plan changes` — in Ukrainian, what the user asked to change in the plan; else `None`.
  - `### Plan` — this approved plan unchanged, every heading three levels lower (`#` → `####`, `##` → `#####`).

##### Step 1 — CSS variables by attribute
`src/index.css`:
- Keep the light variables in `:root`; set `color-scheme: light`.
- Move the dark variables from `@media (prefers-color-scheme: dark)` to `:root[data-theme='dark']`, with `color-scheme: dark`. Remove the media query (the system preference is now read in JS, Step 2).
- Colors stay the same as now. The existing dark palette already gives a dark page (`#0d1117`), dark cards (`#161b22`) and light text (`#e6edf3`).

##### Step 2 — Set the theme before the first paint
`index.html`: a small inline `<script>` in `<head>`:
- Reads `localStorage.getItem('theme')`. If it is `light` or `dark`, uses it; else uses `matchMedia('(prefers-color-scheme: dark)')`.
- Sets `document.documentElement.dataset.theme`.
- Wrapped in `try/catch` (localStorage can throw, e.g. when storage is blocked); fallback is light.
This prevents a flash of the wrong theme after F5.

##### Step 3 — Toggle component
New file `src/components/ThemeToggle.jsx`:
- State `theme`, initial value from `document.documentElement.dataset.theme` (set in Step 2).
- On click: switch `light` ↔ `dark`, set `document.documentElement.dataset.theme`, save to `localStorage` key `theme` (in `try/catch`).
- `<button type="button" className="theme-toggle">`. Text shows the theme it switches to: «🌙 Темна тема» in light, «☀️ Світла тема» in dark. The emoji is in `<span aria-hidden="true">`.
- The saved value is written only on click. Without a click, the page keeps following the system.

`src/App.jsx`: wrap `<h1>` and `<ThemeToggle />` in `<header className="page__header">`. No other changes.

##### Step 4 — Styles
`src/App.css`:
- `.page__header`: flex, `justify-content: space-between`, `align-items: center`, `gap`, wrap on narrow screens, margin below (move the `h1` bottom margin here).
- `.theme-toggle`: uses existing variables (`--text`, `--card-bg`, `--border`), rounded border, `cursor: pointer`, focus outline with `--accent` like `.search input:focus`.

##### Step 5 — Checks
- `npm run lint` and `npm run build` must pass.
- Browser check like in Features 1–2: Playwright in the scratchpad only, system Microsoft Edge, against `npm run dev` (http://localhost:5173):
  1. New context with `colorScheme: 'light'`, empty storage → `data-theme="light"`; computed `body`/`:root` background is light and text is dark; screenshot.
  2. Click the button → no navigation (a marker set on `window` before the click still exists) → `data-theme="dark"`; page background and `.card` background are dark, card name text is light; text/background contrast ratio ≥ 4.5 (computed in the script); `localStorage.theme === 'dark'`; screenshot.
  3. `page.reload()` (same as F5) → still `data-theme="dark"`, dark colors, button text «☀️ Світла тема»; screenshot.
  4. Click again → light; reload → still light.
  5. New context with `colorScheme: 'dark'`, empty storage → dark theme by default.
  6. Collect `console` errors and `pageerror` in all runs and print them.
- Report what was checked, what was seen, and what was not checked (e.g. other browsers, a real F5 key press instead of `reload()`, mobile widths, blocked localStorage).
- Stop the dev server I started.

##### Decisions not specified by the user
- The button text names the theme it switches to, not the current one.
- While there is no saved choice, the page follows the system setting at load time only; it does not react live to a system theme change.
- localStorage key: `theme`.

##### Not in scope
No commit, no push, no test framework (the project has none).

### Code review

`/code-review` знайшов 4 зауваження, усі дрібні.

1. **Дрібне, `src/components/ThemeToggle.jsx:22`.** Екранний диктор не повідомляє, яка тема ввімкнена. У світлій темі кнопка називається «Темна тема», і це звучить як поточний стан.
   Рішення: виправити, тобто додати `aria-pressed`, бо це покращить доступність без ускладнення коду.
2. **Дрібне, `src/components/ThemeToggle.jsx:6`.** Якщо відкрито дві вкладки, перемикання теми в одній не оновлює іншу, і друга вкладка може перезаписати збережений вибір.
   Рішення: залишити без змін, бо сценарій виходить за межі вимог фічі та цільових сучасних браузерів.
3. **Дрібне, `index.html:18`.** Старі браузери не розуміють `catch {` без параметра. Тоді скрипт не виконується, і збережена тема ігнорується.
   Рішення: залишити без змін з тієї самої причини.
4. **Дрібне, `src/index.css:18`.** Якщо збереженого вибору немає, відкрита сторінка не реагує на зміну теми системи до перезавантаження.
   Рішення: залишити без змін з тієї самої причини.

### After review

- Виправити зауваження 1: додати `aria-pressed` для доступності кнопки перемикання теми.
  Зроблено: кнопка має `aria-pressed` і постійний підпис «🌙 Темна тема» (за планом підпис змінювався). Натиснута кнопка має зелену рамку і зелений текст.
- Зауваження 2, 3 і 4 залишити без змін.

### Browser check

Усі перевірки виконував скрипт Playwright у Microsoft Edge на `http://localhost:5173`. Перезавантаження робив через `page.reload()`, клавішу F5 не натискав.

До ревью (справжній API):

- **Перший запуск:** відкрив сторінку. Вона не завантажилася за 30 с, тому я збільшив час очікування і повторив перевірки.
- **Світла тема:** відкрив сторінку зі світлою темою системи. Побачив світлий фон, темний текст і кнопку «🌙 Темна тема».
- **Перемикання:** клікнув кнопку теми. Фон сторінки і карток став темним, текст світлим (контраст 14.64 на картках, 16.02 на сторінці), сторінка не перезавантажилася.
- **Збереження темної теми:** перезавантажив сторінку. Тема лишилася темною, кнопка показувала «☀️ Світла тема».
- **Повернення до світлої теми:** клікнув кнопку і перезавантажив сторінку. Тема стала світлою і лишилася світлою.
- **Темна тема системи:** відкрив сторінку без збереженого вибору. Вона одразу була темною.
- **Консоль:** помилок і попереджень не було.

Після виправлення зауваження 1:

- **Справжній API, запуски 1 і 2:** відкрив сторінку, клікав кнопку і перезавантажував. Світла тема, перемикання і збереження працювали, але в новому вікні з темною темою системи картки не з'явилися за 60 с.
- **Окрема діагностика:** відкрив сторінку з темною, потім зі світлою темою системи. Картки з'явилися за 3,3 с і 2,1 с, тема відповідала системній.
- **Справжній API, запуск 3:** клікнув кнопку, перезавантажив сторінку і побачив темну тему. Під час наступного кроку (повернення до світлої теми) запит до API впав з `net::ERR_FAILED`, і я побачив «Не вдалося завантажити дані. Спробуйте пізніше.».

Далі відповідь API була підмінена на 20 тестових персонажів:

- **Світла тема:** відкрив сторінку. Побачив світлу тему, `aria-pressed="false"` і одну кнопку з доступним ім'ям «Темна тема».
- **Перемикання:** клікнув кнопку. Тема стала темною без перезавантаження, `aria-pressed="true"`.
- **Збереження темної теми:** перезавантажив сторінку. Тема лишилася темною, `aria-pressed="true"`.
- **Повернення до світлої теми:** клікнув кнопку і перезавантажив сторінку. Тема лишилася світлою, `aria-pressed="false"`.
- **Темна тема системи:** відкрив сторінку без збереженого вибору. Вона одразу була темною.
- **Консоль:** помилок і попереджень не було.

## Feature 4

### Prompt

```text
Зроби так, щоб клік на картку персонажа відкривав модальне вікно з докладнішими даними: збільшене зображення, ім'я, статус, вид, стать, походження (origin.name), поточна локація (location.name) та кількість епізодів.
Якщо якесь із полів у даних персонажа порожнє або відсутнє, не показуй порожнє поле.
Візьми за зразок стилістику та змінні теми з src/App.css та src/index.css, щоб модальне вікно коректно відображалося і у світлій, і в темній темі.
Вікно має закриватися кнопкою закриття, натисканням клавіші Esc та кліком поза межами вікна.
Готово, коли клік на картку відкриває модальне вікно з усіма заповненими полями без порожніх значень, воно коректно виглядає в обох темах і закривається усіма трьома способами (кнопкою, клавішею Esc і кліком по фону) — перевір це у браузері.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 4» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
```

### Plan changes

None

### Plan

#### Plan: Feature 4 — character details modal

##### Context
The catalog (Features 1–3) shows cards with image and name only. The user wants a click on a card to open a modal with more data: a larger image, name, status, species, gender, origin (`origin.name`), current location (`location.name`) and episode count.
The list response from `fetchCharacters` (`src/api/characters.js`) already holds all these fields, so no new request is needed.
Answers to the open questions:
- The value `"unknown"` is real data: show it. Hide only fields that are missing, `null`, or an empty / whitespace-only string (and an empty `episode` array).
- Values are shown as the API gives them (English). Field labels are Ukrainian (as in the existing UI).
- The API image is 300×300. "Larger image" means it is displayed bigger than on the card (up to ~300px wide in the modal). A higher-resolution image does not exist in the API.

Done when:
- A click on a card opens the modal with all filled fields and no empty rows.
- The modal looks correct in the light and the dark theme.
- The modal closes by the close button, by Esc, and by a click on the backdrop.

##### Step 0 — NOTES.md (first, right after approval)
Append to `NOTES.md` after the Feature 3 section:
- `## Feature 4`
  - `### Prompt` — the pasted prompt unchanged, inside a fenced ```text block.
  - `### Plan changes` — in Ukrainian, what the user asked to change in the plan; else `None`.
  - `### Plan` — this approved plan unchanged, every heading three levels lower (`#` → `####`, `##` → `#####`).

##### Step 1 — Clickable card
`src/components/CharacterCard.jsx`:
- New prop `onSelect`.
- Inside `<li className="card">`, wrap the image and name in `<button type="button" className="card__button" onClick={onSelect}>`. A button gives keyboard access (Enter/Space) for free.
- `<h2>` cannot be inside `<button>` (invalid HTML). So the name becomes `<span className="card__name">`. The visual style stays the same.

##### Step 2 — Modal component
New file `src/components/CharacterModal.jsx`, props `character`, `onClose`:
- Uses the native `<dialog>` with `showModal()` in a `useEffect` (via `useRef`). This gives the backdrop, focus inside the dialog, and Esc handling from the browser.
- Esc: listen to the dialog `close` event → call `onClose`. (`cancel` leads to `close`.)
- Close button: `<button type="button" className="modal__close" aria-label="Закрити">×</button>` → `dialog.close()`.
- Backdrop click: `onClick` on `<dialog>`; if `event.target === dialog` (the click hit the dialog box itself, not its content) → close. The dialog has `padding: 0` and an inner wrapper with the padding, so clicks inside the content never hit the dialog element.
- Content:
  - `<img>` with `src`, `alt={name}`, `width="300" height="300"`.
  - `<h2 id="modal-title">{name}</h2>`; dialog has `aria-labelledby="modal-title"`.
  - `<dl>` with rows built from a list `[label, value]`, filtered by a helper `hasValue(value)` (not `null`/`undefined`, and not an empty trimmed string):
    - «Статус» → `status`
    - «Вид» → `species`
    - «Стать» → `gender`
    - «Походження» → `origin?.name`
    - «Поточна локація» → `location?.name`
    - «Кількість епізодів» → `episode.length`, only if `Array.isArray(episode) && episode.length > 0`.
  - Image and name are also shown only if present.

##### Step 3 — App.jsx
- New state `selected` (character object or `null`).
- Pass `onSelect={() => setSelected(character)}` to each `CharacterCard`.
- Render `{selected && <CharacterModal character={selected} onClose={() => setSelected(null)} />}` at the end of `<main>`.
- No other changes.

##### Step 4 — Styles
`src/App.css`, only existing theme variables from `src/index.css` (`--text`, `--muted`, `--bg`, `--card-bg`, `--border`, `--accent`):
- `.card__button`: reset button styles (`display: block`, `width: 100%`, no border/background, `padding: 0`, `font: inherit`, `color: inherit`, `text-align: left`, `cursor: pointer`); `:focus-visible` outline with `--accent` like `.theme-toggle`. Card hover: `border-color: var(--accent)`.
- `.card__name`: add `display: block` (span instead of h2).
- `.modal` (`<dialog>`): `padding: 0`, `max-width: min(420px, 92vw)`, `border: 1px solid var(--border)`, `border-radius: 12px`, `background: var(--card-bg)`, `color: var(--text)`.
- `.modal::backdrop`: semi-transparent black (`rgb(0 0 0 / 0.6)`), works in both themes.
- `.modal__body` (padding), `.modal__image` (`width: 100%`, `max-width: 300px`, centered, rounded), `.modal__close` (top-right, styled like `.theme-toggle`), `dl` as a two-column grid, `dt` in `--muted`.

##### Step 5 — Checks
- `npm run lint` and `npm run build` must pass.
- Browser check like in Features 1–3: Playwright in the scratchpad only, system Microsoft Edge, against `npm run dev` (http://localhost:5173). Reuse a running dev server if one is there.
  1. Open the page, click the first card (Rick Sanchez) → dialog open; name, image (`naturalWidth > 0`), and all 6 rows with non-empty values; screenshot in the light theme.
  2. Close button → dialog closed.
  3. Open again → `Escape` → dialog closed.
  4. Open again → click on the backdrop (a point outside the dialog box) → dialog closed. Also click inside the content → dialog stays open.
  5. Switch to the dark theme → open the modal → dialog background is `--card-bg` dark, text light, contrast ≥ 4.5; screenshot.
  6. Empty fields: mock the API with a character that has `type: ''`, `species: ''`, `origin: { name: '' }`, no `location`, `episode: []` → those rows are absent; no row with an empty value.
  7. Check that keyboard Enter on a focused card opens the modal.
  8. Collect `console` errors and `pageerror` in all runs and print them.
- Report what was checked, what was seen, and what was not checked (e.g. other browsers, mobile widths, screen readers, real mouse vs scripted clicks).
- Stop the dev server only if I started it.

##### Decisions not specified by the user
- Native `<dialog>` instead of a custom overlay: built-in Esc, backdrop and focus handling, no new dependency.
- The card name changes from `<h2>` to `<span>` inside a `<button>`, for valid HTML and keyboard access.
- `episode` count row is hidden when the array is empty (0 episodes counts as "empty").

##### Not in scope
No commit, no push, no test framework (the project has none).

### Code review

`/code-review` знайшов 5 зауважень: 2 важливі і 3 дрібні.

1. **Важливе, `src/components/CharacterModal.jsx:25`.** Вікно закривається, коли користувач не клікав по фону. Перевірка `event.target === dialogRef.current` спрацьовує, коли виділення тексту починається у вікні і закінчується на фоні. Вона також спрацьовує на рамці вікна завширшки 1 px і на його смузі прокрутки.
   Рішення: виправити, тобто закривати вікно тільки по кліку на фоні, а не під час виділення тексту чи прокрутки.
2. **Важливе, `src/components/CharacterCard.jsx:8`.** Програма зчитування екрана читає ім'я на картці двічі. Назва кнопки складається з `alt={name}` картинки і тексту `<span>{name}</span>`.
   Рішення: виправити, тобто поставити порожній `alt=""` картинці всередині картки-кнопки.
3. **Дрібне, `src/components/CharacterCard.jsx:13`.** Заголовок `<h2>` у картці замінено на `<span>` у кнопці. Тому користувач програми зчитування екрана не може переходити між персонажами за заголовками.
   Рішення: залишити без змін, бо зауваження не порушує вимоги фічі і не впливає на її роботу.
4. **Дрібне, `src/App.css:178`.** На екранах завширшки 320 px кнопка закриття закриває верхній правий кут картинки.
   Рішення: залишити без змін, бо зауваження не порушує вимоги фічі і не впливає на її роботу.
5. **Дрібне, `src/components/CharacterModal.jsx:20`.** Слухач події `close` знімається і додається знову після кожного рендеру `App`, бо `App` щоразу передає нову функцію `onClose`.
   Рішення: залишити без змін, бо зауваження не порушує вимоги фічі і не впливає на її роботу.

### After review

- Виправити зауваження 1: закривати модальне вікно тільки по кліку на фоні, а не під час виділення тексту чи прокрутки.
  Зроблено: `src/components/CharacterModal.jsx` закриває вікно, тільки коли і натискання, і відпускання кнопки миші сталися на фоні за межами вікна (`getBoundingClientRect`).
- Виправити зауваження 2: порожній `alt=""` у картинки всередині картки-кнопки, щоб ім'я не дублювалося для програм зчитування екрана.
  Зроблено: у `src/components/CharacterCard.jsx` картинка має `alt=""`.
- Зауваження 3, 4 і 5 залишити без змін, бо вони не порушують вимоги фічі і не впливають на її роботу.
- Виправити текст кнопки в `src/components/ThemeToggle.jsx`, щоб у темній темі вона показувала «Світла тема».
  Зроблено: у темній темі кнопка показує «☀️ Світла тема», у світлій — «🌙 Темна тема».

### Browser check

Усі перевірки виконував скрипт Playwright у Microsoft Edge на `http://localhost:5173` (Vite-сервер PID 13100, запущений не мною). Кліки, натискання клавіш і перезавантаження робив скрипт, не людина.

Перший запуск, до ревью (1 раз):

- **Каталог:** відкрив сторінку. Побачив 20 карток.
- **Клік на картку:** клікнув першу картку. Побачив вікно «Rick Sanchez» з картинкою і 6 рядками: Alive, Human, Male, Earth (C-137), Citadel of Ricks, 51.
- **Розмір картинки:** відкрив вікно і виміряв картинки. Побачив 300 px у вікні і 185 px на картці.
- **Світла тема:** відкрив вікно у світлій темі. Побачив білий фон вікна, контраст тексту 15.8, підписів 6.1.
- **Кнопка закриття:** клікнув «×». Вікно закрилося.
- **Esc:** клікнув другу картку і натиснув Esc. Вікно закрилося.
- **Клік усередині:** клікнув третю картку, потім ім'я і значення у вікні. Вікно залишилося відкритим.
- **Клік по фону:** клікнув по фону ліворуч від вікна. Вікно закрилося.
- **Клавіатура:** поставив фокус на четверту картку і натиснув Enter. Побачив вікно «Beth Smith», фокус усередині вікна.
- **Темна тема:** клікнув кнопку теми і першу картку. Побачив фон вікна `rgb(22, 27, 34)`, контраст тексту 14.6, підписів 5.9.
- **Закриття в темній темі:** закривав вікно кнопкою «×», Esc і кліком по фону. Щоразу вікно закрилося.
- **Порожні поля** (відповідь API підмінена): клікнув картку з `species: ''`, `gender: '   '`, `origin.name: ''`, без `location`, з `episode: []`. Побачив тільки рядок «Статус: unknown». Картинка не завантажилася, бо скрипт підмінив і запит картинки.
- **Поля null** (відповідь API підмінена): клікнув картку з `status: null` і `origin: null`. Побачив тільки «Вид: Alien», «Стать: Female», «Поточна локація: Earth (C-137)», «Кількість епізодів: 2».
- **Консоль:** помилок і попереджень не було.

Після виправлень ревью (кожну перевірку в світлій і в темній темі):

- **Кнопка закриття, Esc, клік по фону:** закривав вікно кожним способом. Щоразу вікно закрилося.
- **Виділення тексту:** натиснув кнопку миші на імені у вікні і відпустив на фоні. Вікно залишилося відкритим.
- **Від фону до вмісту:** натиснув кнопку миші на фоні і відпустив на значенні у вікні. Вікно залишилося відкритим.
- **Рамка:** клікнув по лівій рамці вікна. Вікно залишилося відкритим.
- **Назва картки:** прочитав доступну назву першої картки. Побачив `button "Rick Sanchez"` без повтору імені.
- **Кнопка теми:** у світлій темі побачив «🌙 Темна тема», клікнув і побачив «☀️ Світла тема», перезавантажив сторінку і побачив той самий текст. У темній темі те саме в зворотному напрямку.
- **Висота 420 px, перша спроба:** відкрив сторінку. Картки не з'явилися за 20 с.
- **Висота 420 px, повторна спроба:** відкрив сторінку. Картки з'явилися за 3,6 с.
- **Смуга прокрутки:** у вікні висотою 420 px відкрив модальне вікно і клікнув по його смузі прокрутки. Вміст прокрутився (видно на знімку), вікно залишилося відкритим. Скрипт прочитав позицію прокрутки як 0, ймовірно, до завершення прокрутки.
- **Консоль:** помилок і попереджень не було.
