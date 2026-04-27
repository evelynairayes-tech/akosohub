import { ReactNode, useState } from 'react';
import { useAuth } from '../AuthContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FileText, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Shield,
  ShieldCheck,
  BookOpen,
  HelpCircle,
  Activity,
  Share2,
  Zap,
  ClipboardCheck,
  Code,
  Globe,
  PieChart,
  Calendar,
  MessageSquare,
  ShoppingBag,
  UserCircle
} from 'lucide-react';

import { AiAssistant } from './AiAssistant';
import { TenantSwitcher } from './TenantSwitcher';
import { NotificationCenter } from './NotificationCenter';
import { OnboardingChecklist } from './OnboardingChecklist';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { profile, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navigation = [
    {
      category: 'Platform',
      items: [
        { icon: <Shield size={20} />, label: 'Super Admin', path: '/super-admin', roles: ['super_admin'] },
        { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/dashboard', roles: ['super_admin', 'admin', 'employee', 'client'] },
      ]
    },
    {
      category: 'Products',
      items: [
        { icon: <Share2 size={20} />, label: 'OgbonAI (Social)', path: '/social', roles: ['super_admin', 'admin', 'employee'] },
        { icon: <Zap size={20} />, label: 'SkyHarvest (Solar)', path: '/solar', roles: ['super_admin', 'admin', 'employee'] },
        { icon: <Code size={20} />, label: 'Appify (Dev Ops)', path: '/dev-manager', roles: ['super_admin', 'admin', 'employee', 'client'] },
        { icon: <Globe size={20} />, label: 'Appify (Web)', path: '/site-builder', roles: ['super_admin', 'admin'] },
        { icon: <Users size={20} />, label: 'Akóso HRMS', path: '/staff', roles: ['super_admin', 'admin'] },
        { icon: <ShoppingBag size={20} />, label: 'Veyora Store', path: '/store', roles: ['super_admin', 'admin', 'employee', 'client'] },
      ]
    },
    {
      category: 'Solutions',
      items: [
        { icon: <ClipboardCheck size={20} />, label: 'Obaela (Compliance)', path: '/compliance', roles: ['super_admin', 'admin', 'employee', 'client'] },
        { icon: <UserCircle size={20} />, label: 'Fiezta (CRM)', path: '/crm', roles: ['super_admin', 'admin', 'employee'] },
        { icon: <PieChart size={20} />, label: 'Kilimanjaro (BI)', path: '/analytics', roles: ['super_admin', 'admin'] },
      ]
    },
    {
      category: 'Tools',
      items: [
        { icon: <Calendar size={20} />, label: 'Scheduling', path: '/scheduling', roles: ['super_admin', 'admin', 'employee', 'client'] },
        { icon: <FileText size={20} />, label: 'Billing', path: '/invoices', roles: ['super_admin', 'admin', 'client'] },
        { icon: <MessageSquare size={20} />, label: 'Support', path: '/support', roles: ['super_admin', 'admin', 'employee', 'client'] },
        { icon: <ShieldCheck size={20} />, label: 'Roles', path: '/admin/roles', roles: ['super_admin', 'admin'] },
        { icon: <BookOpen size={20} />, label: 'Docs', path: '/admin/docs', roles: ['super_admin', 'admin', 'employee'] },
        { icon: <Settings size={20} />, label: 'Settings', path: '/settings', roles: ['super_admin', 'admin', 'employee', 'client'] },
      ]
    }
  ];

  const renderNavItems = () => {
    return navigation.map((section) => {
      const filteredItems = section.items.filter(item => 
        profile && item.roles.includes(profile.role)
      );

      if (filteredItems.length === 0) return null;

      return (
        <div key={section.category} className="mb-6">
          <h3 className="px-4 mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
            {section.category}
          </h3>
          <div className="space-y-1">
            {filteredItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all
                  ${location.pathname === item.path 
                    ? 'bg-green-500 text-black font-bold shadow-lg shadow-green-500/20' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'}
                `}
                onClick={() => setIsSidebarOpen(false)}
              >
                <div className={`${location.pathname === item.path ? 'text-black' : 'text-gray-400 group-hover:text-white'}`}>
                  {item.icon}
                </div>
                <span className="text-sm">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      );
    });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-[#0f172a] text-white transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center">
                <Shield className="text-black w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight">AkósoHub</span>
            </div>
            <button 
              className="lg:hidden p-2 text-gray-400 hover:text-white"
              onClick={() => setIsSidebarOpen(false)}
            >
              <X size={20} />
            </button>
          </div>

          <TenantSwitcher />

          <nav className="flex-1 px-4 py-4 overflow-y-auto custom-scrollbar">
            {renderNavItems()}
          </nav>

          <div className="p-4 border-t border-white/5">
            <div className="flex items-center gap-3 px-4 py-3 mb-4">
              <img src={profile?.photoURL || undefined} alt="" className="w-10 h-10 rounded-full border border-white/10" />
              <div className="overflow-hidden">
                <p className="text-sm font-bold truncate">{profile?.name}</p>
                <p className="text-xs text-gray-500 truncate capitalize">{profile?.role?.replace('_', ' ')}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-gray-400 hover:bg-red-500/10 hover:text-red-500 rounded-xl transition-all"
            >
              <LogOut size={20} />
              <span className="text-sm">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg font-bold text-gray-900 capitalize">
              {location.pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <NotificationCenter />
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
              <MessageSquare size={20} />
            </button>
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
              <HelpCircle size={20} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>

      <OnboardingChecklist />
      <AiAssistant />
    </div>
  );
}
