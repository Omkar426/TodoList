import React from 'react';
import type { Todo } from '../types';

interface TaskStatsProps {
  todos: Todo[];
}

export const TaskStats: React.FC<TaskStatsProps> = ({ todos }) => {
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const active = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-6">
      <div className="liquid-glass glass-panel rounded-2xl p-4">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C2410C]">
          Total Tasks
        </span>
        <span className="font-serif-display text-3xl font-semibold text-[#1A1410] mt-1 block">
          {total}
        </span>
      </div>

      <div className="liquid-glass glass-panel rounded-2xl p-4">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B45309]">
          In Focus
        </span>
        <span className="font-serif-display text-3xl font-semibold text-[#1A1410] mt-1 block">
          {active}
        </span>
      </div>

      <div className="liquid-glass glass-panel rounded-2xl p-4">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-lime-700">
          Completed
        </span>
        <span className="font-serif-display text-3xl font-semibold text-[#1A1410] mt-1 block">
          {completed}
        </span>
      </div>

      <div className="liquid-glass glass-panel rounded-2xl p-4 flex flex-col justify-between">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C2410C]">
            Progress
          </span>
          <span className="font-serif-display italic text-xl font-semibold text-[#D95300]">
            {percentage}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#1F1914]/10 overflow-hidden mt-2">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${percentage}%`,
              background: 'linear-gradient(90deg, #F59E0B, #F97316, #84CC16)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
