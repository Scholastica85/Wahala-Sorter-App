import { useState } from 'react';
import { Column } from './components/Column';
import { ColumnStatus, Task } from './types';

const COLUMNS: ColumnStatus[] = ['Now', 'Soon', 'Later'];

function App() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'Setup Kanban', description: 'Create columns and define state structure.', status: 'Now' },
    { id: '2', title: 'Implement Drag & Drop', description: 'Use HTML5 dataTransfer API to move tasks.', status: 'Now' },
    { id: '3', title: 'Styling with Tailwind', description: 'Apply a Focused & Calm Slate and Indigo theme.', status: 'Soon' },
    { id: '4', title: 'Add tasks logic', description: 'Enable users to add and delete tasks dynamically.', status: 'Later' },
  ]);

  const handleDropTask = (taskId: string, targetStatus: ColumnStatus) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, status: targetStatus } : task
      )
    );
  };

  const handleAddTask = (title: string, description: string, status: ColumnStatus) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      description,
      status,
    };
    setTasks(prevTasks => [...prevTasks, newTask]);
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <header className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl shadow-inner shadow-indigo-800/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">Wahala Sorter</h1>
              <p className="text-xs text-slate-500 font-medium">Focused and Calm Kanban</p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-x-auto p-8">
        <div className="max-w-7xl mx-auto flex items-start justify-center gap-8 h-[calc(100vh-140px)]">
          {COLUMNS.map(status => (
            <Column
              key={status}
              status={status}
              tasks={tasks.filter(task => task.status === status)}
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
