import React, { useState, useMemo } from 'react';
import { ListTodo, Sparkles } from 'lucide-react';
import { Todo, FilterType } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { TodoItem } from './components/TodoItem';
import { AddTodoForm } from './components/AddTodoForm';
import { FilterTabs } from './components/FilterTabs';
import { TaskStats } from './components/TaskStats';

function App() {
  const [todos, setTodos] = useLocalStorage<Todo[]>('todos', []);
  const [filter, setFilter] = useState<FilterType>('all');

  const addTodo = (text: string) => {
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      createdAt: new Date(),
    };
    setTodos([newTodo, ...todos]);
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const editTodo = (id: string, text: string) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, text } : todo
    ));
  };

  const clearCompleted = () => {
    setTodos(todos.filter(todo => !todo.completed));
  };

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const taskCounts = useMemo(() => ({
    all: todos.length,
    active: todos.filter(todo => !todo.completed).length,
    completed: todos.filter(todo => todo.completed).length,
  }), [todos]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg">
              <ListTodo className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              TodoFlow
            </h1>
          </div>
          <p className="text-gray-600 flex items-center justify-center gap-1">
            <Sparkles className="w-4 h-4" />
            Organize your tasks with style
          </p>
        </div>

        {/* Add Todo Form */}
        <AddTodoForm onAdd={addTodo} />

        {/* Task Stats */}
        <TaskStats
          totalTasks={todos.length}
          completedTasks={taskCounts.completed}
          onClearCompleted={clearCompleted}
        />

        {/* Filter Tabs */}
        <FilterTabs
          activeFilter={filter}
          onFilterChange={setFilter}
          taskCounts={taskCounts}
        />

        {/* Todo List */}
        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <ListTodo className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-lg">
                {filter === 'active' && 'No active tasks'}
                {filter === 'completed' && 'No completed tasks'}
                {filter === 'all' && 'No tasks yet'}
              </p>
              <p className="text-gray-400 text-sm mt-1">
                {filter === 'all' && 'Add a task to get started!'}
                {filter === 'active' && 'All tasks completed! 🎉'}
                {filter === 'completed' && 'Complete some tasks to see them here'}
              </p>
            </div>
          ) : (
            filteredTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onEdit={editTodo}
              />
            ))
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-400 text-sm">
          <p>Made with ❤️ for productivity enthusiasts</p>
        </div>
      </div>
    </div>
  );
}

export default App;