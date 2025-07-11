import React from 'react';
import { CheckCircle, Trash2 } from 'lucide-react';

interface TaskStatsProps {
  totalTasks: number;
  completedTasks: number;
  onClearCompleted: () => void;
}

export function TaskStats({ totalTasks, completedTasks, onClearCompleted }: TaskStatsProps) {
  const activeTasks = totalTasks - completedTasks;
  const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-sm text-gray-600">
              {completedTasks} of {totalTasks} completed
            </span>
          </div>
          {activeTasks > 0 && (
            <span className="text-sm text-indigo-600 font-medium">
              {activeTasks} remaining
            </span>
          )}
        </div>
        
        {completedTasks > 0 && (
          <button
            onClick={onClearCompleted}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors duration-200"
          >
            <Trash2 className="w-4 h-4" />
            Clear completed
          </button>
        )}
      </div>
      
      {totalTasks > 0 && (
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}