import { Layout } from '../components/Layout';
import { useAuth } from '../AuthContext';
import { 
  Briefcase, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Calendar
} from 'lucide-react';

export function EmployeePortal() {
  const { profile } = useAuth();

  const tasks = [
    { title: 'Site Survey - Lagos Island', project: 'Solar Phase 1', due: 'Today', priority: 'High', status: 'Pending' },
    { title: 'Compliance Document Review', project: 'NAFDAC Audit', due: 'Tomorrow', priority: 'Medium', status: 'In Progress' },
    { title: 'Update Project Timeline', project: 'Web App Dev', due: '12 Apr', priority: 'Low', status: 'Completed' },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Welcome back, {profile?.name.split(' ')[0]}!</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">You have 3 tasks assigned for today.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-left sm:text-right">
            <p className="text-xs sm:text-sm text-gray-500 font-medium">Current Date</p>
            <p className="text-base sm:text-lg font-bold text-gray-900">{new Date().toLocaleDateString()}</p>
          </div>
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600">
            <Calendar size={24} />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-gray-900 px-2">My Tasks</h3>
          <div className="space-y-4">
            {tasks.map((task, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm hover:shadow-md transition-all flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                    task.status === 'Completed' ? 'bg-green-100 text-green-600' :
                    task.status === 'In Progress' ? 'bg-blue-100 text-blue-600' : 'bg-yellow-100 text-yellow-600'
                  }`}>
                    {task.status === 'Completed' ? <CheckCircle size={24} /> : <Clock size={24} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 group-hover:text-green-600 transition-colors">{task.title}</h4>
                    <p className="text-sm text-gray-500">{task.project} • Due {task.due}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    task.priority === 'High' ? 'bg-red-100 text-red-700' :
                    task.priority === 'Medium' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 px-2">Announcements</h3>
          <div className="bg-[#0f172a] text-white rounded-3xl p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <AlertCircle className="text-yellow-500" />
              <h4 className="font-bold">System Maintenance</h4>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              The AkósoHub will be undergoing scheduled maintenance this Sunday from 2:00 AM to 4:00 AM WAT.
            </p>
            <button className="text-sm font-bold text-green-500 hover:underline">Read more</button>
          </div>
        </div>
      </div>
    </div>
  );
}
