import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';
import { CheckSquare, Plus, Clock, Calendar, Check, Trash2 } from 'lucide-react';

const FollowUps = () => {
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leads, setLeads] = useState([]);

  const [formData, setFormData] = useState({
    leadId: '',
    dueDate: '',
    note: '',
    priority: 'Medium',
  });

  const fetchFollowUps = async () => {
    try {
      setLoading(true);
      const [fRes, lRes] = await Promise.all([
        api.get('/followups'),
        api.get('/leads?limit=100'),
      ]);
      setFollowUps(fRes.data);
      setLeads(lRes.data.leads || []);
      if (lRes.data.leads?.length > 0) {
        setFormData((prev) => ({ ...prev, leadId: lRes.data.leads[0]._id }));
      }
    } catch (err) {
      toast.error('Failed to load follow-up tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!formData.leadId || !formData.dueDate || !formData.note) {
      toast.error('Please fill out all required task fields');
      return;
    }

    try {
      await api.post('/followups', formData);
      toast.success('Follow-up reminder created');
      setIsModalOpen(false);
      fetchFollowUps();
    } catch (err) {
      toast.error('Error creating follow-up task');
    }
  };

  const handleToggleComplete = async (task) => {
    const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await api.put(`/followups/${task._id}`, { status: newStatus });
      toast.success(`Task marked as ${newStatus}`);
      fetchFollowUps();
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await api.delete(`/followups/${id}`);
      toast.success('Task removed');
      fetchFollowUps();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Follow-up Reminders & Outreach Tasks
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Never miss a prospect touchpoint. Schedule follow-ups and track scheduled demo calls.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-brand-500 hover:bg-brand-600 shadow-glow flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Reminder
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="space-y-4">
          {followUps.length === 0 ? (
            <div className="glass-panel p-8 text-center rounded-2xl text-slate-400">
              No upcoming follow-up reminders scheduled.
            </div>
          ) : (
            followUps.map((task) => {
              const isCompleted = task.status === 'Completed';
              return (
                <div
                  key={task._id}
                  className={`glass-card p-5 rounded-2xl flex items-start justify-between gap-4 transition-all ${
                    isCompleted ? 'opacity-60 bg-slate-100/40 dark:bg-slate-900/40' : ''
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1">
                    <button
                      onClick={() => handleToggleComplete(task)}
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-colors mt-0.5 ${
                        isCompleted
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-700 text-transparent hover:border-brand-500'
                      }`}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-bold text-sm text-slate-900 dark:text-white ${isCompleted ? 'line-through' : ''}`}>
                          {task.leadId?.contactName ? `${task.leadId.contactName} (${task.leadId.companyName})` : 'Prospect Task'}
                        </span>
                        <Badge status={task.priority} />
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {task.note}
                      </p>

                      <div className="text-[11px] text-slate-400 flex items-center gap-2 pt-1">
                        <Calendar className="w-3.5 h-3.5 text-brand-500" />
                        <span>Due: {new Date(task.dueDate).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteTask(task._id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Task Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Follow-up Task">
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Select Prospect Lead *
            </label>
            <select
              value={formData.leadId}
              onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
            >
              {leads.map((l) => (
                <option key={l._id} value={l._id}>
                  {l.contactName} - {l.companyName} ({l.email})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Due Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Reminder Note *
            </label>
            <textarea
              rows={3}
              required
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              placeholder="e.g. Send demo video recording and calendar booking link."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 shadow-glow"
            >
              Save Reminder
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FollowUps;
