import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Calendar, 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle,
  Filter,
  MoreVertical,
  ChevronRight,
  ListTodo
} from 'lucide-react';
import { useApp } from '../AppContext';
import { Task } from '../types';
import { format, isPast, isToday } from 'date-fns';
import { cn } from '../lib/utils';

const priorityColors = {
  low: 'bg-slate-100 text-slate-600 border-slate-200',
  medium: 'bg-blue-50 text-blue-600 border-blue-100',
  high: 'bg-red-50 text-red-600 border-red-100'
};

const TaskItem = ({ task, toggleTask, deleteTask }: any) => {
  const isOverdue = isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate)) && !task.completed;

  return (
    <div className={cn(
      "bg-white p-4 rounded-2xl border transition-all flex items-center gap-4 group",
      task.completed ? "border-slate-100 opacity-60" : "border-slate-100 shadow-sm hover:shadow-md hover:border-blue-100"
    )}>
      <button 
        onClick={() => toggleTask(task.id)}
        className={cn(
          "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
          task.completed 
            ? "bg-blue-600 border-blue-600 text-white" 
            : "border-slate-200 group-hover:border-blue-400"
        )}
      >
        {task.completed && <CheckCircle2 className="w-4 h-4" />}
      </button>
      
      <div className="flex-1 min-w-0">
        <h4 className={cn(
          "font-bold text-slate-800 transition-all truncate",
          task.completed && "line-through text-slate-400"
        )}>
          {task.text}
        </h4>
        <div className="flex items-center gap-3 mt-1">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <Calendar className="w-3 h-3" />
            <span className={cn(isOverdue && "text-red-500")}>
              {format(new Date(task.dueDate), 'MMM d, yyyy')}
            </span>
          </div>
          <span className={cn(
            "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg border",
            priorityColors[task.priority]
          )}>
            {task.priority}
          </span>
        </div>
      </div>

      <button 
        onClick={() => deleteTask(task.id)}
        className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};

export const Tasks: React.FC = () => {
  const { tasks, addTask, toggleTask, deleteTask } = useApp();
  const [search, setSearch] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newTask, setNewTask] = useState({
    text: '',
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    priority: 'medium' as const
  });

  const filteredTasks = tasks.filter(task => 
    task.text.toLowerCase().includes(search.toLowerCase())
  );

  const pendingTasks = filteredTasks.filter(t => !t.completed);
  const completedTasks = filteredTasks.filter(t => t.completed);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    addTask(newTask);
    setNewTask({
      text: '',
      dueDate: format(new Date(), 'yyyy-MM-dd'),
      priority: 'medium'
    });
    setIsAdding(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Task Manager</h1>
          <p className="text-slate-500 mt-1">Stay on top of your PLC study schedule and project deadlines.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-200"
        >
          <Plus className="w-5 h-5" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
        <input 
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Tasks List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Tasks */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-blue-600">
              <Clock className="w-4 h-4" />
              <h2 className="text-sm font-bold uppercase tracking-widest">Pending Tasks</h2>
            </div>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg">
              {pendingTasks.length}
            </span>
          </div>
          <div className="grid gap-3">
            {pendingTasks.map(task => <TaskItem key={task.id} task={task} toggleTask={toggleTask} deleteTask={deleteTask} />)}
            {pendingTasks.length === 0 && (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center">
                <p className="text-slate-400 text-sm">No pending tasks. Great job!</p>
              </div>
            )}
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
              <h2 className="text-sm font-bold uppercase tracking-widest">Completed</h2>
            </div>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-lg">
              {completedTasks.length}
            </span>
          </div>
          <div className="grid gap-3">
            {completedTasks.map(task => <TaskItem key={task.id} task={task} toggleTask={toggleTask} deleteTask={deleteTask} />)}
            {completedTasks.length === 0 && (
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center">
                <p className="text-slate-400 text-sm">No completed tasks yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Task Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Add New Task</h3>
              <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                <Plus className="w-6 h-6 text-slate-400 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Task Description</label>
                <input 
                  type="text"
                  required
                  autoFocus
                  value={newTask.text}
                  onChange={e => setNewTask({ ...newTask, text: e.target.value })}
                  placeholder="e.g. Review Modbus communication protocol"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Due Date</label>
                  <input 
                    type="date"
                    value={newTask.dueDate}
                    onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Priority</label>
                  <select 
                    value={newTask.priority}
                    onChange={e => setNewTask({ ...newTask, priority: e.target.value as any })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-md shadow-blue-100"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
