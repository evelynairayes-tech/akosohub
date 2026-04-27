import { useState, useEffect } from 'react';
import { 
  UserCircle, 
  UserPlus, 
  Search, 
  Filter, 
  MoreVertical, 
  Mail, 
  Phone, 
  Briefcase, 
  DollarSign,
  TrendingUp,
  CheckCircle2,
  Clock,
  MessageSquare,
  Download,
  ArrowUpRight
} from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { DataTable } from '../../components/DataTable';
import { Lead } from '../../types';

export default function Fiezta() {
  const { activeTenant } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeTenant?.id) return;
    const q = query(
      collection(db, 'leads'),
      where('tenantId', '==', activeTenant.id),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLeads(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [activeTenant]);

  const columns = [
    {
      header: 'Client / Lead',
      accessor: (item: Lead) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-600">
            {item.name?.charAt(0) || '?'}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">{item.name || 'Unnamed'}</p>
            <p className="text-[10px] text-gray-500">{item.email}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (item: Lead) => (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
          item.status === 'converted' ? 'bg-green-100 text-green-600' :
          item.status === 'qualified' ? 'bg-blue-100 text-blue-600' :
          item.status === 'lost' ? 'bg-red-100 text-red-600' :
          'bg-yellow-100 text-yellow-600'
        }`}>
          {item.status?.replace('_', ' ') || 'Unknown'}
        </span>
      )
    },
    {
      header: 'Source',
      accessor: 'source' as keyof Lead
    },
    {
      header: 'Created',
      accessor: (item: Lead) => (
        <span className="text-xs text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</span>
      )
    }
  ];

  const bulkActions = [
    {
      label: 'Mark Qualified',
      icon: <CheckCircle2 size={14} />,
      onClick: async (items: Lead[]) => {
        for (const item of items) {
          await updateDoc(doc(db, 'leads', item.id), { status: 'qualified' });
        }
      }
    },
    {
      label: 'Mark Lost',
      icon: <Clock size={14} />,
      onClick: async (items: Lead[]) => {
        for (const item of items) {
          await updateDoc(doc(db, 'leads', item.id), { status: 'lost' });
        }
      },
      variant: 'danger' as const
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">CRM & Lead Tracking</h2>
          <p className="text-sm text-gray-500">Manage your sales pipeline and client relationships.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all">
            <Download size={18} />
            Export Leads
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20">
            <UserPlus size={18} />
            Add Lead
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Leads', value: leads.length, icon: <UserCircle className="text-blue-500" /> },
          { label: 'Converted', value: leads.filter(l => l.status === 'converted').length, icon: <TrendingUp className="text-green-500" /> },
          { label: 'Qualified', value: leads.filter(l => l.status === 'qualified').length, icon: <CheckCircle2 className="text-purple-500" /> },
          { label: 'Conversion Rate', value: `${leads.length ? Math.round((leads.filter(l => l.status === 'converted').length / leads.length) * 100) : 0}%`, icon: <ArrowUpRight className="text-orange-500" /> },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="p-3 bg-gray-50 rounded-xl w-fit mb-4">{stat.icon}</div>
            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <DataTable 
        data={leads} 
        columns={columns} 
        bulkActions={bulkActions}
        searchPlaceholder="Search leads by name, email, or source..."
      />
    </div>
  );
}
