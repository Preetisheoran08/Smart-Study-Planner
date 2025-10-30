import React from 'react';
import { Calendar, TrendingUp, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

function Schedule({ schedule, tasks, onGenerate, onClear }) {
  const groupByDay = (schedule) => {
    const grouped = {};
    schedule.forEach(item => {
      if (!grouped[item.slot.day]) {
        grouped[item.slot.day] = [];
      }
      grouped[item.slot.day].push(item);
    });
    return grouped;
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const groupedSchedule = groupByDay(schedule);

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-blue-600" />
            Your Schedule
          </h2>
          <div className="flex gap-4">
            <button
              onClick={onGenerate}
              disabled={tasks.length === 0}
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TrendingUp className="w-5 h-5" />
              {schedule.length > 0 ? 'Regenerate' : 'Generate Schedule'}
            </button>
            {schedule.length > 0 && (
              <button
                onClick={onClear}
                className="px-6 py-3 border-2 border-red-600 text-red-600 rounded-xl hover:bg-red-50 transition-colors flex items-center gap-2"
              >
                Clear Schedule
              </button>
            )}
          </div>
        </div>

        {tasks.length === 0 && (
          <div className="mt-6 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
            <div className="flex items-center gap-2 text-yellow-800">
              <AlertCircle className="w-5 h-5" />
              <p className="font-semibold">No tasks available. Please add tasks first.</p>
            </div>
          </div>
        )}
      </div>

      {/* Schedule Display */}
      {schedule.length > 0 ? (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Tasks Scheduled</p>
                  <p className="text-2xl font-bold text-gray-800">{schedule.length}/{tasks.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-8 h-8 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Study Time</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {Math.round(schedule.reduce((sum, item) => sum + item.task.duration, 0) / 60)} hours
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-8 h-8 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">Avg Suitability</p>
                  <p className="text-2xl font-bold text-gray-800">
                    {Math.round(schedule.reduce((sum, item) => sum + item.suitability, 0) / schedule.length)}%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Schedule */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Weekly Schedule</h3>
            <div className="space-y-6">
              {days.map(day => {
                const daySchedule = groupedSchedule[day] || [];
                if (daySchedule.length === 0) return null;

                return (
                  <div key={day} className="border-l-4 border-blue-600 pl-6">
                    <h4 className="text-lg font-bold text-gray-800 mb-4">{day}</h4>
                    <div className="space-y-3">
                      {daySchedule.map((item, idx) => (
                        <ScheduleItem key={idx} item={item} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Unscheduled Tasks Warning */}
          {schedule.length < tasks.length && (
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">
                    {tasks.length - schedule.length} Task(s) Not Scheduled
                  </h3>
                  <p className="text-gray-600 mb-3">
                    The following tasks could not be scheduled due to constraints:
                  </p>
                  <div className="space-y-2">
                    {tasks
                      .filter(task => !schedule.find(s => s.task.id === task.id))
                      .map(task => (
                        <div key={task.id} className="bg-yellow-50 p-3 rounded-lg">
                          <p className="font-semibold text-gray-800">{task.name}</p>
                          <p className="text-sm text-gray-600">
                            {task.course} - Due in {task.daysUntilDeadline} days
                          </p>
                        </div>
                      ))}
                  </div>
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Suggestions:</strong>
                    </p>
                    <ul className="text-sm text-blue-700 list-disc list-inside mt-2">
                      <li>Extend your available time slots</li>
                      <li>Adjust task deadlines if possible</li>
                      <li>Reduce task durations or split into smaller sessions</li>
                      <li>Consider prioritizing critical tasks</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-800 mb-2">No Schedule Generated</h3>
          <p className="text-gray-600 mb-6">
          Click &quot;Generate Schedule&quot; to create an optimized study plan
          </p>
        </div>
      )}
    </div>
  );
}

function ScheduleItem({ item }) {
  const getEnergyColor = (energy) => {
    if (energy === 'high') return 'bg-green-100 text-green-700';
    if (energy === 'medium') return 'bg-yellow-100 text-yellow-700';
    return 'bg-orange-100 text-orange-700';
  };

  const getSuitabilityColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-orange-600';
  };

  return (
    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-green-600 text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm">
              ✓
            </div>
            <h4 className="text-lg font-bold text-gray-800">{item.task.name}</h4>
          </div>
          
          <div className="ml-11 space-y-2">
            <p className="text-sm text-gray-600">{item.task.course}</p>
            
            <div className="flex items-center gap-4 text-sm">
              <span className="font-semibold text-gray-700">
                {item.slot.start} - {item.slot.end}
              </span>
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold">
                {item.task.duration} min
              </span>
              <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${getEnergyColor(item.slot.energy)}`}>
                {item.slot.energy.toUpperCase()} Energy
              </span>
            </div>

            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-600">
                Difficulty: <span className="font-semibold">{item.task.difficulty}/10</span>
              </span>
              <span className="text-gray-600">
                Priority: <span className="font-semibold">{item.task.priority}</span>
              </span>
              <span className={`font-semibold ${getSuitabilityColor(item.suitability)}`}>
                Suitability: {item.suitability}%
              </span>
            </div>

            {item.task.recommendations && item.task.recommendations.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-green-200">
                <span className="text-xs text-gray-600 font-semibold">Try:</span>
                {item.task.recommendations.map((rec, idx) => (
                  <span key={idx} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-lg">
                    {rec.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Schedule;

