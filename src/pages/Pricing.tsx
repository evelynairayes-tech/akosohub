import { useState } from 'react';
import { Check, ArrowRight, Shield, Zap, Crown } from 'lucide-react';
import { motion } from 'motion/react';
import axios from 'axios';
import { useAuth } from '../AuthContext';

export function Pricing() {
  const { user } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  const handleSubscribe = async (plan: string) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    setLoading(plan);
    try {
      const response = await axios.post('/api/payments/initialize', {
        email: user.email,
        plan
      });
      
      if (response.data.status && response.data.data.authorization_url) {
        window.location.href = response.data.data.authorization_url;
      }
    } catch (err) {
      console.error('Payment initialization failed:', err);
      alert('Failed to initialize payment. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const plans = [
    {
      id: 'basic',
      name: 'Basic',
      price: '2,000',
      description: 'Perfect for small teams starting out.',
      icon: <Zap className="text-blue-500" />,
      features: ['Up to 5 projects', 'Basic AI Assistant', 'Email Support', '10GB Storage']
    },
    {
      id: 'pro',
      name: 'Professional',
      price: '5,000',
      description: 'Advanced tools for growing businesses.',
      icon: <Shield className="text-green-500" />,
      popular: true,
      features: ['Unlimited projects', 'Advanced Kóso AI', 'Priority Support', '100GB Storage', 'Custom Branding']
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: '15,000',
      description: 'Full power for large organizations.',
      icon: <Crown className="text-purple-500" />,
      features: ['Everything in Pro', 'Dedicated Account Manager', 'Custom Integrations', 'Unlimited Storage', 'SLA Guarantee']
    }
  ];

  return (
    <div className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="text-sm lg:text-base font-bold text-green-600 uppercase tracking-widest mb-4">Pricing Plans</h2>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 tracking-tight mb-6">
            Scale your business with <br className="hidden sm:block" />
            <span className="text-green-600">AkósoHub</span>
          </h1>
          <p className="text-lg lg:text-xl text-gray-500 max-w-2xl mx-auto px-4">
            Choose the perfect plan for your needs. No hidden fees, cancel anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`relative p-8 rounded-3xl border ${
                plan.popular ? 'border-green-500 shadow-xl shadow-green-500/10' : 'border-gray-100'
              } bg-white flex flex-col`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-green-500 text-black text-xs font-bold px-4 py-1 rounded-full uppercase tracking-wider">
                  Most Popular
                </div>
              )}

              <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mb-6">
                {plan.icon}
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
              <p className="text-gray-500 text-sm mb-6">{plan.description}</p>

              <div className="mb-8">
                <span className="text-4xl font-bold text-gray-900">₦{plan.price}</span>
                <span className="text-gray-500">/month</span>
              </div>

              <ul className="space-y-4 mb-8 flex-1">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-center gap-3 text-sm text-gray-600">
                    <div className="w-5 h-5 bg-green-50 rounded-full flex items-center justify-center">
                      <Check size={12} className="text-green-600" />
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan.id)}
                disabled={loading !== null}
                className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                  plan.popular 
                    ? 'bg-green-500 text-black hover:bg-green-400' 
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                } disabled:opacity-50`}
              >
                {loading === plan.id ? 'Processing...' : 'Get Started'}
                <ArrowRight size={20} />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
