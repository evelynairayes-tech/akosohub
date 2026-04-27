import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { 
  Settings as SettingsIcon, 
  Lock, 
  Bell, 
  Shield, 
  Globe, 
  Database, 
  Key, 
  Eye, 
  EyeOff,
  Plus,
  Trash2,
  Save,
  AlertTriangle,
  Mail
} from 'lucide-react';
import { motion } from 'motion/react';
import { doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useNotifications } from '../NotificationContext';

export default function Settings() {
  const { profile, activeTenant } = useAuth();
  const { showNotification } = useNotifications();
  const [activeTab, setActiveTab] = useState('profile');
  const [is2FAEnabled, setIs2FAEnabled] = useState(profile?.twoFactorEnabled || false);
  
  // Environment Variables State
  const [envVars, setEnvVars] = useState<{ key: string; value: string; isSecret: boolean }[]>([
    { key: 'GEMINI_API_KEY', value: '••••••••••••••••', isSecret: true },
    { key: 'FIREBASE_PROJECT_ID', value: 'akoso-hub-prod', isSecret: false },
    { key: 'PAYSTACK_PUBLIC_KEY', value: 'pk_live_xxxxxxxxxxxxxxxx', isSecret: true },
  ]);

  const [newVar, setNewVar] = useState({ key: '', value: '', isSecret: false });
  const [showValues, setShowValues] = useState<{ [key: string]: boolean }>({});

  // Email Environment Variables State
  const [emailEnvVars, setEmailEnvVars] = useState<{ key: string; value: string; isSecret: boolean }[]>([
    { key: 'SMTP_HOST', value: 'smtp.gmail.com', isSecret: false },
    { key: 'SMTP_PORT', value: '587', isSecret: false },
    { key: 'SMTP_USER', value: 'notifications@akoso.com', isSecret: false },
    { key: 'SMTP_PASS', value: '••••••••••••••••', isSecret: true },
  ]);

  const [newEmailVar, setNewEmailVar] = useState({ key: '', value: '', isSecret: false });

  const toggle2FA = async () => {
    if (!profile) return;
    try {
      const userRef = doc(db, 'users', profile.uid);
      await updateDoc(userRef, {
        twoFactorEnabled: !is2FAEnabled
      });
      setIs2FAEnabled(!is2FAEnabled);
      showNotification(`2FA ${!is2FAEnabled ? 'enabled' : 'disabled'} successfully`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
      showNotification('Failed to update 2FA settings', 'error');
    }
  };

  const addEnvVar = () => {
    if (!newVar.key || !newVar.value) return;
    setEnvVars([...envVars, newVar]);
    setNewVar({ key: '', value: '', isSecret: false });
    showNotification('Environment variable added (Draft)', 'success');
  };

  const removeEnvVar = (key: string) => {
    setEnvVars(envVars.filter(v => v.key !== key));
  };

  const toggleValueVisibility = (key: string) => {
    setShowValues(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const addEmailEnvVar = () => {
    if (!newEmailVar.key || !newEmailVar.value) return;
    setEmailEnvVars([...emailEnvVars, newEmailVar]);
    setNewEmailVar({ key: '', value: '', isSecret: false });
    showNotification('Email variable added (Draft)', 'success');
  };

  const removeEmailEnvVar = (key: string) => {
    setEmailEnvVars(emailEnvVars.filter(v => v.key !== key));
  };

  const canAccessEmailSettings = profile?.role && ['super_admin', 'admin', 'company', 'agency'].includes(profile.role);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Settings</h1>
          <p className="text-gray-500 font-medium">Manage your account and organization preferences</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <aside className="w-full lg:w-64 space-y-1">
          {[
            { id: 'profile', label: 'Profile Settings', icon: <SettingsIcon size={18} /> },
            { id: 'security', label: 'Security & 2FA', icon: <Lock size={18} /> },
            { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
            { id: 'organization', label: 'Organization', icon: <Globe size={18} /> },
            { id: 'env', label: 'Environment Variables', icon: <Database size={18} /> },
            ...(canAccessEmailSettings ? [{ id: 'email_env', label: 'Email Settings', icon: <Mail size={18} /> }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all
                ${activeTab === tab.id 
                  ? 'bg-green-500 text-black shadow-lg shadow-green-500/20' 
                  : 'text-gray-500 hover:bg-gray-100'}
              `}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </aside>

        {/* Content Area */}
        <main className="flex-1">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden"
          >
            {activeTab === 'profile' && (
              <div className="p-8 space-y-6">
                <h3 className="text-xl font-bold text-gray-900">Profile Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">Full Name</label>
                    <input 
                      type="text" 
                      defaultValue={profile?.displayName}
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase">Email Address</label>
                    <input 
                      type="email" 
                      defaultValue={profile?.email}
                      disabled
                      className="w-full p-3 bg-gray-100 border border-gray-100 rounded-xl text-gray-500 cursor-not-allowed"
                    />
                  </div>
                </div>
                <button className="px-6 py-3 bg-[#0f172a] text-white rounded-xl font-bold hover:bg-black transition-all">
                  Save Changes
                </button>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="p-8 space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Security Settings</h3>
                  <p className="text-sm text-gray-500">Manage your password and authentication methods.</p>
                </div>

                <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
                      <Shield size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">Two-Factor Authentication (2FA)</h4>
                      <p className="text-xs text-gray-500">Add an extra layer of security to your account.</p>
                    </div>
                  </div>
                  <button 
                    onClick={toggle2FA}
                    className={`
                      px-4 py-2 rounded-xl font-bold text-xs transition-all
                      ${is2FAEnabled 
                        ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                        : 'bg-green-500 text-black hover:bg-green-600'}
                    `}
                  >
                    {is2FAEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                  </button>
                </div>

                <div className="space-y-4">
                  <h4 className="font-bold text-gray-900">Change Password</h4>
                  <div className="grid grid-cols-1 gap-4">
                    <input 
                      type="password" 
                      placeholder="Current Password"
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    />
                    <input 
                      type="password" 
                      placeholder="New Password"
                      className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <button className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-300 transition-all">
                    Update Password
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'env' && (
              <div className="p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Environment Variables</h3>
                    <p className="text-sm text-gray-500">Manage API keys and system-wide configuration variables.</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg border border-amber-100">
                    <AlertTriangle size={14} />
                    <span className="text-[10px] font-bold uppercase">Admin Only</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {envVars.map((v) => (
                    <div key={v.key} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between group">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{v.key}</code>
                          {v.isSecret && (
                            <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                              <Lock size={10} /> Secret
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono text-gray-600">
                            {v.isSecret && !showValues[v.key] ? '••••••••••••••••' : v.value}
                          </span>
                          {v.isSecret && (
                            <button 
                              onClick={() => toggleValueVisibility(v.key)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              {showValues[v.key] ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                          )}
                        </div>
                      </div>
                      <button 
                        onClick={() => removeEnvVar(v.key)}
                        className="p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="p-6 bg-gray-50 rounded-3xl border border-dashed border-gray-300 space-y-4">
                  <h4 className="text-sm font-bold text-gray-900">Add New Variable</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                      type="text" 
                      placeholder="Variable Key (e.g. STRIPE_SECRET)"
                      value={newVar.key}
                      onChange={(e) => setNewVar({ ...newVar, key: e.target.value.toUpperCase() })}
                      className="w-full p-3 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500 text-xs font-mono"
                    />
                    <input 
                      type="text" 
                      placeholder="Variable Value"
                      value={newVar.value}
                      onChange={(e) => setNewVar({ ...newVar, value: e.target.value })}
                      className="w-full p-3 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-green-500 text-xs font-mono"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={newVar.isSecret}
                        onChange={(e) => setNewVar({ ...newVar, isSecret: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-green-500 focus:ring-green-500"
                      />
                      <span className="text-xs font-bold text-gray-600">Mark as Secret (Masked in UI)</span>
                    </label>
                    <button 
                      onClick={addEnvVar}
                      className="flex items-center gap-2 px-4 py-2 bg-green-500 text-black rounded-xl font-bold hover:bg-green-600 transition-all"
                    >
                      <Plus size={16} />
                      Add Variable
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button className="flex items-center gap-2 px-8 py-4 bg-[#0f172a] text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl">
                    <Save size={20} />
                    Apply Changes
                  </button>
                </div>
              </div>
            )}
            {activeTab === 'email_env' && canAccessEmailSettings && (
              <div className="p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Email Environment Variables</h3>
                    <p className="text-sm text-gray-500">Configure SMTP settings and email service credentials.</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                    <Shield size={14} />
                    <span className="text-[10px] font-bold uppercase">Restricted Access</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {emailEnvVars.map((v) => (
                    <div key={v.key} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-center justify-between group">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <code className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">{v.key}</code>
                          {v.isSecret && (
                            <span className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
                              <Lock size={10} /> Secret
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono text-gray-600">
                            {v.isSecret && !showValues[v.key] ? '••••••••••••••••' : v.value}
                          </span>
                          {v.isSecret && (
                            <button 
                              onClick={() => toggleValueVisibility(v.key)}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              {showValues[v.key] ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                          )}
                        </div>
                      </div>
                      <button 
                        onClick={() => removeEmailEnvVar(v.key)}
                        className="p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="p-6 bg-gray-50 rounded-3xl border border-dashed border-gray-300 space-y-4">
                  <h4 className="text-sm font-bold text-gray-900">Add New Email Variable</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                      type="text" 
                      placeholder="Variable Key (e.g. SMTP_HOST)"
                      value={newEmailVar.key}
                      onChange={(e) => setNewEmailVar({ ...newEmailVar, key: e.target.value.toUpperCase() })}
                      className="w-full p-3 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                    />
                    <input 
                      type="text" 
                      placeholder="Variable Value"
                      value={newEmailVar.value}
                      onChange={(e) => setNewEmailVar({ ...newEmailVar, value: e.target.value })}
                      className="w-full p-3 bg-white border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={newEmailVar.isSecret}
                        onChange={(e) => setNewEmailVar({ ...newEmailVar, isSecret: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500"
                      />
                      <span className="text-xs font-bold text-gray-600">Mark as Secret</span>
                    </label>
                    <button 
                      onClick={addEmailEnvVar}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
                    >
                      <Plus size={16} />
                      Add Variable
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button className="flex items-center gap-2 px-8 py-4 bg-[#0f172a] text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl">
                    <Save size={20} />
                    Apply Email Settings
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
