# Senior Engineering Audit: Wahala Sorter

## 1. Vulnerabilities

### Unconstrained Input Lengths
**The Problem:** The app allows users to type infinitely long strings into the Task Title and Description inputs. While React automatically escapes HTML to prevent Cross-Site Scripting (XSS), excessively long inputs can cause a Denial-of-Service (DoS) by freezing the browser tab or breaking the UI layout if the text doesn't wrap correctly.

**The Fix:**
```tsx
// src/components/Column.tsx (Line 71)
<input
  type="text"
  autoFocus
  maxLength={100} // Added max length
  placeholder="Task title"
  // ...
/>

// (Line 79)
<textarea
  maxLength={500} // Added max length
  placeholder="Description (optional)"
  // ...
/>
```

**The Why:** Defense in depth. Setting basic constraints on the frontend prevents UI breaking and accidental massive memory usage, acting as the first line of defense before this data ever touches a backend.

---

## 2. Performance Traps

### Inline Array Filtering on Render
**The Problem:** In `App.tsx`, we render columns by running `tasks.filter(task => task.status === status)`. Because `.filter()` creates a brand-new array in memory every single time `App` renders, React thinks the `tasks` prop passed to `<Column />` has changed. This forces *all* columns to re-render anytime *any* task is added or moved, even if that specific column's tasks didn't change.

**The Fix:**
```tsx
// src/App.tsx
import { useState, useMemo, useCallback } from 'react';

// Inside App component
const getTasksByStatus = useCallback((status: ColumnStatus) => {
  return tasks.filter(task => task.status === status);
}, [tasks]);

// And inside the render method:
{COLUMNS.map(status => (
  <Column
    key={status}
    status={status}
    tasks={getTasksByStatus(status)}
    // ...
  />
))}
// Note: We also need to wrap `Column.tsx` export in `React.memo`
```

**The Why:** By using `React.memo` on the Column and ensuring we don't pass brand-new array references unnecessarily (or by optimizing the data structure to group tasks by status beforehand), we prevent React from doing useless work Diffing the DOM for columns that haven't changed.

### Continuous State Updates During Drag
**The Problem:** Inside `Column.tsx`, the `handleDragOver` function fires dozens of times per second while dragging. It continuously calls `setIsDragOver(true)`. While React is smart enough to usually bail out of identical state updates, it's a bad practice that can lead to dropped frames in heavier apps.

**The Fix:**
```tsx
// src/components/Column.tsx
const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  if (!isDragOver) { // Only update state if it actually changed
    setIsDragOver(true);
  }
};
```

**The Why:** Preventing redundant `setState` calls keeps the JavaScript main thread clear, ensuring 60fps animations and smooth drag-and-drop interactions.

---

## 3. Accessibility (a11y) Misses

### Keyboard-Inaccessible Drag and Drop
**The Problem:** The core feature of the app is moving tasks between columns using the HTML5 `draggable` API. However, this API only responds to mouse/pointer events. A user navigating with a keyboard or screen reader is entirely locked out of moving tasks.

**The Fix:**
```tsx
// src/components/TaskCard.tsx
// Add keyboard-accessible action buttons (visually hidden for mouse users if desired)
<div className="mt-2 flex gap-2">
  <button 
    onClick={() => onMove(task.id, 'Now')}
    aria-label="Move task to Now"
    className="sr-only focus:not-sr-only text-xs text-indigo-600"
  >
    Move to Now
  </button>
  {/* Repeat for other columns */}
</div>
```

**The Why:** Web Accessibility Guidelines (WCAG) dictate that all functionality must be operable via keyboard. Providing explicit "Move" buttons ensures inclusivity for users with motor disabilities.

### Missing Form Labels
**The Problem:** The inputs for adding a task rely solely on the `placeholder` attribute to tell the user what to type. Placeholders disappear once typing starts, and some screen readers do not read placeholders reliably.

**The Fix:**
```tsx
// src/components/Column.tsx
<label htmlFor="new-title" className="sr-only">Task Title</label>
<input
  id="new-title"
  type="text"
  placeholder="Task title"
  // ...
/>
```

**The Why:** Explicit `<label>` elements (even if visually hidden via `sr-only`) ensure screen readers perfectly understand the purpose of the input, and provide a larger click target if rendered visibly.

---

## 4. Principle Violations

### Prop Drilling (Code Smell)
**The Problem:** We identified "Component-Based Architecture" as a strength, but we're starting to violate "Separation of Concerns" through *Prop Drilling*. The `App.tsx` defines `handleDeleteTask`, passes it to `Column.tsx`, which doesn't use it, but only passes it down again to `TaskCard.tsx`.

**The Fix:**
```tsx
// 1. Create a Context (e.g., TaskContext.tsx)
export const TaskContext = createContext<{ onDeleteTask: (id: string) => void } | null>(null);

// 2. Wrap App in Provider
<TaskContext.Provider value={{ onDeleteTask: handleDeleteTask }}>
  {/* columns */}
</TaskContext.Provider>

// 3. Consume in TaskCard directly
const { onDeleteTask } = useContext(TaskContext)!;
```

**The Why:** Components should only receive the data they actually need. `Column` shouldn't have to know about "deleting tasks" if it only serves as a middleman. Context (or a state management library) flattens this tree, making components truly independent.
