import { useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const stages = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost'];
const stageColors = {
  New: 'border-t-gray-400',
  Contacted: 'border-t-blue-400',
  Qualified: 'border-t-purple-400',
  'Proposal Sent': 'border-t-amber-400',
  Won: 'border-t-green-500',
  Lost: 'border-t-red-400',
};

const emptyForm = { name: '', email: '', phone: '', company: '', value: 0, source: 'other', followUpDate: '' };

const LeadPipeline = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pipeline, setPipeline] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [draggedLead, setDraggedLead] = useState(null);

  const fetchPipeline = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/leads/pipeline');
      setPipeline(data.data);
    } catch (err) {
      toast.error('Failed to load pipeline');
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
    fetchPipeline();
    fetchUsers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/leads', form);
      toast.success('Lead created');
      setModalOpen(false);
      setForm(emptyForm);
      fetchPipeline();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create lead');
    } finally {
      setSaving(false);
    }
  };

  const handleDrop = async (stage) => {
    if (!draggedLead || draggedLead.status === stage) return;
    try {
      await api.put(`/leads/${draggedLead._id}`, { status: stage });
      toast.success(`Moved to ${stage}`);
      fetchPipeline();
    } catch (err) {
      toast.error('Failed to update lead status');
    } finally {
      setDraggedLead(null);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Sales Pipeline</h1>
          <p className="text-gray-500 text-sm">Drag leads between stages to update their status</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchPipeline} className="btn-secondary"><RefreshCw size={16} /></button>
          <button onClick={() => setModalOpen(true)} className="btn-primary"><Plus size={16} /> New Lead</button>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading pipeline...</p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => (
            <div
              key={stage}
              className={`flex-shrink-0 w-72 bg-gray-100 rounded-xl border-t-4 ${stageColors[stage]}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(stage)}
            >
              <div className="flex items-center justify-between px-3 py-2.5">
                <h3 className="font-semibold text-sm text-gray-700">{stage}</h3>
                <span className="text-xs bg-white rounded-full px-2 py-0.5 text-gray-500">
                  {pipeline[stage]?.length || 0}
                </span>
              </div>
              <div className="p-2 space-y-2 min-h-[100px]">
                {pipeline[stage]?.map((lead) => (
                  <div
                    key={lead._id}
                    draggable
                    onDragStart={() => setDraggedLead(lead)}
                    onClick={() => navigate(`/leads/${lead._id}`)}
                    className="bg-white rounded-lg p-3 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <p className="font-medium text-sm text-gray-800">{lead.name}</p>
                    {lead.company && <p className="text-xs text-gray-400">{lead.company}</p>}
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-medium text-green-600">
                        {lead.value ? `$${lead.value.toLocaleString()}` : ''}
                      </span>
                      <span className="text-xs text-gray-400">{lead.assignedTo?.name}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal title="New Lead" onClose={() => setModalOpen(false)} wide>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Name *</label>
              <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Company</label>
              <input className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="label">Estimated Value ($)</label>
              <input type="number" min="0" className="input" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} />
            </div>
            <div>
              <label className="label">Follow-up Date</label>
              <input type="date" className="input" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} />
            </div>
            <div>
              <label className="label">Source</label>
              <select className="input" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                <option value="website">Website</option>
                <option value="referral">Referral</option>
                <option value="social_media">Social Media</option>
                <option value="cold_call">Cold Call</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Assign To</label>
              <select className="input" value={form.assignedTo || ''} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                <option value="">Myself</option>
                {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Create Lead'}</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
};

export default LeadPipeline;
