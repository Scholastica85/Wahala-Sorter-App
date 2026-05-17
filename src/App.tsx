import { useState, useMemo } from "react";
import { Column } from "./components/Column";
import type { Task, ColumnStatus } from "./types";
import { COLUMNS } from "./types";

function App() {
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5",
      title: "Setup Kanban",
      description: "Create columns and define state structure.",
      status: "Now",
    },
    {
      id: "b2c3d4e5-f6a7-4b8c-9d0e-f1a2b3c4d5e6",
      title: "Implement Drag & Drop",
      description: "Use HTML5 dataTransfer API to move tasks.",
      status: "Now",
    },
    {
      id: "c3d4e5f6-a7b8-4c9d-8e1f-a2b3c4d5e6f7",
      title: "Styling with Tailwind",
      description: "Apply a Focused & Calm Slate and Indigo theme.",
      status: "Soon",
    },
    {
      id: "d4e5f6a7-b8c9-4d0e-af2a-b3c4d5e6f7a8",
      title: "Add tasks logic",
      description: "Enable users to add and delete tasks dynamically.",
      status: "Later",
    },
  ]);

  // useMemo caches the computed arrays — not the function — so Column receives
  // the *same* array reference between renders when that column's tasks are unchanged.
  // This makes React.memo on Column actually effective.
  const tasksByStatus = useMemo(
    () => ({
      Now: tasks.filter((t) => t.status === "Now"),
      Soon: tasks.filter((t) => t.status === "Soon"),
      Later: tasks.filter((t) => t.status === "Later"),
    }),
    [tasks],
  );

  const handleDropTask = (taskId: string, targetStatus: ColumnStatus) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, status: targetStatus } : task,
      ),
    );
  };

  const handleAddTask = (
    title: string,
    description: string,
    status: ColumnStatus,
  ) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      description,
      status,
    };
    setTasks((prevTasks) => [...prevTasks, newTask]);
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <header className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl shadow-inner shadow-indigo-800/20">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                Wahala Sorter
              </h1>
              <p className="text-xs text-slate-500 font-medium uppercase">
                {" "}
                Get your life together{" "}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-x-auto p-8">
        <div className="max-w-7xl mx-auto flex items-start justify-center gap-8 h-[calc(100vh-140px)]">
          {COLUMNS.map((status) => (
            <Column
              key={status}
              status={status}
              tasks={tasksByStatus[status]}
              onDropTask={handleDropTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
