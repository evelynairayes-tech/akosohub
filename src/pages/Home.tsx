import { useAuth } from '../AuthContext';
import { Link } from 'react-router-dom';
import { Shield, Users, Briefcase, Zap, ArrowRight, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

export function Home() {
  const { user, signIn } = useAuth();

  const handleSignIn = async () => {
    try {
      await signIn();
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        alert(err.message || 'Failed to sign in. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans selection:bg-green-500/30">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
            <Shield className="text-black w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight">AkósoHub</span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Features</a>
          <a href="#pricing" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Pricing</a>
          {user ? (
            <Link to="/dashboard" className="bg-green-500 text-black px-5 py-2 rounded-full text-sm font-bold hover:bg-green-400 transition-all">
              Dashboard
            </Link>
          ) : (
            <button onClick={handleSignIn} className="bg-white text-black px-5 py-2 rounded-full text-sm font-bold hover:bg-gray-200 transition-all">
              Get Started
            </button>
          )}
        </div>
        <div className="md:hidden">
          {user ? (
            <Link to="/dashboard" className="bg-green-500 text-black px-4 py-2 rounded-full text-xs font-bold">
              Dashboard
            </Link>
          ) : (
            <button onClick={handleSignIn} className="bg-white text-black px-4 py-2 rounded-full text-xs font-bold">
              Login
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-12 lg:pt-20 pb-20 lg:pb-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-bold uppercase tracking-wider mb-6">
              <Zap size={14} />
              The Future of Business Ops
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] lg:leading-[0.9] tracking-tighter mb-8">
              Run Your Entire <br className="hidden lg:block" />
              <span className="text-green-500">Business</span> From <br className="hidden lg:block" />
              One Hub.
            </h1>
            <p className="text-lg md:text-xl text-gray-400 max-w-lg mx-auto lg:mx-0 mb-10 leading-relaxed">
              AkósoHub is the intelligent control center for modern enterprises. 
              CRM, Projects, Invoices, and Automation—all in one place.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button 
                onClick={handleSignIn}
                className="w-full sm:w-auto bg-green-500 text-black px-8 py-4 rounded-full text-lg font-bold flex items-center justify-center gap-2 hover:bg-green-400 transition-all group"
              >
                Start Free Trial
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </button>
              <Link 
                to="/installer"
                className="w-full sm:w-auto px-8 py-4 rounded-full text-lg font-bold border border-gray-800 hover:bg-gray-900 transition-all text-center"
              >
                Setup Guide
              </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="aspect-video bg-gradient-to-br from-green-500/20 to-blue-500/20 rounded-3xl border border-white/10 p-4 overflow-hidden shadow-2xl">
              <div className="bg-[#0f172a] w-full h-full rounded-2xl border border-white/5 shadow-2xl p-6 overflow-hidden flex flex-col">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-2 bg-white/10 rounded-full" />
                    <div className="w-8 h-8 rounded-full bg-white/5" />
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/5">
                      <div className="w-8 h-8 bg-white/10 rounded-lg mb-3" />
                      <div className="w-12 h-2 bg-white/10 rounded-full mb-2" />
                      <div className="w-16 h-4 bg-white/20 rounded-full" />
                    </div>
                  ))}
                </div>

                <div className="flex-1 bg-white/5 rounded-xl border border-white/5 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-32 h-4 bg-white/20 rounded-full" />
                    <div className="w-16 h-4 bg-green-500/20 rounded-full" />
                  </div>
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white/10 rounded-lg" />
                          <div className="space-y-1.5">
                            <div className="w-24 h-2 bg-white/20 rounded-full" />
                            <div className="w-16 h-1.5 bg-white/10 rounded-full" />
                          </div>
                        </div>
                        <div className="w-12 h-2 bg-white/10 rounded-full" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            {/* Decorative elements */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-green-500/20 blur-[80px] rounded-full" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500/10 blur-[80px] rounded-full" />
          </motion.div>
        </div>
      </main>

      {/* Features Grid */}
      <section id="features" className="bg-white text-black py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-20">
            <h2 className="text-5xl font-bold tracking-tighter mb-4">Everything you need.</h2>
            <p className="text-xl text-gray-600">Built for scale, designed for simplicity.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { icon: <Users />, title: "Multi-Tenant CRM", desc: "Manage multiple companies and their clients with strict data isolation." },
              { icon: <Briefcase />, title: "Project Engine", desc: "Track tasks, milestones, and progress with real-time updates." },
              { icon: <Zap />, title: "Auto-Invoicing", desc: "Generate and send professional PDF invoices automatically." },
              { icon: <Shield />, title: "Role-Based Access", desc: "Granular permissions for Admins, Employees, and Clients." },
              { icon: <CheckCircle />, title: "Compliance Ready", desc: "Built-in tools for NAFDAC and Solar business compliance." },
              { icon: <Zap />, title: "Social Automation", desc: "Schedule and cross-post to TikTok, Instagram, and more." }
            ].map((feature, i) => (
              <div key={i} className="group">
                <div className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center mb-6 group-hover:bg-green-500 group-hover:text-black transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Shield className="text-green-500 w-6 h-6" />
            <span className="text-xl font-bold tracking-tight">AkósoHub</span>
          </div>
          <div className="text-gray-500 text-sm">
            © 2026 AkósoHub. All rights reserved. Built for Skypeck Solutions.
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-gray-400 hover:text-white">Twitter</a>
            <a href="#" className="text-gray-400 hover:text-white">GitHub</a>
            <a href="#" className="text-gray-400 hover:text-white">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
