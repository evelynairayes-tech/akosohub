import { useState, useEffect } from 'react';
import { 
  Zap, 
  Calculator, 
  Truck, 
  Wrench, 
  Sun, 
  Battery, 
  TrendingUp, 
  MapPin, 
  Calendar,
  Plus,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

export default function SkyHarvest() {
  const { activeTenant } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!activeTenant?.id) return;
    const q = query(
      collection(db, 'projects'),
      where('tenantId', '==', activeTenant.id),
      where('type', '==', 'solar')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [activeTenant]);

  const energyData = [
    { time: '06:00', production: 0, consumption: 2 },
    { time: '09:00', production: 4, consumption: 3 },
    { time: '12:00', production: 12, consumption: 5 },
    { time: '15:00', production: 10, consumption: 4 },
    { time: '18:00', production: 2, consumption: 6 },
    { time: '21:00', production: 0, consumption: 4 },
  ];

  return (
    <div className="space-y-8">
      {/* Tabs */}
      <div className="flex items-center gap-2 p-1 bg-gray-100 rounded-2xl w-fit">
        {['overview', 'calculator', 'installations', 'maintenance'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all capitalize ${
              activeTab === tab ? 'bg-white text-green-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Stats */}
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Total Capacity', value: '450 kW', icon: <Sun className="text-yellow-500" /> },
                { label: 'Energy Produced', value: '1,240 kWh', icon: <Zap className="text-green-500" /> },
                { label: 'Active Projects', value: projects.length, icon: <Truck className="text-blue-500" /> },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="p-3 bg-gray-50 rounded-xl w-fit mb-4">{stat.icon}</div>
                  <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                  <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
                </div>
              ))}
            </div>

            {/* Production Chart */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Energy Production vs Consumption</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={energyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Line type="monotone" dataKey="production" stroke="#22c55e" strokeWidth={3} dot={false} />
                    <Line type="monotone" dataKey="consumption" stroke="#ef4444" strokeWidth={3} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Projects Sidebar */}
          <div className="space-y-6">
            <div className="bg-[#0f172a] p-6 rounded-2xl text-white">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold">Active Installations</h3>
                <button className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all">
                  <Plus size={18} />
                </button>
              </div>
              <div className="space-y-4">
                {projects.slice(0, 3).map((project) => (
                  <div key={project.id} className="p-4 bg-white/5 rounded-xl border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-green-400 uppercase tracking-wider">{project.status}</span>
                      <span className="text-[10px] text-gray-400">{new Date(project.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-bold text-sm mb-1">{project.name}</h4>
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <MapPin size={10} />
                      Lagos, Nigeria
                    </p>
                    <div className="mt-4 w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-green-500 h-full w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-6 py-3 text-sm font-bold text-gray-400 hover:text-white transition-all flex items-center justify-center gap-2">
                View All Projects
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Maintenance Alerts</h3>
              <div className="space-y-4">
                {[
                  { title: 'Inverter Check', client: 'John Doe', priority: 'high' },
                  { title: 'Panel Cleaning', client: 'Tech Corp', priority: 'medium' },
                ].map((alert, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className={`p-2 rounded-lg ${alert.priority === 'high' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                      <AlertTriangle size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{alert.title}</p>
                      <p className="text-xs text-gray-500">{alert.client}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'calculator' && (
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Calculator className="text-green-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Solar Project Calculator</h2>
            <p className="text-gray-500 mt-2">Estimate capacity, cost, and ROI for your next installation.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Monthly Energy Consumption (kWh)</label>
                <input type="number" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none" placeholder="e.g. 500" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Roof Area Available (sqm)</label>
                <input type="number" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none" placeholder="e.g. 50" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Battery Backup Required?</label>
                <select className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none">
                  <option>No Backup</option>
                  <option>4 Hours</option>
                  <option>8 Hours</option>
                  <option>Full Night</option>
                </select>
              </div>
              <button className="w-full py-4 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20">
                Calculate Estimate
              </button>
            </div>

            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Estimated Results</h3>
              <div className="space-y-4">
                {[
                  { label: 'Recommended Capacity', value: '5.2 kW' },
                  { label: 'Number of Panels', value: '14 Units' },
                  { label: 'Estimated Cost', value: '₦2,450,000' },
                  { label: 'Payback Period', value: '4.2 Years' },
                  { label: 'CO2 Saved / Year', value: '3.8 Tons' },
                ].map((res, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-0">
                    <span className="text-sm text-gray-500">{res.label}</span>
                    <span className="text-sm font-bold text-gray-900">{res.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
