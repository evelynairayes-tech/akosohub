import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';
import { Shield, Building, User, CheckCircle, ArrowRight } from 'lucide-react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { logAuditAction } from '../lib/auditLogger';

export function Installer() {
  const { user, profile, loading } = useAuth();
  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (profile) return <Navigate to="/dashboard" replace />;

  const handleComplete = async () => {
    if (!companyName) return;
    setIsSubmitting(true);
    try {
      const tenantId = crypto.randomUUID();
      
      // Create Tenant
      await setDoc(doc(db, 'tenants', tenantId), {
        name: companyName,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        theme: 'akosohub'
      });

      // Create User Profile as Admin
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        name: user.displayName,
        photoURL: user.photoURL,
        role: 'admin',
        tenantId: tenantId,
        tenantIds: [tenantId],
        activeTenantId: tenantId,
        createdAt: serverTimestamp(),
        onboarding: {
          first_project: false,
          invite_team: false,
          billing_setup: false,
          dismissed: false
        }
      });

      await logAuditAction('tenant_setup_completed', { companyName, tenantId }, tenantId);

      // Force a reload or navigate to dashboard
      window.location.href = '/dashboard';
    } catch (error) {
      console.error("Installation error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6">
      <div className="max-w-xl w-full">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500 rounded-2xl mb-6">
            <Shield className="text-black w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">AkósoHub Setup</h1>
          <p className="text-gray-400 mt-2">Let's configure your business control center.</p>
        </div>

        {/* Progress Bar */}
        <div className="flex gap-2 mb-12">
          {[1, 2, 3].map((s) => (
            <div 
              key={s} 
              className={`h-1 flex-1 rounded-full transition-all duration-500 ${s <= step ? 'bg-green-500' : 'bg-white/10'}`} 
            />
          ))}
        </div>

        <div className="bg-[#0f172a] border border-white/10 rounded-3xl p-10 shadow-2xl">
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500">
                  <Building />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Company Identity</h2>
                  <p className="text-sm text-gray-400">What's the name of your organization?</p>
                </div>
              </div>
              <input
                type="text"
                placeholder="Skypeck Solutions"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-green-500 transition-all text-lg"
              />
              <button
                onClick={() => setStep(2)}
                disabled={!companyName}
                className="w-full bg-green-500 text-black py-4 px-6 rounded-2xl font-bold hover:bg-green-400 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
                <ArrowRight size={20} />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500">
                  <User />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Admin Account</h2>
                  <p className="text-sm text-gray-400">You will be the primary administrator.</p>
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center gap-4">
                <img src={user.photoURL || undefined} alt="" className="w-12 h-12 rounded-full border border-white/10" />
                <div>
                  <p className="text-white font-bold">{user.displayName}</p>
                  <p className="text-sm text-gray-400">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => setStep(3)}
                className="w-full bg-green-500 text-black py-4 px-6 rounded-2xl font-bold hover:bg-green-400 transition-all flex items-center justify-center gap-2"
              >
                Confirm & Initialize
                <ArrowRight size={20} />
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 mx-auto mb-6">
                <CheckCircle size={48} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Ready to Launch</h2>
              <p className="text-gray-400 mb-8">Your multi-tenant environment is ready to be provisioned.</p>
              <button
                onClick={handleComplete}
                disabled={isSubmitting}
                className="w-full bg-green-500 text-black py-4 px-6 rounded-2xl font-bold hover:bg-green-400 transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Initializing...' : 'Go to Dashboard'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
