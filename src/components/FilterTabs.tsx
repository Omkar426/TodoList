import React from 'react';
import type { FilterType } from '../types';

interface FilterTabsProps {
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  completedCount: number;
  onClearCompleted: () => void;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  completedCount,
  onClearCompleted,
}) => {
  const tabs: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
  ];

  return (
    <div className="liquid-glass rounded-3xl sm:rounded-full px-4 py-3 mb-5 flex flex-col sm:flex-row items-center justify-between gap-3">
      {/* Filter Pills */}
      <div className="flex items-center gap-1.5">
        {tabs.map((tab) => {
          const isActive = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onFilterChange(tab.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-[0.12em] transition cursor-pointer ${
                isActive
                  ? 'bg-white/95 text-[#D95300] shadow-sm border border-white'
                  : 'text-[#1F1914]/70 hover:text-[#1A1410] hover:bg-white/50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & Clear */}
      <div className="flex items-center gap-2.5 w-full sm:w-auto">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter tasks..."
          aria-label="Filter tasks"
          className="flex-1 sm:w-44 rounded-full px-3.5 py-1.5 text-xs bg-white/70 border border-white/90 text-[#1A1410] placeholder-[#1F1914]/45 focus:outline-none focus:ring-2 focus:ring-orange-400/40"
        />

        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[#C2410C] bg-white/70 border border-white/90 hover:bg-orange-50 transition whitespace-nowrap cursor-pointer"
          >
            Clear ({completedCount})
          </button>
        )}
      </div>
    </div>
  );
};
