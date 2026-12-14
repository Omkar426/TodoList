import React, { useState } from 'react';
import type { Priority } from '../types';

interface AddTodoFormProps {
  onAdd: (text: string, priority: Priority, category: string) => void;
}

const CATEGORIES = ['AI / ML', 'Development', 'Study', 'Personal'];

const PRIORITY_BUTTON_STYLES: Record<
  Priority,
  { active: string; dot: string; label: string }
> = {
  low: {
    active:
      'bg-gradient-to-r from-emerald-600 to-green-500 text-white border-emerald-300 shadow-sm shadow-emerald-600/25',
    dot: 'bg-emerald-500',
    label: 'Low',
  },
  medium: {
    active:
      'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-300 shadow-sm shadow-amber-500/25',
    dot: 'bg-amber-500',
    label: 'Medium',
  },
  high: {
    active:
      'bg-gradient-to-r from-red-600 to-rose-500 text-white border-red-300 shadow-sm shadow-red-600/25',
    dot: 'bg-red-500',
    label: 'High',
  },
};

export const AddTodoForm: React.FC<AddTodoFormProps> = ({ onAdd }) => {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<string>('Development');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed, priority, category);
    setText('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="liquid-glass glass-panel rounded-[28px] p-5 sm:p-6 mb-6"
    >
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What intelligent milestone are you building next?"
          aria-label="New task description"
          className="flex-1 rounded-full px-5 py-3.5 text-[15px] text-[#1A1410] placeholder-[#1F1914]/45 bg-white/80 border border-white/95 shadow-inner focus:outline-none focus:ring-2 focus:ring-orange-400/50 transition"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="btn-prism rounded-full px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
        >
          + Add Task
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3.5 border-t border-[#1F1914]/10">
        {/* Priority Pills: Low = Green, Medium = Amber, High = Red */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F1914]/60 mr-1">
            Priority:
          </span>
          {(['low', 'medium', 'high'] as Priority[]).map((level) => {
            const isSelected = priority === level;
            const style = PRIORITY_BUTTON_STYLES[level];
            return (
              <button
                key={level}
                type="button"
                onClick={() => setPriority(level)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  isSelected
                    ? style.active
                    : 'bg-white/70 text-[#2E241C] border-white/90 hover:bg-white/95'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSelected ? 'bg-white' : style.dot
                  }`}
                />
                {style.label}
              </button>
            );
          })}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1F1914]/60 mr-1">
            Domain:
          </span>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#1F1914] text-[#FFFBF2] shadow-sm'
                    : 'bg-white/70 text-[#2E241C] border border-white/90 hover:bg-white/95'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </form>
  );
};
