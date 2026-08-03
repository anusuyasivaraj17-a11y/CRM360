import { useEffect, useState } from 'react';
import { Users, Target, CheckSquare, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Layout from '../../components/Layout';
import api from '../../services/api';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="card flex items-center gap-4">
    <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${color}`}>
      <Icon size={22} className="text-white" />
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

const statusColors = {
  New: 'bg-gray-100 text-gray-700',
  Contacted: 'bg-blue-100 text-blue-700',
  Qualified: 'bg-purple-100 text-purple-700',
  'Proposal Sent': 'bg-amber-100 text-amber-700',
  Won: 'bg-green-100 text-green-700',
  Lost: 'bg-red-100 text-red-700',
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/dashboard');
        setStats(data.data);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <Layout>
        <p className="text-gray-500">Loading dashboard...</p>
      </Layout>
    );
  }

  const chartData = (stats?.salesOverview || []).map((s) => ({
    stage: s._id,
    count: s.count,
    value: s.totalValue,
  }));

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 text-sm">Overview of your sales activity</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Users} label="Total Customers" value={stats.totalCustomers} color="bg-primary-600" />
        <StatCard icon={Target} label="Active Leads" value={stats.activeLeads} color="bg-purple-600" />
        <StatCard icon={CheckSquare} label="Pending Tasks" value={stats.pendingTasks} color="bg-amber-500" />
        <StatCard icon={TrendingUp} label="Closed Deals" value={stats.closedDeals} color="bg-green-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2">
          <h2 className="font-semibold text-gray-800 mb-4">Sales Pipeline Overview</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="stage" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#3b66f5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4">Upcoming Tasks</h2>
          <div className="space-y-3">
            {stats.upcomingTasks?.length === 0 && (
              <p className="text-sm text-gray-400">No pending tasks 🎉</p>
            )}
            {stats.upcomingTasks?.map((t) => (
              <div key={t._id} className="flex items-center justify-between text-sm border-b last:border-b-0 pb-2">
                <div>
                  <p className="font-medium text-gray-700">{t.title}</p>
                  <p className="text-xs text-gray-400">
                    Due {new Date(t.dueDate).toLocaleDateString()} • {t.assignedTo?.name}
                  </p>
                </div>
                <span className="badge bg-gray-100 text-gray-600">{t.priority}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card mt-6">
        <h2 className="font-semibold text-gray-800 mb-4">Recent Leads</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-2 font-medium">Name</th>
                <th className="pb-2 font-medium">Company</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Assigned To</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentLeads?.map((lead) => (
                <tr key={lead._id} className="border-b last:border-b-0">
                  <td className="py-2.5">{lead.name}</td>
                  <td className="py-2.5 text-gray-500">{lead.company || '-'}</td>
                  <td className="py-2.5">
                    <span className={`badge ${statusColors[lead.status]}`}>{lead.status}</span>
                  </td>
                  <td className="py-2.5 text-gray-500">{lead.assignedTo?.name || '-'}</td>
                </tr>
              ))}
              {stats.recentLeads?.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-gray-400">
                    No leads yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
