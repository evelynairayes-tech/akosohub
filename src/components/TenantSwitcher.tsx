import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { ChevronDown, Building, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function TenantSwitcher() {
  const { tenants, activeTenant, switchTenant } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  if (tenants.length <= 1) return null;

  return (
    <div className="relative px-4 mb-4">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all group"
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center text-green-500 shrink-0">
            <Building size={18} />
          </div>
          <div className="text-left overflow-hidden">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Active Workspace</p>
            <p className="text-sm font-bold truncate">{activeTenant?.name || 'Loading...'}</p>
          </div>
        </div>
        <ChevronDown size={16} className={`text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-4 right-4 mt-2 bg-[#1e293b] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-2 space-y-1">
              {tenants.map((tenant) => (
                <button
                  key={tenant.id}
                  onClick={() => {
                    switchTenant(tenant.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                    activeTenant?.id === tenant.id 
                      ? 'bg-green-500 text-black font-bold' 
                      : 'text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <span className="text-sm truncate">{tenant.name}</span>
                  {activeTenant?.id === tenant.id && <Check size={16} />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
