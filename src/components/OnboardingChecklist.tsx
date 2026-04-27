import { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { CheckCircle, Circle, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

export function OnboardingChecklist() {
  const { profile, activeTenant, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  
  // Define onboarding steps
  const steps = [
    { id: 'company_name', label: 'Set Company Name', completed: !!activeTenant?.name },
    { id: 'first_project', label: 'Create Your First Project', completed: profile?.onboarding?.first_project },
    { id: 'invite_team', label: 'Invite a Team Member', completed: profile?.onboarding?.invite_team },
    { id: 'billing_setup', label: 'Configure Billing', completed: profile?.onboarding?.billing_setup },
  ];

  const completedCount = steps.filter(s => s.completed).length;
  const progress = (completedCount / steps.length) * 100;

  // Show automatically if not finished
  useEffect(() => {
    if (profile && completedCount < steps.length && !profile.onboarding?.dismissed) {
      const timer = setTimeout(() => setIsOpen(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [profile, completedCount]);

  const dismissOnboarding = async () => {
    if (!user) return;
    setIsOpen(false);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        'onboarding.dismissed': true
      });
    } catch (e) {
      console.error(e);
    }
  };

  if (!profile || completedCount === steps.length) return null;

  return (
    <>
      {/* Mini Trigger */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-24 left-6 bg-white border border-gray-200 rounded-2xl p-4 shadow-lg flex items-center gap-3 hover:shadow-xl transition-all z-40"
        >
          <div className="relative w-10 h-10">
            <svg className="w-full h-full" viewBox="0 0 36 36">
              <path
                className="text-gray-100"
                strokeDasharray="100, 100"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-green-500"
                strokeDasharray={`${progress}, 100`}
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold">
              {completedCount}/{steps.length}
            </div>
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-gray-900">Setup Progress</p>
            <p className="text-[10px] text-gray-500">Complete your hub</p>
          </div>
        </button>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="fixed bottom-24 left-6 w-80 bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden z-40"
          >
            <div className="p-6 bg-[#0f172a] text-white">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">Getting Started</h3>
                <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">Setup Progress</span>
                  <span className="text-green-500 font-bold">{Math.round(progress)}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-green-500" 
                  />
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {steps.map((step) => (
                <div key={step.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    {step.completed ? (
                      <CheckCircle className="text-green-500" size={20} />
                    ) : (
                      <Circle className="text-gray-300" size={20} />
                    )}
                    <span className={`text-sm ${step.completed ? 'text-gray-400 line-through' : 'text-gray-700 font-medium'}`}>
                      {step.label}
                    </span>
                  </div>
                  {!step.completed && (
                    <ArrowRight size={14} className="text-gray-300 group-hover:text-green-500 transition-colors" />
                  )}
                </div>
              ))}
              
              <button 
                onClick={dismissOnboarding}
                className="w-full mt-4 text-xs text-gray-400 hover:text-gray-600 font-medium"
              >
                Dismiss checklist
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
