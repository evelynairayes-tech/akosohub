import { useState, useEffect } from 'react';
import { 
  Zap, 
  ShieldCheck, 
  Code, 
  ArrowRight, 
  Star, 
  CheckCircle2, 
  Globe, 
  Smartphone, 
  Sun,
  Menu,
  X,
  Facebook,
  Twitter,
  Instagram,
  Linkedin
} from 'lucide-react';
import { collection, query, where, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../../firebase';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function MainFrontend() {
  const [cmsContent, setCmsContent] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);

  useEffect(() => {
    // Fetch CMS content for homepage
    const unsubscribeCms = onSnapshot(collection(db, 'cms_homepage'), (snapshot) => {
      if (!snapshot.empty) setCmsContent(snapshot.docs[0].data());
    });

    // Fetch featured services
    const unsubscribeServices = onSnapshot(query(collection(db, 'services'), limit(3)), (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Fetch testimonials
    const unsubscribeTestimonials = onSnapshot(query(collection(db, 'testimonials'), limit(3)), (snapshot) => {
      setTestimonials(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeCms();
      unsubscribeServices();
      unsubscribeTestimonials();
    };
  }, []);

  const defaultContent = {
    heroTitle: "Empowering Your Business with AkósoHub",
    heroSubtitle: "The all-in-one SaaS platform for Solar, Compliance, and Software Development.",
    ctaText: "Get Started Now",
    featuredTitle: "Our Core Services",
    testimonialsTitle: "What Our Clients Say"
  };

  const content = cmsContent || defaultContent;

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
              <Zap className="text-black" size={24} />
            </div>
            <span className="text-xl font-black text-gray-900 tracking-tight">AkósoHub</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#services" className="text-sm font-bold text-gray-500 hover:text-green-600 transition-colors">Services</a>
            <a href="#about" className="text-sm font-bold text-gray-500 hover:text-green-600 transition-colors">About</a>
            <a href="#testimonials" className="text-sm font-bold text-gray-500 hover:text-green-600 transition-colors">Testimonials</a>
            <Link to="/pricing" className="text-sm font-bold text-gray-500 hover:text-green-600 transition-colors">Pricing</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-bold text-gray-900 hover:text-green-600 transition-colors">Login</Link>
            <Link to="/register" className="px-6 py-2.5 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider"
          >
            <Sparkles size={14} />
            Next-Gen SaaS Platform
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black text-gray-900 leading-[1.1] tracking-tight max-w-4xl mx-auto"
          >
            {content.heroTitle}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed"
          >
            {content.heroSubtitle}
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link to="/register" className="w-full sm:w-auto px-10 py-4 bg-green-500 text-black font-bold rounded-2xl hover:bg-green-600 transition-all shadow-xl shadow-green-500/20 flex items-center justify-center gap-2">
              {content.ctaText}
              <ArrowRight size={20} />
            </Link>
            <a href="#services" className="w-full sm:w-auto px-10 py-4 bg-white text-gray-900 font-bold rounded-2xl border border-gray-200 hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
              View Services
            </a>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="services" className="py-24 bg-gray-50 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-black text-gray-900">{content.featuredTitle}</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Comprehensive solutions designed to scale your business operations efficiently.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                title: 'Solar Energy', 
                desc: 'Complete installation management and performance tracking for solar projects.',
                icon: <Sun className="text-yellow-500" />,
                color: 'bg-yellow-50'
              },
              { 
                title: 'Compliance', 
                desc: 'Streamlined regulatory applications for NAFDAC, SON, and more.',
                icon: <ShieldCheck className="text-blue-500" />,
                color: 'bg-blue-50'
              },
              { 
                title: 'Software Dev', 
                desc: 'Custom web and mobile application development with agile management.',
                icon: <Code className="text-purple-500" />,
                color: 'bg-purple-50'
              }
            ].map((service, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-green-200 transition-all group"
              >
                <div className={`w-16 h-16 ${service.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  {service.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{service.title}</h3>
                <p className="text-gray-500 leading-relaxed mb-6">{service.desc}</p>
                <button className="flex items-center gap-2 text-sm font-bold text-green-600 hover:text-green-700 transition-colors">
                  Learn More
                  <ArrowRight size={16} />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-5xl font-black text-gray-900">{content.testimonialsTitle}</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Trusted by leading companies across Nigeria and beyond.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.length === 0 ? (
              [1, 2, 3].map(i => (
                <div key={i} className="bg-white p-8 rounded-3xl border border-gray-100 space-y-6">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(s => <Star key={s} size={16} className="fill-yellow-400 text-yellow-400" />)}
                  </div>
                  <p className="text-gray-600 italic">"AkósoHub has completely transformed how we manage our solar installations. The efficiency gains are incredible."</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gray-100" />
                    <div>
                      <p className="font-bold text-gray-900">John Doe</p>
                      <p className="text-xs text-gray-500">CEO, SolarTech Nigeria</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              testimonials.map((t) => (
                <div key={t.id} className="bg-white p-8 rounded-3xl border border-gray-100 space-y-6">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(s => <Star key={s} size={16} className="fill-yellow-400 text-yellow-400" />)}
                  </div>
                  <p className="text-gray-600 italic">"{t.text}"</p>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gray-100" />
                    <div>
                      <p className="font-bold text-gray-900">{t.author}</p>
                      <p className="text-xs text-gray-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0f172a] text-white py-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
                <Zap className="text-black" size={24} />
              </div>
              <span className="text-xl font-black tracking-tight">AkósoHub</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Empowering African businesses with world-class technology solutions for solar, compliance, and software development.
            </p>
            <div className="flex items-center gap-4">
              <Facebook size={20} className="text-gray-400 hover:text-white cursor-pointer transition-colors" />
              <Twitter size={20} className="text-gray-400 hover:text-white cursor-pointer transition-colors" />
              <Instagram size={20} className="text-gray-400 hover:text-white cursor-pointer transition-colors" />
              <Linkedin size={20} className="text-gray-400 hover:text-white cursor-pointer transition-colors" />
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-6">Services</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><a href="#" className="hover:text-green-500 transition-colors">Solar Installation</a></li>
              <li><a href="#" className="hover:text-green-500 transition-colors">NAFDAC Compliance</a></li>
              <li><a href="#" className="hover:text-green-500 transition-colors">Web Development</a></li>
              <li><a href="#" className="hover:text-green-500 transition-colors">Mobile Apps</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Company</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><a href="#" className="hover:text-green-500 transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-green-500 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-green-500 transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-green-500 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Newsletter</h4>
            <p className="text-sm text-gray-400 mb-4">Stay updated with our latest features and news.</p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="Email address"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
              />
              <button className="p-2 bg-green-500 text-black rounded-xl hover:bg-green-600 transition-all">
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-white/5 text-center text-xs text-gray-500">
          © 2024 AkósoHub. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function Sparkles(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
