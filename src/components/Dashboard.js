import React from 'react';
import { Calendar, Target, TrendingUp, Clock, AlertCircle, CheckCircle } from 'lucide-react';

function Dashboard({ tasks, schedule, onAddTask, onGenerateSchedule }) {
  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    critical: tasks.filter(t => t.priority >= 80).length,
    scheduled: schedule.length,
    avgPriority: tasks.length > 0 
      ? Math.round(tasks.reduce((sum, t) => sum + t.priority, 0) / tasks.length)
      : 0
  };

  const upcomingDeadlines = [...tasks]
    .sort((a, b) => a.deadline - b.deadline)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Target className="w-6 h-6" />}
          title="Total Tasks"
          value={stats.total}
          color="blue"
        />
        <StatCard
          icon={<Clock className="w-6 h-6" />}
          title="Pending"
          value={stats.pending}
          color="orange"
        />
        <StatCard
          icon={<AlertCircle className="w-6 h-6" />}
          title="Critical"
          value={stats.critical}
          color="red"
        />
        <StatCard
          icon={<CheckCircle className="w-6 h-6" />}
          title="Scheduled"
          value={stats.scheduled}
          color="green"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={onAddTask}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 rounded-xl hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Target className="w-5 h-5" />
            Add New Task
          </button>
          <button
            onClick={onGenerateSchedule}
            disabled={tasks.length === 0}
            className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 rounded-xl hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <TrendingUp className="w-5 h-5" />
            Generate Schedule
          </button>
        </div>
      </div>

      {/* Upcoming Deadlines */}
      {upcomingDeadlines.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-blue-600" />
            Upcoming Deadlines
          </h2>
          <div className="space-y-3">
            {upcomingDeadlines.map(task => {
              const daysUntil = Math.ceil((task.deadline - new Date()) / (1000 * 60 * 60 * 24));
              return (
                <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div>
                    <h3 className="font-semibold text-gray-800">{task.name}</h3>
                    <p className="text-sm text-gray-600">{task.course}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${daysUntil <= 2 ? 'text-red-600' : 'text-gray-700'}`}>
                      {daysUntil} days
                    </p>
                    <p className="text-xs text-gray-500">Priority: {task.priority}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Average Priority */}
      {tasks.length > 0 && (
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Workload Analysis</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <p className="text-sm text-gray-600 mb-2">Average Priority</p>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 h-4 rounded-full transition-all duration-500"
                  style={{ width: `${stats.avgPriority}%` }}
                />
              </div>
            </div>
            <div className="text-3xl font-bold text-blue-600">{stats.avgPriority}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, title, value, color }) {
  const colorClasses = {
    blue: 'from-blue-600 to-indigo-600',
    orange: 'from-orange-600 to-amber-600',
    red: 'from-red-600 to-rose-600',
    green: 'from-green-600 to-emerald-600'
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className={`bg-gradient-to-br ${colorClasses[color]} w-12 h-12 rounded-xl flex items-center justify-center text-white mb-4`}>
        {icon}
      </div>
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
}

export default Dashboard;