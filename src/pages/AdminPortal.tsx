import { Layout } from '../components/Layout';
import { useAuth } from '../AuthContext';
import { 
  Users, 
  Briefcase, 
  FileText, 
  TrendingUp,
  Download,
  FileDown,
  ChevronRight,
  BookOpen,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  MoreVertical,
  Plus,
  Activity,
  ShieldCheck,
  Lock
} from 'lucide-react';
import { Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { logAuditAction } from '../lib/auditLogger';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Role } from '../types';

// Extend jsPDF with autotable types
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

function AdminDashboard() {
  const { profile, activeTenant } = useAuth();
  
  const stats = [
    { label: 'Total Users', value: '24', icon: <Users className="text-blue-500" />, trend: '+12%', adminOnly: false },
    { label: 'Active Projects', value: '12', icon: <Briefcase className="text-green-500" />, trend: '+5%', adminOnly: false },
    { label: 'Revenue', value: '₦1.2M', icon: <TrendingUp className="text-purple-500" />, trend: '+18%', adminOnly: true },
    { label: 'System Health', value: '99.9%', icon: <Activity className="text-green-500" />, trend: 'Stable', adminOnly: true },
  ];

  const isAdmin = profile?.role === 'admin';
  const filteredStats = stats.filter(s => !s.adminOnly || isAdmin);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredStats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                {stat.icon}
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.trend.startsWith('+') || stat.trend === 'Stable' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {stat.trend}
              </span>
            </div>
            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900">Recent Projects</h3>
            <Link to="/projects" className="text-sm text-green-600 font-bold hover:underline flex items-center gap-1">
              View all <ChevronRight size={16} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {[
              { name: 'Solar Installation Phase 1', client: 'GreenTech Ltd', status: 'In Progress', progress: 65 },
              { name: 'NAFDAC Compliance Audit', client: 'PharmaPlus', status: 'Pending', progress: 20 },
              { name: 'Web App Development', client: 'Skypeck Solutions', status: 'Completed', progress: 100 },
            ].map((project, i) => (
              <div key={i} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                  <h4 className="font-bold text-gray-900">{project.name}</h4>
                  <p className="text-sm text-gray-500">{project.client}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full mb-2 inline-block ${
                    project.status === 'Completed' ? 'bg-green-100 text-green-700' : 
                    project.status === 'In Progress' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {project.status}
                  </span>
                  <div className="w-32 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500" style={{ width: `${project.progress}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0f172a] text-white rounded-3xl p-8 shadow-xl">
          <h3 className="text-xl font-bold mb-6">Quick Actions</h3>
          <div className="space-y-4">
            <button className="w-full bg-green-500 text-black py-4 rounded-2xl font-bold hover:bg-green-400 transition-all flex items-center justify-center gap-2">
              <Plus size={20} />
              Add New User
            </button>
            <button className="w-full bg-white/10 text-white py-4 rounded-2xl font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2">
              <Briefcase size={20} />
              New Project
            </button>
            <button className="w-full bg-white/10 text-white py-4 rounded-2xl font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2">
              <FileText size={20} />
              Create Invoice
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function UserManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const { activeTenant } = useAuth();

  // Mock data for demonstration
  const [users, setUsers] = useState([
    { id: '1', email: 'admin@skypeck.com', role: 'admin', plan: 'Enterprise', status: 'active' },
    { id: '2', email: 'john@green-tech.com', role: 'employee', plan: 'Pro', status: 'active' },
    { id: '3', email: 'sarah@pharma.com', role: 'client', plan: 'Basic', status: 'inactive' },
    { id: '4', email: 'mike@solar-ops.com', role: 'employee', plan: 'Pro', status: 'active' },
  ]);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const toggleStatus = async (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus } : u));
    
    await logAuditAction('user_status_toggled', { userId, newStatus }, activeTenant?.id);
  };

  const exportCSV = () => {
    const headers = ['Email', 'Role', 'Plan', 'Status'];
    const rows = filteredUsers.map(u => [u.email, u.role, u.plan, u.status]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "AkosoHub_Users.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    logAuditAction('users_exported_csv', { count: filteredUsers.length }, activeTenant?.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
        <button 
          onClick={exportCSV}
          className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl font-bold hover:bg-gray-50 transition-all flex items-center gap-2"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-green-500 transition-all"
            />
          </div>
          <div className="flex gap-2">
            <select 
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-gray-50 border-none rounded-xl text-sm px-4 py-2 focus:ring-2 focus:ring-green-500 transition-all"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="employee">Employee</option>
              <option value="client">Client</option>
            </select>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-gray-50 border-none rounded-xl text-sm px-4 py-2 focus:ring-2 focus:ring-green-500 transition-all"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Plan</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-black font-bold text-xs">
                        {user.email[0].toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-gray-900">{user.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold px-2 py-1 bg-blue-50 text-blue-600 rounded-lg capitalize">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold px-2 py-1 bg-purple-50 text-purple-600 rounded-lg">
                      {user.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleStatus(user.id)}
                      className="flex items-center gap-1.5 hover:opacity-70 transition-opacity"
                    >
                      {user.status === 'active' ? (
                        <CheckCircle size={14} className="text-green-500" />
                      ) : (
                        <XCircle size={14} className="text-red-500" />
                      )}
                      <span className="text-xs font-medium text-gray-700 capitalize">{user.status}</span>
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                      <MoreVertical size={18} />
                    </button>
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

function RoleManagement() {
  const { activeTenant } = useAuth();
  const [roles, setRoles] = useState<Role[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', description: '', permissions: [] as string[] });

  const availablePermissions = [
    'manage_users', 'manage_projects', 'manage_billing', 'view_analytics', 'manage_site', 'manage_hr'
  ];

  useEffect(() => {
    if (!activeTenant) return;
    const q = query(collection(db, 'roles'), where('tenantId', '==', activeTenant.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRoles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Role)));
    });
    return () => unsubscribe();
  }, [activeTenant]);

  const handleCreateRole = async () => {
    if (!activeTenant) return;
    try {
      await addDoc(collection(db, 'roles'), {
        ...newRole,
        tenantId: activeTenant.id,
        createdAt: new Date().toISOString()
      });
      setIsModalOpen(false);
      setNewRole({ name: '', description: '', permissions: [] });
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteRole = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this role?')) {
      await deleteDoc(doc(db, 'roles', id));
    }
  };

  const togglePermission = (perm: string) => {
    setNewRole(prev => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter(p => p !== perm)
        : [...prev.permissions, perm]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Role Management</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-green-500 text-black px-4 py-2 rounded-xl font-bold hover:bg-green-600 transition-all flex items-center gap-2"
        >
          <Plus size={18} />
          Create Role
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map(role => (
          <div key={role.id} className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                <ShieldCheck size={24} />
              </div>
              <button 
                onClick={() => handleDeleteRole(role.id)}
                className="text-red-500 hover:text-red-700 text-sm font-bold"
              >
                Delete
              </button>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">{role.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{role.description}</p>
            <div className="flex flex-wrap gap-2">
              {role.permissions.map(p => (
                <span key={p} className="text-[10px] font-bold px-2 py-1 bg-gray-100 text-gray-600 rounded-lg uppercase">
                  {p.replace('_', ' ')}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Create New Role</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase">Role Name</label>
                <input 
                  type="text"
                  value={newRole.name}
                  onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                  className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl mt-1 outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="e.g. Project Manager"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase">Description</label>
                <textarea 
                  value={newRole.description}
                  onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                  className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl mt-1 outline-none focus:ring-2 focus:ring-green-500 h-24 resize-none"
                  placeholder="What can this role do?"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase">Permissions</label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {availablePermissions.map(perm => (
                    <button
                      key={perm}
                      onClick={() => togglePermission(perm)}
                      className={`text-[10px] font-bold p-2 rounded-lg border transition-all ${
                        newRole.permissions.includes(perm)
                          ? 'bg-green-500 border-green-500 text-black'
                          : 'bg-white border-gray-100 text-gray-400'
                      }`}
                    >
                      {perm.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateRole}
                disabled={!newRole.name}
                className="flex-1 py-3 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all disabled:opacity-50"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminDocs() {
  const downloadDocs = (type: string) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text(`AkósoHub Documentation - ${type.toUpperCase()}`, 20, 20);
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 30);
    doc.text(`This document contains the complete operational guidelines for the ${type} portal.`, 20, 45);
    
    // Use autotable for structured content
    doc.autoTable({
      startY: 55,
      head: [['Section', 'Description']],
      body: [
        ['1. Overview', 'High-level system architecture and goals.'],
        ['2. Getting Started', 'Initial setup and configuration steps.'],
        ['3. Key Features', 'Detailed breakdown of available modules.'],
        ['4. Security Protocols', 'Data isolation and access control policies.'],
        ['5. Support', 'How to get help and report issues.'],
      ],
      theme: 'grid',
      headStyles: { fillColor: [34, 197, 94] }
    });
    
    doc.save(`AkósoHub_${type}_Documentation.pdf`);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-8 text-center sm:text-left">
          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 shrink-0">
            <BookOpen size={32} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Documentation Center</h1>
            <p className="text-gray-500 text-sm sm:text-base">Download and manage system documentation for all portals.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-2">Full System Documentation</h3>
            <p className="text-sm text-gray-500 mb-6">Complete guide covering architecture, security, and all modules.</p>
            <button 
              onClick={() => downloadDocs('full')}
              className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
            >
              <Download size={18} />
              Download PDF
            </button>
          </div>

          <div className="p-6 bg-green-50 rounded-3xl border border-green-100">
            <h3 className="font-bold text-green-900 mb-2">Admin Portal Guide</h3>
            <p className="text-sm text-green-700 mb-6">Specific instructions for system administrators and managers.</p>
            <button 
              onClick={() => downloadDocs('admin')}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-all flex items-center justify-center gap-2"
            >
              <FileDown size={18} />
              Download PDF
            </button>
          </div>

          <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100">
            <h3 className="font-bold text-blue-900 mb-2">Employee Central Guide</h3>
            <p className="text-sm text-blue-700 mb-6">Workflow and task management guide for staff members.</p>
            <button 
              onClick={() => downloadDocs('employee')}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
            >
              <FileDown size={18} />
              Download PDF
            </button>
          </div>

          <div className="p-6 bg-purple-50 rounded-3xl border border-purple-100">
            <h3 className="font-bold text-purple-900 mb-2">Client Portal Guide</h3>
            <p className="text-sm text-purple-700 mb-6">User manual for clients to track projects and pay invoices.</p>
            <button 
              onClick={() => downloadDocs('client')}
              className="w-full bg-purple-600 text-white py-3 rounded-xl font-bold hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
            >
              <FileDown size={18} />
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminPortal() {
  return (
    <Routes>
      <Route index element={<AdminDashboard />} />
      <Route path="docs" element={<AdminDocs />} />
      <Route path="users" element={<UserManagement />} />
      <Route path="roles" element={<RoleManagement />} />
    </Routes>
  );
}
