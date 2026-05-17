# Software Engineering Principles in Wahala Sorter

Here is a breakdown of the software engineering principles used to build the Wahala Sorter app, demonstrating how they contribute to a stable and scalable architecture.

## 1. Separation of Concerns (SoC)

**Plain English Explanation:** Breaking a program into distinct sections, so each section handles a specific part of the functionality independently. You don't mix your database rules with your button colors.

**Code Evidence:**
*   **Types:** Isolated in `src/types.ts` (Lines 1-8) defining the data shape.
*   **State & Logic:** Handled top-level in `src/App.tsx` (Lines 8-35) containing `useState` and update functions.
*   **UI Presentation:** Delegated to specific component files like `src/components/Column.tsx` and `src/components/TaskCard.tsx`.

**Justification:** Makes the code significantly easier to maintain. If we need to change the visual styling of a Task, we only edit `TaskCard.tsx` without risking accidentally breaking the drag-and-drop state logic located in `App.tsx`.

## 2. Component-Based Architecture

**Plain English Explanation:** Building an application by piecing together small, reusable, independent building blocks (components) rather than writing one massive, tangled file.

**Code Evidence:**
*   `src/App.tsx` (Lines 57-66): Iterates over the `COLUMNS` array and renders multiple reusable `<Column />` components.
*   `src/components/Column.tsx` (Lines 65-67): Iterates over filtered tasks and renders reusable `<TaskCard />` components.

**Justification:** Promotes reusability and horizontal scalability. We can easily add a new column (e.g., "Done") by simply adding it to the `COLUMNS` array in `App.tsx`. We do not have to copy-paste or rewrite the Column UI or Drag-and-Drop logic.

## 3. Single Source of Truth (State Hoisting)

**Plain English Explanation:** Keeping the core data of the app in one central, high-level place, and passing it down to the parts that need it, ensuring all parts of the app are looking at the exact same data.

**Code Evidence:**
*   `src/App.tsx` (Lines 8-13): The master `tasks` array state is initialized and held in the parent `App` component.
*   `src/App.tsx` (Lines 58-65): Data (`tasks.filter(...)`) and modifying actions (`handleDropTask`, `handleAddTask`, `handleDeleteTask`) are passed down to child `Column` components via props.

**Justification:** Prevents conflicting data states. If `Column` and `TaskCard` managed their own separate task lists, moving a task between columns would be highly error-prone. Managing a single state array centrally makes cross-column operations reliable and predictable.

## 4. Immutability

**Plain English Explanation:** When updating data, instead of modifying the existing data directly, you create a complete new copy with the changes applied. 

**Code Evidence:**
*   `src/App.tsx` (Lines 16-20): `prevTasks.map(...)` creates a completely new array when updating a task's status on drop.
*   `src/App.tsx` (Line 30): `[...prevTasks, newTask]` uses the spread operator to create a new array when adding a task.
*   `src/App.tsx` (Line 34): `prevTasks.filter(...)` creates a new array when deleting a task.

**Justification:** React relies on immutability to quickly detect changes and trigger UI re-renders efficiently. Mutating state directly (e.g., `tasks.push(newTask)`) would lead to elusive UI bugs where the screen fails to reflect the current underlying data.

## 5. Strong Typing (Type Safety)

**Plain English Explanation:** Defining strict, upfront rules for what shape data must take (e.g., a Task must have a title of type text, and a specific status), so the computer catches errors before the app even runs in the browser.

**Code Evidence:**
*   `src/types.ts` (Lines 1-8): Explicitly defines the `ColumnStatus` union type and `Task` interface.
*   `src/components/Column.tsx` (Lines 5-11): The `ColumnProps` interface explicitly defines the exact props and function signatures expected by the component.

**Justification:** Prevents runtime errors like typos in object properties (e.g., trying to render `task.name` instead of `task.title`) and acts as self-documenting code. It ensures that developers immediately know what data a component requires to function.
