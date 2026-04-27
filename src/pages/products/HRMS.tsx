import { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  MoreVertical, 
  Mail, 
  Phone, 
  Shield, 
  Calendar,
  CheckCircle2,
  XCircle,
  Trash2,
  Edit,
  Download
} from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { DataTable } from '../../components/DataTable';
import { UserProfile, UserRole } from '../../types';

export default function HRMS() {
  const { activeTenant } = useAuth();
  const [staff, setStaff] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeTenant?.id) return;
    const q = query(
      collection(db, 'users'),
      where('tenantId', '==', activeTenant.id),
      where('role', 'in', ['admin', 'manager', 'technician', 'developer', 'employee'])
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStaff(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [activeTenant]);

  const columns = [
    {
      header: 'Staff Member',
      accessor: (item: UserProfile) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">
            {item.displayName?.charAt(0) || '?'}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">{item.displayName || 'Unknown'}</p>
            <p className="text-[10px] text-gray-500">{item.email}</p>
          </div>
        </div>
      )
    },
    {
      header: 'Role',
      accessor: (item: UserProfile) => (
        <div className="flex items-center gap-1.5">
          <Shield size={12} className="text-blue-500" />
          <span className="text-xs font-medium capitalize">{item.role}</span>
        </div>
      )
    },
    {
      header: 'Status',
      accessor: (item: UserProfile) => (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
          item.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
        }`}>
          {item.status}
        </span>
      )
    },
    {
      header: 'Joined',
      accessor: (item: UserProfile) => (
        <div className="flex items-center gap-1.5 text-gray-500">
          <Calendar size={12} />
          <span className="text-xs">{new Date(item.createdAt).toLocaleDateString()}</span>
        </div>
      )
    }
  ];

  const bulkActions = [
    {
      label: 'Deactivate',
      icon: <XCircle size={14} />,
      onClick: async (items: UserProfile[]) => {
        for (const item of items) {
          await updateDoc(doc(db, 'users', item.uid), { status: 'inactive' });
        }
      },
      variant: 'danger' as const
    },
    {
      label: 'Activate',
      icon: <CheckCircle2 size={14} />,
      onClick: async (items: UserProfile[]) => {
        for (const item of items) {
          await updateDoc(doc(db, 'users', item.uid), { status: 'active' });
        }
      }
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Staff Management</h2>
          <p className="text-sm text-gray-500">Manage your team members, roles, and permissions.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all">
            <Download size={18} />
            Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20">
            <UserPlus size={18} />
            Add Staff
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total Staff', value: staff.length, icon: <Users className="text-blue-500" /> },
          { label: 'Active', value: staff.filter(s => s.status === 'active').length, icon: <CheckCircle2 className="text-green-500" /> },
          { label: 'Technicians', value: staff.filter(s => s.role === 'technician').length, icon: <Shield className="text-purple-500" /> },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="p-3 bg-gray-50 rounded-xl w-fit mb-4">{stat.icon}</div>
            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <DataTable 
        data={staff.map(s => ({ ...s, id: s.uid }))} 
        columns={columns as any} 
        bulkActions={bulkActions as any}
        searchPlaceholder="Search staff by name, email, or role..."
      />
    </div>
  );
}
