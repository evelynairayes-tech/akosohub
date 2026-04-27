import { Layout } from '../components/Layout';
import { useAuth } from '../AuthContext';
import { 
  Briefcase, 
  FileText, 
  CreditCard,
  MessageSquare,
  ChevronRight,
  Download
} from 'lucide-react';

export function ClientPortal() {
  const { profile } = useAuth();

  const projects = [
    { name: 'Solar Installation Phase 1', status: 'In Progress', progress: 65, nextMilestone: 'Panel Mounting' },
    { name: 'Maintenance Service', status: 'Scheduled', progress: 0, nextMilestone: 'Site Visit (15 Apr)' },
  ];

  const invoices = [
    { id: 'INV-2026-001', amount: '₦450,000', date: '01 Apr 2026', status: 'Paid' },
    { id: 'INV-2026-002', amount: '₦120,000', date: '08 Apr 2026', status: 'Unpaid' },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Hello, {profile?.name.split(' ')[0]}</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Track your projects and manage your payments.</p>
        </div>
        <button className="w-full sm:w-auto bg-green-500 text-black px-6 py-3 rounded-2xl font-bold hover:bg-green-400 transition-all flex items-center justify-center gap-2">
          <MessageSquare size={20} />
          Contact Support
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 px-2">Active Projects</h3>
          <div className="space-y-4">
            {projects.map((project, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                      <Briefcase size={20} />
                    </div>
                    <h4 className="font-bold text-gray-900">{project.name}</h4>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                    {project.status}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500 font-medium">Progress</span>
                    <span className="text-gray-900 font-bold">{project.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500" style={{ width: `${project.progress}%` }} />
                  </div>
                  <p className="text-xs text-gray-500 mt-2 italic">Next: {project.nextMilestone}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 px-2">Recent Invoices</h3>
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="divide-y divide-gray-50">
              {invoices.map((invoice, i) => (
                <div key={i} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      invoice.status === 'Paid' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      <FileText size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{invoice.id}</h4>
                      <p className="text-sm text-gray-500">{invoice.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 mb-1">{invoice.amount}</p>
                    <div className="flex items-center gap-2">
                      {invoice.status === 'Unpaid' && (
                        <button className="text-xs font-bold text-green-600 hover:underline">Pay Now</button>
                      )}
                      <button className="p-1 text-gray-400 hover:text-gray-600">
                        <Download size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 bg-gray-50 text-center">
              <button className="text-sm font-bold text-gray-500 hover:text-gray-900 flex items-center gap-1 mx-auto">
                View all billing history <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
