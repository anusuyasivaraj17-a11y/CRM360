import { useEffect, useState } from 'react';
import { Plus, Check, Trash2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import api from '../../services/api';

const emptyForm = { title: '', description: '', dueDate: '', priority: 'Medium', assignedTo: '' };

const priorityColors = {
  Low: 'bg-gray-100 text-gray-600',
  Medium: 'bg-blue-100 text-blue-600',
  High: 'bg-red-100 text-red-600',
};

const statusColors = {
  Pending: 'bg-gray-100 text-gray-600',
  'In Progress': 'bg-amber-100 text-amber-700',
  Completed: 'bg-green-100 text-green-700',
};

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/tasks', { params: { status, limit: 50 } });
      setTasks(data.data);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data.data);
    } catch (err) {
      // silent
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/tasks', form);
      toast.success('Task created');
      setModalOpen(false);
      setForm(emptyForm);
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      if (newStatus === 'Completed') {
        await api.put(`/tasks/${id}/complete`);
      } else {
        await api.put(`/tasks/${id}`, { status: newStatus });
      }
      fetchTasks();
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted');
      fetchTasks();
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  const isOverdue = (task) => task.status !== 'Completed' && new Date(task.dueDate) < new Date();

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Tasks</h1>
          <p className="text-gray-500 text-sm">Track and manage your team's daily tasks</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary"><Plus size={16} /> New Task</button>
      </div>

      <div className="flex gap-2 mb-4">
        {['', 'Pending', 'In Progress', 'Completed'].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${status === s ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <p className="text-gray-500">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="text-gray-400 text-center py-6">No tasks found</p>
        ) : (
          <div className="space-y-2">
            {tasks.map((t) => (
              <div key={t._id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                <button
                  onClick={() => updateStatus(t._id, t.status === 'Completed' ? 'Pending' : 'Completed')}
                  className={`h-6 w-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    t.status === 'Completed' ? 'bg-green-500 border-green-500' : 'border-gray-300'
                  }`}
                >
                  {t.status === 'Completed' && <Check size={14} className="text-white" />}
                </button>

                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${t.status === 'Completed' ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                    {t.title}
                  </p>
                  {t.description && <p className="text-xs text-gray-400 truncate">{t.description}</p>}
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`text-xs flex items-center gap-1 ${isOverdue(t) ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                      <Clock size={12} /> {new Date(t.dueDate).toLocaleDateString()}
                    </span>
                    <span className="text-xs text-gray-400">• {t.assignedTo?.name}</span>
                    {t.relatedLead && <span className="text-xs text-gray-400">• Lead: {t.relatedLead.name}</span>}
                  </div>
                </div>

                <span className={`badge ${priorityColors[t.priority]}`}>{t.priority}</span>
                <select
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1"
                  value={t.status}
                  onChange={(e) => updateStatus(t._id, e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
                <button onClick={() => deleteTask(t._id)} className="p-1.5 rounded hover:bg-red-50 text-red-400">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <Modal title="New Task" onClose={() => setModalOpen(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="label">Title *</label>
              <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Due Date *</label>
                <input type="date" required className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
              <div>
                <label className="label">Priority</label>
                <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Assign To</label>
              <select className="input" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                <option value="">Myself</option>
                {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Create Task'}</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
};

export default TaskList;
