import { useState, useEffect } from 'react';
import { 
  Send, 
  Calendar as CalendarIcon, 
  Image as ImageIcon, 
  Video, 
  Smile, 
  Clock, 
  Facebook, 
  Instagram, 
  Twitter, 
  Linkedin,
  Sparkles,
  Plus,
  MoreHorizontal,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { collection, query, where, getDocs, addDoc, serverTimestamp, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

export default function OgbonAI() {
  const { user, activeTenant } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [scheduleTime, setScheduleTime] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!activeTenant?.id) return;
    const q = query(
      collection(db, 'social_posts'),
      where('tenantId', '==', activeTenant.id),
      orderBy('scheduledAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [activeTenant]);

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform]
    );
  };

  const generateCaption = async () => {
    if (!content) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate 3 engaging social media captions for the following topic: "${content}". Include relevant hashtags. Format as a list.`,
      });
      setContent(response.text || '');
    } catch (error) {
      console.error("AI generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSchedule = async () => {
    if (!content || selectedPlatforms.length === 0 || !scheduleTime || !activeTenant || !user) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'social_posts'), {
        tenantId: activeTenant.id,
        userId: user.uid,
        content,
        platforms: selectedPlatforms,
        scheduledAt: new Date(scheduleTime).toISOString(),
        status: 'scheduled',
        createdAt: serverTimestamp(),
        aiGenerated: false
      });
      setContent('');
      setSelectedPlatforms([]);
      setScheduleTime('');
    } catch (error) {
      console.error("Scheduling failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const platforms = [
    { id: 'facebook', icon: <Facebook size={20} />, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'instagram', icon: <Instagram size={20} />, color: 'text-pink-600', bg: 'bg-pink-50' },
    { id: 'twitter', icon: <Twitter size={20} />, color: 'text-sky-500', bg: 'bg-sky-50' },
    { id: 'linkedin', icon: <Linkedin size={20} />, color: 'text-blue-700', bg: 'bg-blue-50' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Composer */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Create New Post</h3>
            <div className="flex gap-2">
              {platforms.map(p => (
                <button
                  key={p.id}
                  onClick={() => togglePlatform(p.id)}
                  className={`p-2 rounded-xl transition-all ${
                    selectedPlatforms.includes(p.id) 
                      ? `${p.bg} ${p.color} ring-2 ring-current ring-offset-2` 
                      : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  {p.icon}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind? Use AI to help you craft the perfect caption..."
              className="w-full h-40 p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-green-500 focus:bg-white outline-none transition-all resize-none text-gray-700"
            />
            <button
              onClick={generateCaption}
              disabled={isGenerating || !content}
              className="absolute bottom-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-all shadow-sm"
            >
              {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} className="text-yellow-500" />}
              {isGenerating ? 'Generating...' : 'AI Enhance'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between mt-6 gap-4">
            <div className="flex items-center gap-2">
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                <ImageIcon size={20} />
              </button>
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                <Video size={20} />
              </button>
              <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors">
                <Smile size={20} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="datetime-local"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
              <button
                onClick={handleSchedule}
                disabled={isSubmitting || !content || selectedPlatforms.length === 0 || !scheduleTime}
                className="flex items-center gap-2 px-6 py-2 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 disabled:opacity-50 transition-all shadow-lg shadow-green-500/20"
              >
                {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Clock size={18} />}
                Schedule
              </button>
            </div>
          </div>
        </div>

        {/* Queue */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900">Scheduled Queue</h3>
          {posts.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-dashed border-gray-200 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CalendarIcon className="text-gray-300" size={32} />
              </div>
              <p className="text-gray-500">No posts scheduled yet. Start creating!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex gap-4"
                >
                  <div className="flex flex-col gap-2">
                    {post.platforms.map((p: string) => (
                      <div key={p} className={`p-1.5 rounded-lg bg-gray-50 ${platforms.find(pl => pl.id === p)?.color}`}>
                        {platforms.find(pl => pl.id === p)?.icon}
                      </div>
                    ))}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                        <Clock size={10} />
                        {new Date(post.scheduledAt).toLocaleString()}
                      </span>
                      <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        post.status === 'published' ? 'bg-green-100 text-green-600' :
                        post.status === 'failed' ? 'bg-red-100 text-red-600' :
                        'bg-blue-100 text-blue-600'
                      }`}>
                        {post.status}
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 line-clamp-2">{post.content}</p>
                  </div>
                  <button className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg self-start">
                    <MoreHorizontal size={18} />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar / Analytics */}
      <div className="space-y-6">
        <div className="bg-[#0f172a] p-6 rounded-2xl text-white">
          <h3 className="text-lg font-bold mb-6">Performance Overview</h3>
          <div className="space-y-6">
            {[
              { label: 'Total Reach', value: '12.4k', trend: '+14%', color: 'text-green-400' },
              { label: 'Engagement Rate', value: '4.8%', trend: '+2.1%', color: 'text-blue-400' },
              { label: 'Link Clicks', value: '842', trend: '+8%', color: 'text-yellow-400' },
            ].map((stat, i) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 font-medium">{stat.label}</p>
                  <h4 className="text-xl font-bold mt-1">{stat.value}</h4>
                </div>
                <span className={`text-xs font-bold ${stat.color}`}>{stat.trend}</span>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-all">
            View Detailed Reports
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Connected Accounts</h3>
          <div className="space-y-4">
            {platforms.map(p => (
              <div key={p.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${p.bg} ${p.color}`}>
                    {p.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-700 capitalize">{p.id}</span>
                </div>
                <div className="flex items-center gap-1.5 text-green-500">
                  <CheckCircle2 size={14} />
                  <span className="text-[10px] font-bold uppercase">Linked</span>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-3 border border-dashed border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
            <Plus size={16} />
            Add New Account
          </button>
        </div>
      </div>
    </div>
  );
}
