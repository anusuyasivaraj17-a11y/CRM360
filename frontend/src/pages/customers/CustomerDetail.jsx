import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../../components/Layout';
import api from '../../services/api';

const typeIcons = { call: '📞', email: '✉️', meeting: '🤝', note: '📝' };

const CustomerDetail = () => {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [type, setType] = useState('note');
  const [posting, setPosting] = useState(false);

  const fetchCustomer = async () => {
    try {
      const { data } = await api.get(`/customers/${id}`);
      setCustomer(data.data);
    } catch (err) {
      toast.error('Failed to load customer');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const addInteraction = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setPosting(true);
    try {
      await api.post(`/customers/${id}/interactions`, { type, description: note });
      setNote('');
      fetchCustomer();
      toast.success('Interaction logged');
    } catch (err) {
      toast.error('Failed to log interaction');
    } finally {
      setPosting(false);
    }
  };

  if (loading) return <Layout><p className="text-gray-500">Loading...</p></Layout>;
  if (!customer) return <Layout><p className="text-gray-500">Customer not found</p></Layout>;

  return (
    <Layout>
      <Link to="/customers" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft size={16} /> Back to Customers
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1 h-fit">
          <div className="h-14 w-14 rounded-full bg-primary-600 text-white flex items-center justify-center text-xl font-bold mb-3">
            {customer.name.charAt(0).toUpperCase()}
          </div>
          <h1 className="text-xl font-bold text-gray-800">{customer.name}</h1>
          {customer.company && (
            <p className="text-gray-500 flex items-center gap-1.5 mt-1 text-sm"><Building2 size={14} /> {customer.company}</p>
          )}
          {customer.email && (
            <p className="text-gray-500 flex items-center gap-1.5 mt-1 text-sm"><Mail size={14} /> {customer.email}</p>
          )}
          {customer.phone && (
            <p className="text-gray-500 flex items-center gap-1.5 mt-1 text-sm"><Phone size={14} /> {customer.phone}</p>
          )}
          <div className="mt-4 pt-4 border-t space-y-2 text-sm">
            <p><span className="text-gray-400">Source:</span> {customer.source}</p>
            <p><span className="text-gray-400">Assigned to:</span> {customer.assignedTo?.name || '-'}</p>
            <p><span className="text-gray-400">Created by:</span> {customer.createdBy?.name || '-'}</p>
            <p><span className="text-gray-400">Added:</span> {new Date(customer.createdAt).toLocaleDateString()}</p>
          </div>
          {customer.notes && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-gray-400 text-sm mb-1">Notes</p>
              <p className="text-sm text-gray-700">{customer.notes}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-3">Log an Interaction</h2>
            <form onSubmit={addInteraction} className="space-y-3">
              <div className="flex gap-3">
                <select className="input w-40" value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="note">Note</option>
                  <option value="call">Call</option>
                  <option value="email">Email</option>
                  <option value="meeting">Meeting</option>
                </select>
                <input
                  className="input flex-1"
                  placeholder="What happened?"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <button type="submit" disabled={posting} className="btn-primary">
                {posting ? 'Logging...' : 'Add to History'}
              </button>
            </form>
          </div>

          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-3">Interaction History</h2>
            <div className="space-y-3">
              {customer.interactions?.length === 0 && (
                <p className="text-sm text-gray-400">No interactions logged yet</p>
              )}
              {customer.interactions?.map((i, idx) => (
                <div key={idx} className="flex gap-3 pb-3 border-b last:border-b-0">
                  <span className="text-lg">{typeIcons[i.type]}</span>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">{i.description}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {i.createdBy?.name || 'Unknown'} • {new Date(i.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CustomerDetail;
