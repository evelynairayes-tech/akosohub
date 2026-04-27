import { useState, useEffect } from 'react';
import { 
  Users, 
  Building2, 
  DollarSign, 
  TrendingUp, 
  Search, 
  Filter, 
  MoreVertical, 
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';
import { collection, query, getDocs, doc, updateDoc, onSnapshot, writeBatch, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'motion/react';
import { WEBSITE_THEMES } from '../constants/themes';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export default function SuperAdminPortal() {
  const [tenants, setTenants] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalTenants: 0,
    activeSubscriptions: 0,
    totalRevenue: 0,
    systemHealth: 98.5
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'tenants'), (snapshot) => {
      const tenantList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTenants(tenantList);
      
      // Calculate stats
      const active = tenantList.filter((t: any) => t.subscription?.status === 'active').length;
      const revenue = tenantList.reduce((acc: number, t: any) => {
        const planPrices: any = { basic: 2000, pro: 5000, enterprise: 15000 };
        return acc + (planPrices[t.subscription?.plan] || 0);
      }, 0);

      setStats({
        totalTenants: tenantList.length,
        activeSubscriptions: active,
        totalRevenue: revenue,
        systemHealth: 99.9
      });
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const toggleTenantStatus = async (tenantId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await updateDoc(doc(db, 'tenants', tenantId), {
        'subscription.status': newStatus
      });
    } catch (error) {
      console.error("Error updating tenant status:", error);
    }
  };

  const revenueData = [
    { name: 'Jan', revenue: 4000 },
    { name: 'Feb', revenue: 3000 },
    { name: 'Mar', revenue: 5000 },
    { name: 'Apr', revenue: 8000 },
    { name: 'May', revenue: 12000 },
    { name: 'Jun', revenue: 15000 },
  ];

  const filteredTenants = tenants.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const seedThemes = async () => {
    try {
      const batch = writeBatch(db);
      
      WEBSITE_THEMES.forEach(theme => {
        const productRef = doc(collection(db, 'products'), theme.id);
        batch.set(productRef, {
          name: theme.name,
          description: theme.description,
          price: theme.price,
          category: 'website_theme',
          imageUrl: `https://picsum.photos/seed/${theme.id}/800/600`,
          tenantId: 'system', // Special ID for system-wide products
          createdAt: new Date().toISOString()
        });
      });

      await batch.commit();
      alert('15 Website Themes seeded successfully to the marketplace!');
    } catch (error) {
      console.error("Error seeding themes:", error);
      alert('Failed to seed themes.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Super Admin Portal</h2>
          <p className="text-sm text-gray-500">System-wide monitoring and management.</p>
        </div>
        <button 
          onClick={seedThemes}
          className="px-4 py-2 bg-[#0f172a] text-white font-bold rounded-xl hover:bg-black transition-all shadow-lg flex items-center gap-2"
        >
          <Building2 size={18} />
          Seed Marketplace Themes
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Tenants', value: stats.totalTenants, icon: <Building2 className="text-blue-500" />, trend: '+12%' },
          { label: 'Active Subs', value: stats.activeSubscriptions, icon: <CheckCircle2 className="text-green-500" />, trend: '+5%' },
          { label: 'Monthly Revenue', value: `₦${stats.totalRevenue.toLocaleString()}`, icon: <DollarSign className="text-yellow-500" />, trend: '+18%' },
          { label: 'System Health', value: `${stats.systemHealth}%`, icon: <Activity className="text-purple-500" />, trend: 'Stable' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gray-50 rounded-xl">{stat.icon}</div>
              <span className="text-xs font-bold text-green-500 bg-green-50 px-2 py-1 rounded-full">
                {stat.trend}
              </span>
            </div>
            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">Global Revenue Growth</h3>
          <select className="text-sm border-gray-200 rounded-lg focus:ring-green-500">
            <option>Last 6 Months</option>
            <option>Last Year</option>
          </select>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tenant Management Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-gray-900">Tenant Management</h3>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search tenants..."
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none w-full md:w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-xl border border-gray-200">
              <Filter size={18} />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">Company</th>
                <th className="px-6 py-4 font-bold">Admin</th>
                <th className="px-6 py-4 font-bold">Plan</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Revenue</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTenants.map((tenant) => (
                <tr key={tenant.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center font-bold text-gray-500">
                        {tenant.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{tenant.name}</p>
                        <p className="text-xs text-gray-500">ID: {tenant.id.slice(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-600">{tenant.ownerEmail || 'N/A'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                      tenant.subscription?.plan === 'enterprise' ? 'bg-purple-100 text-purple-600' :
                      tenant.subscription?.plan === 'pro' ? 'bg-blue-100 text-blue-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {tenant.subscription?.plan || 'Basic'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        tenant.subscription?.status === 'active' ? 'bg-green-500' : 'bg-red-500'
                      }`} />
                      <span className="text-sm text-gray-600 capitalize">{tenant.subscription?.status || 'Active'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-gray-900">
                      ₦{((tenant.subscription?.plan === 'enterprise' ? 15000 : 
                         tenant.subscription?.plan === 'pro' ? 5000 : 2000)).toLocaleString()}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => toggleTenantStatus(tenant.id, tenant.subscription?.status || 'active')}
                        className={`p-2 rounded-lg transition-colors ${
                          tenant.subscription?.status === 'active' 
                            ? 'text-red-500 hover:bg-red-500/10' 
                            : 'text-green-500 hover:bg-green-500/10'
                        }`}
                        title={tenant.subscription?.status === 'active' ? 'Suspend' : 'Activate'}
                      >
                        {tenant.subscription?.status === 'active' ? <ShieldAlert size={18} /> : <CheckCircle2 size={18} />}
                      </button>
                      <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Activity({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}
