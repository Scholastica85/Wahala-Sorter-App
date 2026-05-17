# 06 — Lie Detector

Five technical statements about the Wahala Sorter codebase.
Four are objectively true. One is a lie.

Can you spot it?

---

**Statement 1 — TypeScript & State Shape**

The `Task` interface in `types.ts` defines four fields: `id`, `title`, `description`, and `status`. The `status` field is typed as the union `'Now' | 'Soon' | 'Later'`, which is re-exported under the alias `ColumnStatus`. New tasks added at runtime receive their `id` from `crypto.randomUUID()`, which produces a UUID v4 string.

---

**Statement 2 — React 19 & Memoisation Strategy**

`App.tsx` derives per-column task arrays with `useMemo`, keyed on the `tasks` state array. Because `useMemo` caches the *result* (the filtered arrays), not the filtering *function*, each `Column` receives the same array reference between renders whenever its subset of tasks has not changed. This makes the `React.memo` wrapping on `Column` effective — a column only re-renders when its own slice of data mutates.

---

**Statement 3 — Drag-and-Drop Security & Validation**

Before `onDropTask` is invoked, `Column.tsx` validates the dropped payload against a UUID v4 regex: `/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i`. The data key used with `dataTransfer.setData` and `dataTransfer.getData` is `'text/plain'`, ensuring cross-browser compatibility with the HTML5 Drag and Drop API.

---

**Statement 4 — Ghost-Card Bug Fix**

`Column.tsx` attaches a `dragend` listener to the **`document`** (not to the column element itself) inside a `useEffect` with an empty dependency array. This listener calls `setIsDragOver(false)`. The reason it targets `document` is that on Windows, when a drag ends outside the browser window, the `dragend` event fires on the `document` rather than on any specific column element, so a per-column listener would miss it and leave the drop-target highlight permanently active.

---

**Statement 5 — Tailwind v4 Theme Configuration**

`index.css` uses the Tailwind v4 `@theme` block to pin custom `oklch`-based colour tokens for the `indigo` and `slate` palettes. The file is loaded into the project via `@import "tailwindcss"` — the single-import entry point introduced in Tailwind v4 — rather than the three-directive pattern (`@tailwind base; @tailwind components; @tailwind utilities`) used in Tailwind v3. The custom tokens follow the naming convention `--color-<name>-<shade>`, which directly maps to utility classes such as `bg-indigo-600` and `text-slate-700`.


## The Detective's Guess
**My Guess:** Statement 3 is the LIE.

**Reasoning:** In our implementation of the "Data Pipeline," we explicitly set the data key as `'taskId'` to ensure our specific logic was firing. Statement 3 claims we used the generic `'text/plain'`. In a real app, if the keys don't match, the `taskId` would return `undefined` at the drop target, and the security regex would fail, even if the ID was a valid UUID.

---

## The Reveal

**You are absolutely correct! Statement 3 is the LIE.**

**Why it's false:** 
While the first half of the statement (about the UUID validation regex) is true, the second half is a lie. In our codebase, we specifically used a custom data key `'taskId'` instead of the standard `'text/plain'`. 

In `src/components/TaskCard.tsx`:
```typescript
e.dataTransfer.setData('taskId', task.id);
```

In `src/components/Column.tsx`:
```typescript
const taskId = e.dataTransfer.getData('taskId');
```

Your reasoning was spot on! By using a custom data format key (`'taskId'`), we avoid collisions with other dragging events that might use `'text/plain'` (like highlighting and dragging normal text on the page). If we were actually using `'text/plain'`, any dragged text could potentially trigger our drop logic, forcing the regex to do all the heavy lifting for validation.
