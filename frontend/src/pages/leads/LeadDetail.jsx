import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import api from '../../services/api';

const stages = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Won', 'Lost'];

const LeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [posting, setPosting] = useState(false);
  const [converting, setConverting] = useState(false);

  const fetchLead = async () => {
    try {
      const { data } = await api.get(`/leads/${id}`);
      setLead(data.data);
    } catch (err) {
      toast.error('Failed to load lead');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const changeStatus = async (status) => {
    try {
      await api.put(`/leads/${id}`, { status });
      toast.success(`Status updated to ${status}`);
      fetchLead();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setPosting(true);
    try {
      await api.post(`/leads/${id}/notes`, { text: note });
      setNote('');
      fetchLead();
    } catch (err) {
      toast.error('Failed to add note');
    } finally {
      setPosting(false);
    }
  };

  const convertToCustomer = async () => {
    if (!window.confirm('Convert this lead into a customer?')) return;
    setConverting(true);
    try {
      const { data } = await api.post(`/leads/${id}/convert`);
      toast.success('Lead converted to customer!');
      navigate(`/customers/${data.data.customer._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Conversion failed');
    } finally {
      setConverting(false);
    }
  };

  if (loading) return <Layout><p className="text-gray-500">Loading...</p></Layout>;
  if (!lead) return <Layout><p className="text-gray-500">Lead not found</p></Layout>;

  return (
    <Layout>
      <Link to="/leads" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft size={16} /> Back to Pipeline
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1 h-fit">
          <h1 className="text-xl font-bold text-gray-800">{lead.name}</h1>
          {lead.company && <p className="text-gray-500 text-sm mt-1">{lead.company}</p>}
          <div className="mt-3 space-y-1.5 text-sm">
            <p><span className="text-gray-400">Email:</span> {lead.email || '-'}</p>
            <p><span className="text-gray-400">Phone:</span> {lead.phone || '-'}</p>
            <p><span className="text-gray-400">Value:</span> {lead.value ? `$${lead.value.toLocaleString()}` : '-'}</p>
            <p><span className="text-gray-400">Source:</span> {lead.source}</p>
            <p><span className="text-gray-400">Assigned to:</span> {lead.assignedTo?.name || '-'}</p>
            {lead.followUpDate && (
              <p><span className="text-gray-400">Follow-up:</span> {new Date(lead.followUpDate).toLocaleDateString()}</p>
            )}
          </div>

          <div className="mt-4 pt-4 border-t">
            <p className="label">Pipeline Stage</p>
            <select
              className="input"
              value={lead.status}
              onChange={(e) => changeStatus(e.target.value)}
              disabled={lead.isConverted}
            >
              {stages.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {!lead.isConverted ? (
            <button onClick={convertToCustomer} disabled={converting} className="btn-primary w-full mt-4">
              <UserPlus size={16} /> {converting ? 'Converting...' : 'Convert to Customer'}
            </button>
          ) : (
            <div className="mt-4 p-3 bg-green-50 text-green-700 text-sm rounded-lg text-center">
              ✓ Already converted to customer
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-3">Add Note / Follow-up</h2>
            <form onSubmit={addNote} className="flex gap-3">
              <input
                className="input flex-1"
                placeholder="Add a note about this lead..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <button type="submit" disabled={posting} className="btn-primary">
                {posting ? 'Adding...' : 'Add'}
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-3">Notes & Follow-up History</h2>
            <div className="space-y-3">
              {lead.notes?.length === 0 && <p className="text-sm text-gray-400">No notes yet</p>}
              {lead.notes?.map((n, idx) => (
                <div key={idx} className="pb-3 border-b last:border-b-0">
                  <p className="text-sm text-gray-800">{n.text}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {n.createdBy?.name || 'Unknown'} • {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default LeadDetail;
