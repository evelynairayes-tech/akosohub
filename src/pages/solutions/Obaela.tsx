import { useState, useEffect } from 'react';
import { 
  ClipboardCheck, 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical,
  Download,
  Eye,
  History,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { motion } from 'motion/react';

export default function Obaela() {
  const { user, activeTenant, profile } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeTenant?.id || !user?.uid) return;
    
    let q;
    if (profile?.role === 'client') {
      q = query(
        collection(db, 'compliance_applications'),
        where('clientId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
    } else {
      q = query(
        collection(db, 'compliance_applications'),
        where('tenantId', '==', activeTenant.id),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setApplications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [activeTenant, profile]);

  const statusColors: any = {
    pending: 'bg-yellow-100 text-yellow-600',
    reviewing: 'bg-blue-100 text-blue-600',
    approved: 'bg-green-100 text-green-600',
    rejected: 'bg-red-100 text-red-600',
    additional_info: 'bg-purple-100 text-purple-600'
  };

  return (
    <div className="space-y-8">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Apps', value: applications.length, icon: <ClipboardCheck className="text-blue-500" /> },
          { label: 'Approved', value: applications.filter(a => a.status === 'approved').length, icon: <CheckCircle2 className="text-green-500" /> },
          { label: 'Pending Review', value: applications.filter(a => a.status === 'pending').length, icon: <Clock className="text-yellow-500" /> },
          { label: 'Compliance Score', value: '94%', icon: <ShieldCheck className="text-purple-500" /> },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gray-50 rounded-xl">{stat.icon}</div>
            </div>
            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Regulatory Applications</h3>
            <p className="text-sm text-gray-500">Track NAFDAC, SON, and other regulatory compliance processes.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search applications..."
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none w-full md:w-64"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all">
              <Plus size={18} />
              New Application
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">Application ID</th>
                <th className="px-6 py-4 font-bold">Type</th>
                <th className="px-6 py-4 font-bold">Client / Product</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold">Last Updated</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No compliance applications found.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-sm font-mono font-bold text-gray-900">#{app.id.slice(0, 8).toUpperCase()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">{app.type || 'NAFDAC Registration'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-bold text-gray-900">{app.productName || 'General Compliance'}</p>
                        <p className="text-xs text-gray-500">{app.clientName || 'Private Client'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${statusColors[app.status] || 'bg-gray-100 text-gray-600'}`}>
                        {app.status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600">{new Date(app.updatedAt || app.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg" title="View Details">
                          <Eye size={18} />
                        </button>
                        <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg">
                          <Download size={18} />
                        </button>
                        <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Timeline / Workflow Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Standard NAFDAC Workflow</h3>
          <div className="relative space-y-8 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
            {[
              { title: 'Document Submission', desc: 'Upload all required CAC and product documents.', status: 'completed' },
              { title: 'Initial Review', desc: 'Internal compliance team verifies document accuracy.', status: 'completed' },
              { title: 'Payment & Filing', desc: 'Official fees paid and application filed with NAFDAC.', status: 'current' },
              { title: 'Facility Inspection', desc: 'NAFDAC officials visit production facility.', status: 'pending' },
              { title: 'Lab Analysis', desc: 'Product samples tested in NAFDAC laboratories.', status: 'pending' },
              { title: 'Final Approval', desc: 'Issuance of NAFDAC registration number.', status: 'pending' },
            ].map((step, i) => (
              <div key={i} className="relative pl-10">
                <div className={`absolute left-0 top-1 w-8 h-8 rounded-full flex items-center justify-center border-4 border-white shadow-sm ${
                  step.status === 'completed' ? 'bg-green-500 text-white' :
                  step.status === 'current' ? 'bg-blue-500 text-white ring-4 ring-blue-50' :
                  'bg-gray-200 text-gray-400'
                }`}>
                  {step.status === 'completed' ? <CheckCircle2 size={14} /> : <span className="text-xs font-bold">{i + 1}</span>}
                </div>
                <div>
                  <h4 className={`text-sm font-bold ${step.status === 'pending' ? 'text-gray-400' : 'text-gray-900'}`}>{step.title}</h4>
                  <p className="text-xs text-gray-500 mt-1">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0f172a] p-6 rounded-2xl text-white">
          <h3 className="text-lg font-bold mb-6">Compliance Resources</h3>
          <div className="space-y-4">
            {[
              { title: 'NAFDAC Guidelines 2024', size: '2.4 MB' },
              { title: 'SON Certification Process', size: '1.8 MB' },
              { title: 'Export Requirements', size: '3.1 MB' },
              { title: 'Labeling Standards', size: '1.2 MB' },
            ].map((doc, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-lg group-hover:bg-green-500 transition-colors">
                    <FileText size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{doc.title}</p>
                    <p className="text-[10px] text-gray-400">{doc.size}</p>
                  </div>
                </div>
                <Download size={16} className="text-gray-500 group-hover:text-white" />
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-3 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all flex items-center justify-center gap-2">
            Access Knowledge Base
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
