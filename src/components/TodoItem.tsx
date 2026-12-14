import React, { useState } from 'react';
import type { Todo } from '../types';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, newText: string) => void;
}

const PRIORITY_BADGE_STYLES: Record<Todo['priority'], string> = {
  low: 'bg-emerald-600 text-white border-emerald-700 shadow-sm shadow-emerald-700/20',
  medium: 'bg-amber-500 text-white border-amber-600 shadow-sm shadow-amber-600/20',
  high: 'bg-red-600 text-white border-red-700 shadow-sm shadow-red-700/25',
};

const PRIORITY_BAR_STYLES: Record<Todo['priority'], string> = {
  low: 'bg-emerald-500',
  medium: 'bg-amber-500',
  high: 'bg-red-600',
};

export const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onDelete,
  onEdit,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);
  const [sheenPos, setSheenPos] = useState<{ x: number; y: number } | null>(null);

  const handleSave = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== todo.text) {
      onEdit(todo.id, trimmed);
    } else {
      setDraft(todo.text);
    }
    setIsEditing(false);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSheenPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSheenPos(null)}
      className={`todo-enter liquid-glass glass-panel rounded-2xl p-4 sm:px-5 pl-6 flex items-center justify-between gap-3.5 transition-all ${
        todo.completed ? 'opacity-75' : ''
      }`}
    >
      {/* Crisp Left Priority Accent Bar */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-3 bottom-3 w-1.5 rounded-r-full ${
          PRIORITY_BAR_STYLES[todo.priority]
        }`}
      />

      {/* Dynamic Cursor Caustic Specular Sheen */}
      {sheenPos && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(300px circle at ${sheenPos.x}px ${sheenPos.y}px, rgba(255,255,255,0.85), rgba(255,198,70,0.16) 45%, rgba(255,255,255,0) 75%)`,
          }}
        />
      )}

      <div className="relative z-10 flex items-center gap-3.5 flex-1 min-w-0">
        {/* Custom Liquid Checkbox */}
        <button
          type="button"
          onClick={() => onToggle(todo.id)}
          aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
          className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition shrink-0 cursor-pointer ${
            todo.completed
              ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
              : 'bg-white/90 border-[#1F1914]/35 hover:border-[#EA580C]'
          }`}
        >
          {todo.completed && (
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </button>

        {/* Task Text or Inline Edit Input */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <input
              type="text"
              value={draft}
              autoFocus
              onChange={(e) => setDraft(e.target.value)}
              onBlur={handleSave}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
                if (e.key === 'Escape') {
                  setDraft(todo.text);
                  setIsEditing(false);
                }
              }}
              className="w-full rounded-xl px-3 py-1 text-[15px] bg-white border border-orange-400 text-[#1A1410] focus:outline-none"
            />
          ) : (
            <p
              onDoubleClick={() => setIsEditing(true)}
              title="Double-click to edit"
              className={`text-[15px] font-semibold truncate cursor-text transition ${
                todo.completed
                  ? 'line-through text-[#1F1914]/50'
                  : 'text-[#1A1410]'
              }`}
            >
              {todo.text}
            </p>
          )}

          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span
              className={`inline-flex items-center text-[10px] font-bold uppercase tracking-[0.12em] px-2.5 py-0.5 rounded-full border ${
                PRIORITY_BADGE_STYLES[todo.priority]
              }`}
            >
              {todo.priority}
            </span>
            <span className="text-[11px] font-semibold text-[#9A3412] bg-white/85 border border-orange-200/80 px-2.5 py-0.5 rounded-full">
              {todo.category}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="relative z-10 flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setIsEditing((prev) => !prev)}
          aria-label="Edit task"
          className="p-2 rounded-full text-[#1F1914]/75 hover:text-[#D95300] hover:bg-white/90 transition cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => onDelete(todo.id)}
          aria-label="Delete task"
          className="p-2 rounded-full text-[#1F1914]/75 hover:text-red-600 hover:bg-white/90 transition cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};
