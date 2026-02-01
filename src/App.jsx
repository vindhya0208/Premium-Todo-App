import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Calendar,
  Layout,
  Briefcase,
  User,
  Heart,
  Sparkles,
  Search,
  CalendarDays,
  X,
  Clock,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  Flag,
  Moon,
  Sun,
  Timer,
  BookOpen,
  PieChart,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Components ---

const ProgressBar = ({ progress }) => (
  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-2">
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${progress}%` }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="h-full bg-gradient-to-r from-rose-500 via-violet-500 to-amber-500 shadow-[0_0_15px_rgba(244,63,94,0.4)]"
    />
  </div>
);

const PriorityBadge = ({ priority }) => {
  const configs = {
    High: { color: "text-rose-500 bg-rose-50 dark:bg-rose-900/20 border-rose-100 dark:border-rose-900/30", icon: <Flag size={12} className="fill-current" /> },
    Medium: { color: "text-amber-500 bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/30", icon: <Flag size={12} /> },
    Low: { color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/30", icon: <Flag size={12} /> },
  };
  const config = configs[priority] || configs.Medium;

  return (
    <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${config.color}`}>
      {config.icon}
      {priority}
    </span>
  );
};

// --- Main Application ---

export default function App() {
  // State
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('premium-tasks');
      if (!saved) return [
        { id: 1, text: "Design Premium UI", category: "Work", priority: "High", completed: false, subtasks: [], dueDate: new Date().toISOString().split('T')[0], createdAt: Date.now() },
        { id: 2, text: "Add Flashcard System", category: "Personal", priority: "Medium", completed: true, subtasks: [], createdAt: Date.now() - 86400000 },
      ];

      const parsed = JSON.parse(saved);
      // Ensure all tasks have required fields to prevent crashes
      return parsed.map(task => ({
        ...task,
        subtasks: task.subtasks || [],
        priority: task.priority || "Medium",
        category: task.category || "Personal"
      }));
    } catch (e) {
      console.error("Failed to parse tasks", e);
      return [];
    }
  });

  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [view, setView] = useState('tasks'); // 'tasks', 'flashcards', 'stats', 'calendar'
  const [inputText, setInputText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Personal");
  const [selectedPriority, setSelectedPriority] = useState("Medium");
  const [filter, setFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(new Date().toISOString().split('T')[0]);

  // Pomodoro State
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);

  // Flashcards State
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('premium-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Pomodoro Timer Logic
  useEffect(() => {
    let interval = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
      // Optional: Play sound or notification
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  // Calculations
  const filteredTasks = useMemo(() => {
    let result = tasks.filter(t =>
      t.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (filter === "Active") result = result.filter(t => !t.completed);
    if (filter === "Completed") result = result.filter(t => t.completed);
    if (filter === "High Prio") result = result.filter(t => t.priority === "High");

    return result.sort((a, b) => {
      const pMap = { High: 0, Medium: 1, Low: 2 };
      return pMap[a.priority] - pMap[b.priority];
    });
  }, [tasks, filter, searchQuery]);

  const progress = useMemo(() => {
    if (tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.completed).length;
    return Math.round((completed / tasks.length) * 100);
  }, [tasks]);

  const activeDays = useMemo(() => {
    const dates = new Set();
    tasks.forEach(t => {
      if (t.createdAt) {
        dates.add(new Date(t.createdAt).toISOString().split('T')[0]);
      }
    });
    return dates;
  }, [tasks]);

  const tasksForSelectedDate = useMemo(() => {
    return tasks.filter(t => {
      if (!t.createdAt) return false;
      const taskDate = new Date(t.createdAt).toISOString().split('T')[0];
      return taskDate === selectedCalendarDate;
    });
  }, [tasks, selectedCalendarDate]);

  // Handlers
  const addTask = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newTask = {
      id: Date.now(),
      text: inputText,
      category: selectedCategory,
      priority: selectedPriority,
      completed: false,
      subtasks: [],
      createdAt: Date.now(),
      dueDate: null
    };

    setTasks([newTask, ...tasks]);
    setInputText("");
    setIsInputFocused(false);
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const addSubtask = (taskId, text) => {
    if (!text.trim()) return;
    setTasks(tasks.map(t =>
      t.id === taskId ? {
        ...t,
        subtasks: [...t.subtasks, { id: Date.now(), text, completed: false }]
      } : t
    ));
  };

  const toggleSubtask = (taskId, subtaskId) => {
    setTasks(tasks.map(t =>
      t.id === taskId ? {
        ...t,
        subtasks: t.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s)
      } : t
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Views Renderers
  const renderTasks = () => (
    <div className="space-y-6">
      {/* Input Form */}
      <motion.form
        layout
        onSubmit={addTask}
        className={`glass rounded-3xl p-6 transition-all duration-300 ${isInputFocused ? 'ring-2 ring-rose-500/20' : ''}`}
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl transition-all duration-500 ${isInputFocused ? 'bg-rose-500 text-white rotate-90' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              <Plus size={24} />
            </div>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onFocus={() => setIsInputFocused(true)}
              placeholder="What's your focus?"
              className="flex-1 bg-transparent border-none outline-none text-lg text-slate-800 dark:text-slate-100 font-medium placeholder-slate-400"
            />
            {inputText.trim() && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                type="submit"
                className="bg-rose-500 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition-colors"
              >
                Add Focus
              </motion.button>
            )}
          </div>

          <AnimatePresence>
            {isInputFocused && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-4 pt-2">
                  <div className="space-y-2 flex-1">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Category</p>
                    <div className="flex gap-2">
                      {["Personal", "Work", "Health", "Urgent"].map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3 py-1.5 rounded-lg text-xs transition-all ${selectedCategory === cat ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100'}`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Priority</p>
                    <div className="flex gap-2">
                      {["Low", "Medium", "High"].map(prio => (
                        <button
                          key={prio}
                          type="button"
                          onClick={() => setSelectedPriority(prio)}
                          className={`px-3 py-1.5 rounded-lg text-xs transition-all ${selectedPriority === prio ? 'bg-rose-500 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100'}`}
                        >
                          {prio}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.form>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center px-2">
        <div className="flex bg-slate-100/50 dark:bg-slate-800/50 p-1 rounded-xl">
          {['All', 'Active', 'High Prio'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${filter === f ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'}`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100/50 dark:bg-slate-800/50 border-none rounded-xl py-2 pl-10 pr-4 text-xs text-slate-700 dark:text-slate-200 outline-none focus:ring-2 ring-rose-500/20"
          />
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Layout className="mb-4 opacity-20" size={64} />
            <p className="font-medium">No tasks found</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <motion.div
              layout
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`glass rounded-2xl transition-all duration-300 ${expandedTaskId === task.id ? 'ring-1 ring-slate-200 dark:ring-slate-700' : ''}`}
            >
              <div className="flex items-center gap-4 p-4">
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`flex-shrink-0 transition-transform active:scale-90 ${task.completed ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600 hover:text-rose-400'}`}
                >
                  {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                </button>

                <div className="flex-1" onClick={() => setExpandedTaskId(expandedTaskId === task.id ? null : task.id)}>
                  <h3 className={`font-semibold line-clamp-1 transition-all ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>
                    {task.text}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">{task.category}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <PriorityBadge priority={task.priority} />
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setExpandedTaskId(expandedTaskId === task.id ? null : task.id)}
                    className="p-2 text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    {expandedTaskId === task.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {expandedTaskId === task.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-4 pb-4 border-t border-slate-100 dark:border-slate-800 mt-2 pt-4"
                  >
                    <div className="space-y-3">
                      <p className="text-[10px] uppercase font-black text-slate-400 flex items-center gap-2">
                        <Zap size={10} className="text-amber-500" /> Subtasks
                      </p>
                      {(task.subtasks || []).map(sub => (
                        <div key={sub.id} className="flex items-center gap-3 pl-2">
                          <button onClick={() => toggleSubtask(task.id, sub.id)}>
                            {sub.completed ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} className="text-slate-300" />}
                          </button>
                          <span className={`text-sm ${sub.completed ? 'text-slate-400 line-through' : 'text-slate-600 dark:text-slate-300'}`}>{sub.text}</span>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add detail..."
                          className="flex-1 bg-slate-50 dark:bg-slate-800/50 border-none rounded-lg px-3 py-1.5 text-sm"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              addSubtask(task.id, e.target.value);
                              e.target.value = '';
                            }
                          }}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );

  const renderFlashcards = () => {
    const flashcards = tasks.filter(t => !t.completed);
    if (flashcards.length === 0) return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 glass rounded-3xl">
        <Sparkles className="mb-4 opacity-20" size={64} />
        <p className="font-medium">All caught up! Add tasks to start.</p>
      </div>
    );

    return (
      <div className="space-y-8 py-4">
        <div className="flex justify-between items-center px-2">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BookOpen size={20} className="text-rose-500" /> Focus Cards
          </h2>
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
            {currentFlashcardIndex + 1} / {flashcards.length}
          </span>
        </div>

        <div className="relative h-80 perspective-1000 cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
          <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
            className="w-full h-full preserve-3d relative"
          >
            {/* Front */}
            <div className="absolute inset-0 backface-hidden glass rounded-[2.5rem] flex flex-col items-center justify-center p-12 text-center shadow-2xl">
              <PriorityBadge priority={flashcards[currentFlashcardIndex].priority} />
              <h3 className="text-2xl font-bold mt-4 leading-tight">{flashcards[currentFlashcardIndex].text}</h3>
              <p className="mt-4 text-slate-400 text-sm font-medium uppercase tracking-widest">{flashcards[currentFlashcardIndex].category}</p>
              <div className="mt-8 text-rose-500/40 animate-bounce">
                <ChevronRight size={20} className="rotate-90" />
              </div>
            </div>
            {/* Back */}
            <div className="absolute inset-0 backface-hidden glass rounded-[2.5rem] flex flex-col items-center justify-center p-12 text-center shadow-2xl rotate-y-180 bg-gradient-to-br from-rose-500/10 to-violet-500/10">
              <h3 className="text-lg font-medium text-slate-500 mb-6">Action Steps</h3>
              <div className="space-y-4 w-full">
                {(flashcards[currentFlashcardIndex].subtasks || []).length > 0 ? (
                  flashcards[currentFlashcardIndex].subtasks.map(s => (
                    <div key={s.id} className="flex items-center gap-3 justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                      <span className="text-slate-800 dark:text-slate-100 font-semibold">{s.text}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 italic">No subtasks defined. Focus on the main goal.</p>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleTask(flashcards[currentFlashcardIndex].id);
                }}
                className="mt-10 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20"
              >
                <CheckCircle2 size={18} /> Mark Complete
              </button>
            </div>
          </motion.div>
        </div>

        <div className="flex justify-center gap-6">
          <button
            disabled={currentFlashcardIndex === 0}
            onClick={() => { setCurrentFlashcardIndex(prev => prev - 1); setIsFlipped(false); }}
            className={`p-4 rounded-2xl glass transition-all ${currentFlashcardIndex === 0 ? 'opacity-30' : 'hover:scale-110 active:scale-95'}`}
          >
            <ChevronLeft size={24} />
          </button>
          <button
            disabled={currentFlashcardIndex === flashcards.length - 1}
            onClick={() => { setCurrentFlashcardIndex(prev => prev + 1); setIsFlipped(false); }}
            className={`p-4 rounded-2xl glass transition-all ${currentFlashcardIndex === flashcards.length - 1 ? 'opacity-30' : 'hover:scale-110 active:scale-95'}`}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
    );
  };
  const renderCalendar = () => {
    const year = calendarViewDate.getFullYear();
    const month = calendarViewDate.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const days = [];
    for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);

    const monthName = calendarViewDate.toLocaleString('default', { month: 'long' });

    const changeMonth = (offset) => {
      setCalendarViewDate(new Date(year, month + offset, 1));
    };

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="glass rounded-[2rem] p-6">
          <div className="flex justify-between items-center mb-6 px-2">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <CalendarDays size={20} className="text-rose-500" /> Activity Calendar
            </h2>
            <div className="flex items-center gap-2">
              <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <ChevronLeft size={18} />
              </button>
              <span className="text-sm font-bold min-w-24 text-center">{monthName} {year}</span>
              <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
              <div key={d} className="text-center text-[10px] font-black text-slate-400 uppercase py-2">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day, i) => {
              if (day === null) return <div key={`empty-${i}`} className="aspect-square" />;

              const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
              const isActive = activeDays.has(dateStr);
              const isSelected = selectedCalendarDate === dateStr;
              const isToday = new Date().toISOString().split('T')[0] === dateStr;

              return (
                <button
                  key={day}
                  onClick={() => setSelectedCalendarDate(dateStr)}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all group ${isSelected
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg scale-110 z-10'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                >
                  <span className={`text-sm font-bold ${isToday && !isSelected ? 'text-rose-500 underline decoration-2 underline-offset-4' : ''}`}>
                    {day}
                  </span>
                  {isActive && !isSelected && (
                    <div className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-rose-500" />
                  )}
                  {isActive && isSelected && (
                    <div className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-rose-300 dark:bg-rose-700" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center px-2">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">
              Tasks on {new Date(selectedCalendarDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
            </h3>
            <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
              {tasksForSelectedDate.length} items
            </span>
          </div>

          <div className="space-y-3">
            {tasksForSelectedDate.length === 0 ? (
              <div className="glass rounded-2xl p-8 text-center text-slate-400">
                <p className="text-sm italic">No tasks recorded for this date.</p>
              </div>
            ) : (
              tasksForSelectedDate.map(task => (
                <div key={task.id} className="glass rounded-2xl p-4 flex items-center gap-4">
                  <div className={`${task.completed ? 'text-emerald-500' : 'text-slate-300'}`}>
                    {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>
                      {task.text}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{task.category}</span>
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const highPrio = tasks.filter(t => t.priority === "High" && !t.completed).length;

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="grid grid-cols-2 gap-4">
          <div className="glass p-6 rounded-[2rem] bg-gradient-to-br from-[#800000] to-[#600000] text-white shadow-xl shadow-[#800000]/20">
            <PieChart className="mb-4 opacity-50" size={24} />
            <h4 className="text-3xl font-black">{Math.round((completed / total) * 100 || 0)}%</h4>
            <p className="text-xs font-bold uppercase tracking-wider opacity-80">Efficiency Score</p>
          </div>
          <div className="glass p-6 rounded-[2rem] border-amber-200 dark:border-amber-900/30">
            <Clock className="mb-4 text-amber-500" size={24} />
            <h4 className="text-3xl font-black text-slate-800 dark:text-white">{highPrio}</h4>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Critical Tasks</p>
          </div>
        </div>

        <div className="glass p-8 rounded-[2rem]">
          <h3 className="font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest text-sm mb-6">Activity Timeline</h3>
          <div className="h-40 flex items-end justify-between gap-2">
            {[45, 78, 52, 90, 60, 85, 40].map((v, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${v}%` }}
                transition={{ delay: i * 0.1, duration: 1 }}
                className={`flex-1 rounded-t-xl ${i === 6 ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]' : 'bg-slate-100 dark:bg-slate-800'}`}
              />
            ))}
          </div>
          <div className="flex justify-between mt-4 text-[10px] font-black text-slate-400 uppercase tracking-tighter">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>

        <div className="glass p-6 rounded-[2rem] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-500">
              <Sparkles size={24} />
            </div>
            <div>
              <p className="text-sm font-bold dark:text-white text-slate-800">Premium Insight</p>
              <p className="text-xs text-slate-400">You're most productive at 10 AM.</p>
            </div>
          </div>
          <ChevronRight size={20} className="text-slate-300" />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-800 dark:text-slate-100 transition-colors duration-500 selection:bg-rose-200 selection:text-rose-900 p-4 sm:p-6 lg:p-10 font-sans">

      {/* Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 45, 0], x: [0, 100, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-[20%] -left-[10%] w-[800px] h-[800px] bg-rose-200/20 dark:bg-rose-900/10 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], x: [0, -100, 0], y: [0, 50, 0] }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute -bottom-[20%] -right-[10%] w-[700px] h-[700px] bg-indigo-200/20 dark:bg-indigo-900/10 rounded-full blur-[120px]"
        />
      </div>

      <div className="max-w-3xl mx-auto relative z-10 pt-8 pb-32">

        {/* Top Navigation */}
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-800 dark:bg-white rounded-2xl flex items-center justify-center shadow-xl rotate-3">
              <Zap className="text-white dark:text-slate-900 fill-current" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight leading-none uppercase italic">AURA</h1>
              <p className="text-[10px] font-black tracking-[0.3em] text-rose-500 uppercase mt-1">Personal Focus</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Pomodoro Component */}
            <motion.div
              className={`flex items-center gap-3 bg-white dark:bg-slate-800 px-4 py-2 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 ${timerActive ? 'ring-2 ring-rose-500' : ''}`}
            >
              <Timer size={18} className={timerActive ? 'animate-pulse text-rose-500' : 'text-slate-400'} />
              <span className="text-sm font-black tabular-nums">{formatTime(timeLeft)}</span>
              <button onClick={() => setTimerActive(!timerActive)} className="p-1 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg">
                {timerActive ? <X size={14} /> : <Zap size={14} className="text-amber-500 fill-current" />}
              </button>
            </motion.div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:scale-110 active:scale-95 transition-all text-slate-600 dark:text-slate-300"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* Progress Card */}
        <div className="glass rounded-[2.5rem] p-8 mb-10 overflow-hidden relative group">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-3xl font-black text-slate-800 dark:text-white leading-tight">
                  Be <span className="text-rose-500 underline decoration-rose-500/30 underline-offset-8 decoration-4">Relentless</span> Today.
                </h2>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-3 flex items-center">
                  <Calendar size={12} className="mr-2" />
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-black text-[#800000] tracking-tighter">{progress}%</div>
                <div className="text-[10px] font-black text-rose-500 uppercase tracking-widest mt-1">Achieved</div>
              </div>
            </div>
            <ProgressBar progress={progress} />
          </div>
          {/* Subtle decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 dark:bg-amber-500/10 rounded-full -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-1000" />
        </div>

        {/* Main Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {view === 'tasks' && renderTasks()}
            {view === 'flashcards' && renderFlashcards()}
            {view === 'stats' && renderStats()}
            {view === 'calendar' && renderCalendar()}
          </motion.div>
        </AnimatePresence>

        {/* Floating Bottom Nav */}
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 glass rounded-[2rem] shadow-2xl border-white/50 border z-50">
          {[
            { id: 'tasks', icon: Layout, label: 'Focus' },
            { id: 'flashcards', icon: BookOpen, label: 'Cards' },
            { id: 'calendar', icon: CalendarDays, label: 'Days' },
            { id: 'stats', icon: PieChart, label: 'Pulse' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-[1.5rem] transition-all duration-300 ${view === item.id ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl scale-105' : 'text-slate-400 hover:text-slate-800 dark:hover:text-white'}`}
            >
              <item.icon size={20} />
              {view === item.id && <span className="text-sm font-black uppercase tracking-widest">{item.label}</span>}
            </button>
          ))}
        </div>

      </div>

      <style>{`
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(244, 63, 94, 0.1);
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(244, 63, 94, 0.2);
        }
      `}</style>
    </div>
  );
}