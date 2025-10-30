import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import Schedule from './components/Schedule';
import FuzzyLogic from './ai/FuzzyLogic';
import CSPSolver from './ai/CSPSolver';
import KnowledgeBase from './ai/KnowledgeBase';
import { Brain } from 'lucide-react';

function App() {
  const [tasks, setTasks] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const fuzzyEngine = new FuzzyLogic();
  const knowledgeBase = new KnowledgeBase();

  const availableSlots = [
    { day: 'Monday', start: '09:00', end: '11:00', duration: 120, energy: 'high' },
    { day: 'Monday', start: '14:00', end: '16:00', duration: 120, energy: 'medium' },
    { day: 'Monday', start: '19:00', end: '21:00', duration: 120, energy: 'low' },
    { day: 'Tuesday', start: '09:00', end: '11:00', duration: 120, energy: 'high' },
    { day: 'Tuesday', start: '14:00', end: '16:00', duration: 120, energy: 'medium' },
    { day: 'Tuesday', start: '19:00', end: '21:00', duration: 120, energy: 'low' },
    { day: 'Wednesday', start: '09:00', end: '11:00', duration: 120, energy: 'high' },
    { day: 'Wednesday', start: '14:00', end: '16:00', duration: 120, energy: 'medium' },
    { day: 'Thursday', start: '09:00', end: '11:00', duration: 120, energy: 'high' },
    { day: 'Thursday', start: '14:00', end: '16:00', duration: 120, energy: 'medium' },
    { day: 'Thursday', start: '19:00', end: '21:00', duration: 120, energy: 'low' },
    { day: 'Friday', start: '09:00', end: '11:00', duration: 120, energy: 'high' },
    { day: 'Friday', start: '14:00', end: '16:00', duration: 120, energy: 'medium' },
    { day: 'Saturday', start: '10:00', end: '12:00', duration: 120, energy: 'medium' },
    { day: 'Saturday', start: '15:00', end: '17:00', duration: 120, energy: 'low' }
  ];

  const handleAddTask = (taskData) => {
    const priority = fuzzyEngine.calculatePriority(
      taskData.difficulty,
      taskData.understanding,
      taskData.daysUntilDeadline
    );

    const duration = fuzzyEngine.calculateDuration(
      taskData.difficulty,
      taskData.understanding
    );

    const deadline = new Date();
    deadline.setDate(deadline.getDate() + parseInt(taskData.daysUntilDeadline));

    const recommendations = knowledgeBase.recommendTechnique(
      taskData.type,
      taskData.difficulty
    );

    const newTask = {
      id: Date.now(),
      ...taskData,
      priority: Math.round(priority),
      duration,
      deadline,
      recommendations,
      status: 'pending',
      createdAt: new Date()
    };

    setTasks([...tasks, newTask]);
    setShowForm(false);
  };

  const handleDeleteTask = (taskId) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    setSchedule(schedule.filter(s => s.task.id !== taskId));
  };

  const handleEditTask = (taskId, updates) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        const priority = fuzzyEngine.calculatePriority(
          updates.difficulty || t.difficulty,
          updates.understanding || t.understanding,
          updates.daysUntilDeadline || t.daysUntilDeadline
        );
        return { ...t, ...updates, priority: Math.round(priority) };
      }
      return t;
    }));
  };

  const generateSchedule = () => {
    const solver = new CSPSolver(tasks, availableSlots);
    const generatedSchedule = solver.solve();
    setSchedule(generatedSchedule);
  };

  const clearSchedule = () => {
    setSchedule([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-xl">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Smart Study Planner
                </h1>
                <p className="text-sm text-gray-600">AI-Powered Schedule Optimization</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  activeTab === 'dashboard'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('tasks')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  activeTab === 'tasks'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tasks
              </button>
              <button
                onClick={() => setActiveTab('schedule')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  activeTab === 'schedule'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Schedule
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'dashboard' && (
          <Dashboard
            tasks={tasks}
            schedule={schedule}
            onAddTask={() => setShowForm(true)}
            onGenerateSchedule={generateSchedule}
          />
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-6">
            {showForm && (
              <TaskForm
                onSubmit={handleAddTask}
                onCancel={() => setShowForm(false)}
              />
            )}
            
            {!showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 rounded-xl hover:shadow-lg transition-all duration-200 font-semibold"
              >
                + Add New Task
              </button>
            )}

            <TaskList
              tasks={tasks}
              onDelete={handleDeleteTask}
              onEdit={handleEditTask}
            />
          </div>
        )}

        {activeTab === 'schedule' && (
          <Schedule
            schedule={schedule}
            tasks={tasks}
            onGenerate={generateSchedule}
            onClear={clearSchedule}
          />
        )}
      </main>
    </div>
  );
}

export default App;
