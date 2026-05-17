import type { Task, ColumnStatus } from '../types';
import { COLUMNS } from '../types';

interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
  onMove: (taskId: string, targetStatus: ColumnStatus) => void;
}

export function TaskCard({ task, onDelete, onMove }: TaskCardProps) {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('taskId', task.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  // Columns the task can move *to* (all columns except the one it already occupies)
  const moveTargets = COLUMNS.filter(col => col !== task.status);

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 cursor-grab active:cursor-grabbing hover:shadow-md hover:border-indigo-200 transition-all group relative"
    >
      <h3 className="font-medium text-slate-800 mb-1 pr-6">{task.title}</h3>
      {task.description && (
        <p className="text-sm text-slate-500 leading-relaxed">{task.description}</p>
      )}

      {/* a11y: Keyboard "Move to" buttons — visually hidden until focused via keyboard.
          Mouse users are unaffected; keyboard/screen-reader users gain full parity with drag-and-drop. */}
      <div className="flex gap-1 mt-2 flex-wrap">
        {moveTargets.map(target => (
          <button
            key={target}
            onClick={() => onMove(task.id, target)}
            className="sr-only focus:not-sr-only focus:static focus:text-xs focus:font-medium focus:text-indigo-600 focus:bg-indigo-50 focus:border focus:border-indigo-200 focus:px-2 focus:py-0.5 focus:rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-400"
            aria-label={`Move "${task.title}" to ${target}`}
          >
            → {target}
          </button>
        ))}
      </div>

      <button
        onClick={() => onDelete(task.id)}
        className="absolute top-3 right-3 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:text-red-500 focus:outline-none focus:ring-2 focus:ring-red-300 rounded"
        aria-label={`Delete task: ${task.title}`}
        title="Delete task"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      </button>
    </div>
  );
}
