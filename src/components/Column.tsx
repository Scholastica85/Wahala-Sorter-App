import { useState } from 'react';
import { ColumnStatus, Task } from '../types';
import { TaskCard } from './TaskCard';

interface ColumnProps {
  status: ColumnStatus;
  tasks: Task[];
  onDropTask: (taskId: string, targetStatus: ColumnStatus) => void;
  onAddTask: (title: string, description: string, status: ColumnStatus) => void;
  onDeleteTask: (id: string) => void;
}

export function Column({ status, tasks, onDropTask, onAddTask, onDeleteTask }: ColumnProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); // Required to allow dropping
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onDropTask(taskId, status);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      onAddTask(newTitle.trim(), newDescription.trim(), status);
      setNewTitle('');
      setNewDescription('');
      setIsAdding(false);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col bg-slate-100 rounded-xl w-80 max-h-full flex-shrink-0 border border-slate-200 transition-colors ${
        isDragOver ? 'bg-slate-200 ring-2 ring-indigo-400 border-transparent' : ''
      }`}
    >
      <div className="p-4 flex items-center justify-between border-b border-slate-200 bg-slate-50/50 rounded-t-xl">
        <h2 className="font-semibold text-slate-700">{status}</h2>
        <span className="bg-white text-slate-600 text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm border border-slate-200">
          {tasks.length}
        </span>
      </div>

      <div className="p-3 flex-1 overflow-y-auto flex flex-col gap-3">
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} onDelete={onDeleteTask} />
        ))}

        {isAdding ? (
          <form onSubmit={handleAddSubmit} className="bg-white p-3 rounded-lg shadow-sm border border-indigo-300 ring-1 ring-indigo-100">
            <input
              type="text"
              autoFocus
              placeholder="Task title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full text-sm font-medium text-slate-800 border-none outline-none placeholder-slate-400 mb-2 bg-transparent"
            />
            <textarea
              placeholder="Description (optional)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="w-full text-sm text-slate-600 border-none outline-none placeholder-slate-400 resize-none bg-transparent"
              rows={2}
            />
            <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-700 px-3 py-1.5 rounded-md hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newTitle.trim()}
                className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Add Task
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 w-full p-2.5 rounded-lg transition-colors text-sm font-medium group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 group-hover:text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add a card
          </button>
        )}
      </div>
    </div>
  );
}
