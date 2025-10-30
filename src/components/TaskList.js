import React, { useState } from 'react';
import { Target, Clock, AlertCircle, CheckCircle, Trash2, Edit2, Info, X } from 'lucide-react';
import TaskForm from './TaskForm';

function TaskList({ tasks, onDelete, onEdit }) {
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);

  const getPriorityColor = (priority) => {
    if (priority >= 80) return 'text-red-600 bg-red-50 border-red-200';
    if (priority >= 60) return 'text-orange-600 bg-orange-50 border-orange-200';
    if (priority >= 40) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  const getPriorityLabel = (priority) => {
    if (priority >= 80) return 'Critical';
    if (priority >= 60) return 'High';
    if (priority >= 40) return 'Medium';
    return 'Low';
  };

  if (editingTask) {
    return (
      <TaskForm
        initialData={editingTask}
        onSubmit={(data) => {
          onEdit(editingTask.id, data);
          setEditingTask(null);
        }}
        onCancel={() => setEditingTask(null)}
      />
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
        <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-gray-800 mb-2">No Tasks Yet</h3>
        <p className="text-gray-600">Click &quot;Add New Task&quot; to get started</p>
      </div>
    );
  }

  const sortedTasks = [...tasks].sort((a, b) => b.priority - a.priority);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Target className="w-6 h-6 text-blue-600" />
          All Tasks ({tasks.length})
        </h2>

        <div className="space-y-4">
          {sortedTasks.map((task) => (
            <div
              key={task.id}
              className="border-2 border-gray-100 rounded-xl p-6 hover:border-blue-200 transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-xl font-bold text-gray-800">{task.name}</h3>
                    <span className={`px-3 py-1 rounded-lg text-sm font-semibold border-2 ${getPriorityColor(task.priority)}`}>
                      {getPriorityLabel(task.priority)}
                    </span>
                    <span className="px-3 py-1 rounded-lg text-sm font-semibold bg-gray-100 text-gray-700">
                      {task.type}
                    </span>
                  </div>

                  <p className="text-gray-600 mb-4">{task.course}</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span className="text-gray-700">{task.duration} min</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <AlertCircle className="w-4 h-4 text-orange-600" />
                      <span className="text-gray-700">Difficulty: {task.difficulty}/10</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-gray-700">Understanding: {task.understanding}%</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Target className="w-4 h-4 text-purple-600" />
                      <span className="text-gray-700">Due: {task.deadline.toLocaleDateString()}</span>
                    </div>
                  </div>

                  {task.recommendations && task.recommendations.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-600 font-semibold">Recommended:</span>
                      {task.recommendations.map((rec, idx) => (
                        <span key={idx} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-lg">
                          {rec.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 ml-4">
                  <div className="text-right mb-2">
                    <div className="text-3xl font-bold text-blue-600">{task.priority}</div>
                    <div className="text-xs text-gray-500">Priority Score</div>
                  </div>
                  <button
                    onClick={() => setSelectedTask(task)}
                    className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                    title="View Details"
                  >
                    <Info className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setEditingTask(task)}
                    className="p-2 bg-yellow-100 text-yellow-600 rounded-lg hover:bg-yellow-200 transition-colors"
                    title="Edit Task"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to delete this task?')) {
                        onDelete(task.id);
                      }
                    }}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                    title="Delete Task"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Task Details</h3>
              <button
                onClick={() => setSelectedTask(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="space-y-4">
              <DetailRow label="Task Name" value={selectedTask.name} />
              <DetailRow label="Course" value={selectedTask.course} />
              <DetailRow label="Type" value={selectedTask.type} />
              <DetailRow label="Difficulty" value={`${selectedTask.difficulty}/10`} />
              <DetailRow label="Understanding" value={`${selectedTask.understanding}%`} />
              <DetailRow label="Priority Score" value={`${selectedTask.priority} (${getPriorityLabel(selectedTask.priority)})`} />
              <DetailRow label="Recommended Duration" value={`${selectedTask.duration} minutes`} />
              <DetailRow label="Deadline" value={selectedTask.deadline.toLocaleDateString()} />
              <DetailRow label="Days Until Deadline" value={`${selectedTask.daysUntilDeadline} days`} />
              <DetailRow label="Created" value={selectedTask.createdAt.toLocaleString()} />
              
              {selectedTask.recommendations && selectedTask.recommendations.length > 0 && (
                <div>
                  <p className="font-semibold text-gray-700 mb-2">Recommended Study Techniques:</p>
                  <div className="space-y-2">
                    {selectedTask.recommendations.map((rec, idx) => (
                      <div key={idx} className="bg-purple-50 p-3 rounded-lg">
                        <p className="font-semibold text-purple-700">{rec.name}</p>
                        <p className="text-sm text-gray-600">Effectiveness: {(rec.effectiveness * 100).toFixed(0)}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedTask(null)}
              className="mt-6 w-full bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100">
      <span className="font-semibold text-gray-700">{label}:</span>
      <span className="text-gray-600">{value}</span>
    </div>
  );
}

export default TaskList;