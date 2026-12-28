import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  ShieldCheck,
  Users,
  Terminal,
  Activity,
  Trash2,
  Edit,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

const AdminPanel = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [systemActivity, setSystemActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const { data: usersData } = await api.get('/admin/users');
      const { data: logsData } = await api.get('/admin/logs');

      setUsers(usersData || []);
      setLogs(logsData.logs || []);
      setSystemActivity(logsData.systemActivity || []);
    } catch (err) {
      toast.error('Failed to load admin management logs');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'Admin' ? 'User' : 'Admin';
    try {
      await api.put(`/admin/users/${userId}`, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      fetchAdminData();
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  const changeStatus = async account => {
    const status = account.status === 'Active' ? 'Suspended' : 'Active';
    try {
      await api.put('/admin/users/' + account._id, { status });
      await fetchAdminData();
    } catch { toast.error('Cannot change this account'); }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Permanently delete this user account?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User account deleted');
      fetchAdminData();
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-emerald-300 uppercase tracking-widest">
            Role-Based Admin Console
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Admin Panel & System Control
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          User Account Governance, Campaign Execution Audit, and Real-time System Terminal Logs.
        </p>
      </div>

      {/* User Management Table */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 text-white">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Registered User Accounts ({users.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Company</th>
                <th className="p-3">Role</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-white">{u.name}</td>
                  <td className="p-3 font-mono text-indigo-400">{u.email}</td>
                  <td className="p-3">{u.companyName || '—'}</td>
                  <td className="p-3">
                    <button
                      disabled={u._id === user._id} onClick={() => handleToggleRole(u._id, u.role)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all ${
                        u.role === 'Admin'
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                          : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                      }`}
                    >
                      {u.role} {u._id === user._id ? '(You)' : '(Click to Switch)'}
                    </button>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {u.status || 'Active'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    {u._id !== user._id && <button className="mr-3 text-indigo-300" onClick={() => changeStatus(u)}>
                      {u.status === 'Active' ? 'Suspend' : 'Reactivate'}
                    </button>}
                    <button
                      disabled={u._id === user._id} onClick={() => handleDeleteUser(u._id)}
                      className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-900/40"
                      title="Delete User"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Activity & Terminal Logs */}
      <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl space-y-4 text-white">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base font-bold flex items-center gap-2 font-mono text-emerald-400">
            <Terminal className="w-4 h-4" />
            Live System & Campaign Execution Terminal Logs
          </h2>
          <span className="text-xs text-slate-500 font-mono">STATUS: 200 OK</span>
        </div>

        <div className="bg-slate-900/90 p-4 rounded-xl font-mono text-xs text-slate-300 space-y-2 max-h-60 overflow-y-auto border border-slate-800">
          {systemActivity.map((act, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="text-slate-500">[{new Date(act.timestamp).toLocaleTimeString()}]</span>
              <span className={act.level === 'SUCCESS' ? 'text-emerald-400' : 'text-indigo-400'}>
                [{act.level}]
              </span>
              <span>{act.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
