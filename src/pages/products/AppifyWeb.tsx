import { useState, useEffect } from 'react';
import { 
  Globe, 
  Layout, 
  Type, 
  Image as ImageIcon, 
  Square, 
  MousePointer2, 
  Plus, 
  Save, 
  Eye, 
  Settings, 
  Smartphone, 
  Monitor, 
  Tablet,
  ChevronLeft,
  ChevronRight,
  Layers,
  Palette,
  Undo2,
  Redo2,
  Trash2,
  Sparkles,
  Search,
  FileText,
  Share2,
  CheckCircle2,
  Loader2,
  MessageSquare,
  ShoppingBag,
  Library
} from 'lucide-react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { GoogleGenAI, Type as GeminiType } from "@google/genai";
import { updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../AuthContext';
import { WebsiteElement, SEOConfig, ThemeConfig } from '../../types';
import { WEBSITE_THEMES } from '../../constants/themes';
import { Link } from 'react-router-dom';

export default function AppifyWeb() {
  const { activeTenant } = useAuth();
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [elements, setElements] = useState<WebsiteElement[]>([
    { id: 'nav-1', type: 'navbar', content: 'AkósoHub' },
    { id: '1', type: 'hero', content: 'Welcome to Our Site' },
    { id: '2', type: 'features', content: 'Our Features' },
    { id: 'foot-1', type: 'footer', content: '© 2026 AkósoHub. All rights reserved.' },
  ]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'components' | 'theme' | 'seo' | 'ai' | 'templates'>('components');
  
  const [seo, setSeo] = useState<SEOConfig>({
    title: 'My Awesome Website',
    description: 'Built with AkósoHub Website Builder',
    keywords: 'saas, website, builder'
  });

  const [theme, setTheme] = useState<ThemeConfig>({
    primaryColor: '#22c55e',
    secondaryColor: '#0f172a',
    fontFamily: 'Inter',
    borderRadius: '12px'
  });

  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handlePublish = async () => {
    if (!activeTenant) return;
    try {
      await updateDoc(doc(db, 'tenants', activeTenant.id), {
        websiteConfig: {
          elements,
          theme,
          seo
        },
        updatedAt: new Date().toISOString()
      });
      alert('Website published successfully!');
    } catch (error) {
      console.error("Failed to publish website:", error);
      alert('Failed to publish website. Please try again.');
    }
  };

  const addElement = (type: WebsiteElement['type']) => {
    const newElement: WebsiteElement = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      content: type === 'button' ? 'Click Me' : 
               type === 'text' ? 'New text block' : 
               type === 'header' ? 'New Heading' :
               type === 'hero' ? 'Hero Section Title' : 
               type === 'navbar' ? 'Brand Name' :
               type === 'footer' ? '© 2026 Your Company' :
               type === 'contact_form' ? 'Contact Us' : 'New Section'
    };
    setElements([...elements, newElement]);
  };

  const removeElement = (id: string) => {
    setElements(elements.filter(el => el.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const generateWithAI = async () => {
    if (!aiPrompt) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a structured website layout for: "${aiPrompt}". 
        Return a JSON array of elements with "type" (navbar, hero, features, testimonials, text, button, contact_form, footer) and "content".
        Limit to 8 elements. Include a navbar at the start and footer at the end.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: GeminiType.ARRAY,
            items: {
              type: GeminiType.OBJECT,
              properties: {
                type: { type: GeminiType.STRING },
                content: { type: GeminiType.STRING }
              },
              required: ["type", "content"]
            }
          }
        }
      });

      const generated = JSON.parse(response.text);
      const newElements = generated.map((el: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        ...el
      }));
      setElements(newElements);
      setActiveTab('components');
    } catch (error) {
      console.error("AI Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateElementContent = async (elementId: string) => {
    const element = elements.find(el => el.id === elementId);
    if (!element) return;
    
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate professional content for a website ${element.type} section. 
        The website is about: "${aiPrompt || 'a professional business'}". 
        Return only the text content for the ${element.type}.`,
      });

      const newContent = response.text;
      setElements(elements.map(el => 
        el.id === elementId ? { ...el, content: newContent } : el
      ));
    } catch (error) {
      console.error("AI Content Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const applyTheme = (themeId: string) => {
    const themeTemplate = WEBSITE_THEMES.find(t => t.id === themeId);
    if (!themeTemplate) return;

    if (confirm(`Apply "${themeTemplate.name}" template? This will replace your current layout.`)) {
      setElements(themeTemplate.config.elements);
      setTheme(themeTemplate.config.theme);
      setSeo(themeTemplate.config.seo);
      setActiveTab('components');
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden">
      {/* Left Sidebar: Multi-functional */}
      <aside className="w-16 lg:w-72 bg-white border-r border-gray-200 flex flex-col">
        <div className="flex border-b border-gray-100">
          {[
            { id: 'components', icon: <Layers size={18} />, label: 'Build' },
            { id: 'templates', icon: <Library size={18} />, label: 'Templates' },
            { id: 'theme', icon: <Palette size={18} />, label: 'Style' },
            { id: 'seo', icon: <Search size={18} />, label: 'SEO' },
            { id: 'ai', icon: <Sparkles size={18} />, label: 'AI' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-4 flex flex-col items-center gap-1 transition-all ${
                activeTab === tab.id ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-bold uppercase hidden lg:block">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 p-4 overflow-y-auto">
          {activeTab === 'components' && (
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-4">Core Components</p>
              {[
                { id: 'navbar', icon: <Globe size={18} />, label: 'Navigation' },
                { id: 'hero', icon: <Layout size={18} />, label: 'Hero Section' },
                { id: 'header', icon: <Type size={18} />, label: 'Heading' },
                { id: 'text', icon: <Layout size={18} />, label: 'Text Block' },
                { id: 'features', icon: <Layers size={18} />, label: 'Features' },
                { id: 'testimonials', icon: <MessageSquare size={18} />, label: 'Testimonials' },
                { id: 'image', icon: <ImageIcon size={18} />, label: 'Image' },
                { id: 'button', icon: <Square size={18} />, label: 'Button' },
                { id: 'contact_form', icon: <FileText size={18} />, label: 'Contact Form' },
                { id: 'footer', icon: <Layout size={18} />, label: 'Footer' },
              ].map((comp) => (
                <button
                  key={comp.id}
                  onClick={() => addElement(comp.id as any)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 text-gray-600 hover:text-green-600 transition-all group border border-transparent hover:border-gray-100"
                >
                  <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-green-50 transition-colors">
                    {comp.icon}
                  </div>
                  <span className="text-sm font-medium hidden lg:block">{comp.label}</span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Your Templates</p>
                <Link to="/store" className="text-[10px] font-bold text-green-600 hover:underline flex items-center gap-1">
                  <ShoppingBag size={10} />
                  Marketplace
                </Link>
              </div>
              
              <div className="space-y-3">
                {WEBSITE_THEMES.filter(t => activeTenant?.purchasedThemes?.includes(t.id)).length === 0 ? (
                  <div className="p-6 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    <ShoppingBag className="mx-auto mb-2 text-gray-300" size={24} />
                    <p className="text-[10px] text-gray-500 font-medium">No purchased templates yet.</p>
                    <Link to="/store" className="mt-3 inline-block px-4 py-2 bg-green-500 text-black text-[10px] font-bold rounded-lg">
                      Visit Marketplace
                    </Link>
                  </div>
                ) : (
                  WEBSITE_THEMES.filter(t => activeTenant?.purchasedThemes?.includes(t.id)).map(theme => (
                    <button
                      key={theme.id}
                      onClick={() => applyTheme(theme.id)}
                      className="w-full group text-left p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-green-500 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-gray-900">{theme.name}</span>
                        <span className="text-[10px] px-2 py-0.5 bg-green-100 text-green-600 rounded-full font-bold uppercase">Owned</span>
                      </div>
                      <p className="text-[10px] text-gray-500 line-clamp-2">{theme.description}</p>
                    </button>
                  ))
                )}
              </div>

              <div className="pt-6 border-t border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-4">Marketplace Preview</p>
                <div className="space-y-3">
                  {WEBSITE_THEMES.filter(t => !activeTenant?.purchasedThemes?.includes(t.id)).slice(0, 3).map(theme => (
                    <div key={theme.id} className="p-4 bg-white rounded-2xl border border-gray-100 opacity-60 grayscale">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-gray-900">{theme.name}</span>
                        <span className="text-[10px] font-bold text-gray-400">₦{theme.price.toLocaleString()}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 line-clamp-1">{theme.description}</p>
                    </div>
                  ))}
                  <Link to="/store" className="w-full py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all text-xs flex items-center justify-center gap-2">
                    View All in Marketplace
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'theme' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Primary</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={theme.primaryColor}
                      onChange={(e) => setTheme({...theme, primaryColor: e.target.value})}
                      className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                    />
                    <span className="text-[10px] font-mono text-gray-400">{theme.primaryColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Secondary</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={theme.secondaryColor}
                      onChange={(e) => setTheme({...theme, secondaryColor: e.target.value})}
                      className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                    />
                    <span className="text-[10px] font-mono text-gray-400">{theme.secondaryColor}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-3">Border Radius ({theme.borderRadius})</label>
                <input 
                  type="range" 
                  min="0" 
                  max="32" 
                  value={parseInt(theme.borderRadius)}
                  onChange={(e) => setTheme({...theme, borderRadius: `${e.target.value}px`})}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-green-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-3">Typography</label>
                <div className="space-y-2">
                  {['Inter', 'Space Grotesk', 'JetBrains Mono', 'Playfair Display'].map(font => (
                    <button 
                      key={font}
                      onClick={() => setTheme({...theme, fontFamily: font})}
                      className={`w-full p-3 text-left rounded-xl border text-sm transition-all ${
                        theme.fontFamily === font ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-100 hover:bg-gray-50'
                      }`}
                      style={{ fontFamily: font }}
                    >
                      {font}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Meta Title</label>
                <input 
                  type="text" 
                  value={seo.title}
                  onChange={(e) => setSeo({...seo, title: e.target.value})}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Meta Description</label>
                <textarea 
                  rows={3}
                  value={seo.description}
                  onChange={(e) => setSeo({...seo, description: e.target.value})}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Keywords</label>
                <input 
                  type="text" 
                  value={seo.keywords}
                  onChange={(e) => setSeo({...seo, keywords: e.target.value})}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="keyword1, keyword2..."
                />
              </div>
              
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Search Preview</p>
                <h4 className="text-blue-600 text-sm font-medium truncate">{seo.title}</h4>
                <p className="text-green-700 text-[10px] truncate">https://{activeTenant?.id || 'your-site'}.akosohub.com</p>
                <p className="text-gray-500 text-[10px] line-clamp-2">{seo.description}</p>
              </div>

              <button className="w-full py-3 bg-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-200 transition-all text-xs flex items-center justify-center gap-2">
                <FileText size={14} />
                Generate Sitemap
              </button>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-2xl border border-green-100">
                <div className="flex items-center gap-2 text-green-700 mb-2">
                  <Sparkles size={16} />
                  <span className="text-xs font-bold uppercase">AI Assistant</span>
                </div>
                <p className="text-[10px] text-green-600 leading-relaxed">
                  Describe the website you want to build and I'll generate the structure for you.
                </p>
              </div>
              <textarea 
                placeholder="e.g. Create a landing page for a solar installation service in Lagos..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-green-500 resize-none"
                rows={5}
              />
              <button 
                onClick={generateWithAI}
                disabled={isGenerating || !aiPrompt}
                className="w-full py-4 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                {isGenerating ? 'Generating...' : 'Generate Page'}
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Canvas Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg"><Undo2 size={18} /></button>
            <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg"><Redo2 size={18} /></button>
          </div>

          <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl">
            {[
              { id: 'desktop', icon: <Monitor size={16} /> },
              { id: 'tablet', icon: <Tablet size={16} /> },
              { id: 'mobile', icon: <Smartphone size={16} /> },
            ].map((d) => (
              <button
                key={d.id}
                onClick={() => setDevice(d.id as any)}
                className={`p-2 rounded-lg transition-all ${
                  device === d.id ? 'bg-white text-green-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {d.icon}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-all">
              <Eye size={18} />
              Preview
            </button>
            <button 
              onClick={handlePublish}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-black font-bold rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-green-500/20"
            >
              <Save size={18} />
              Publish
            </button>
          </div>
        </header>

        {/* Canvas */}
        <div className="flex-1 overflow-auto p-12 flex justify-center bg-[#f1f5f9] scrollbar-hide">
          <motion.div
            layout
            className={`bg-white shadow-2xl transition-all duration-500 overflow-hidden relative ${
              device === 'desktop' ? 'w-full max-w-5xl' :
              device === 'tablet' ? 'w-[768px]' : 'w-[375px]'
            }`}
            style={{ 
              minHeight: '100%',
              fontFamily: theme.fontFamily,
              borderRadius: device === 'desktop' ? '0' : '32px',
              border: device === 'desktop' ? 'none' : '12px solid #1e293b'
            }}
          >
            {/* Reorderable Canvas Content */}
            <Reorder.Group 
              axis="y" 
              values={elements} 
              onReorder={setElements}
              className="p-12 space-y-8 min-h-full"
            >
              {elements.map((el) => (
                <Reorder.Item
                  key={el.id}
                  value={el}
                  onClick={() => setSelectedId(el.id)}
                  className={`group relative rounded-lg cursor-grab active:cursor-grabbing transition-all ${
                    selectedId === el.id ? 'ring-2 ring-green-500' : 'hover:ring-1 hover:ring-gray-200'
                  }`}
                >
                  {el.type === 'navbar' && (
                    <nav className="flex items-center justify-between p-6 border-b border-gray-100">
                      <span className="text-xl font-black text-gray-900">{el.content}</span>
                      <div className="flex items-center gap-6">
                        {['Services', 'Pricing', 'Contact'].map(item => (
                          <span key={item} className="text-sm font-medium text-gray-500 hover:text-gray-900 cursor-pointer">{item}</span>
                        ))}
                      </div>
                    </nav>
                  )}
                  {el.type === 'header' && <h1 className="text-4xl font-black text-gray-900 text-center py-6">{el.content}</h1>}
                  {el.type === 'text' && <p className="text-lg text-gray-600 text-center leading-relaxed py-4 px-12">{el.content}</p>}
                  {el.type === 'button' && (
                    <div className="flex justify-center py-4">
                      <button 
                        className="px-8 py-3 text-black font-bold rounded-xl shadow-lg transition-all"
                        style={{ backgroundColor: theme.primaryColor, borderRadius: theme.borderRadius }}
                      >
                        {el.content}
                      </button>
                    </div>
                  )}
                  {el.type === 'image' && (
                    <div className="px-12 py-6">
                      <div className="w-full h-64 bg-gray-100 rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-200">
                        <ImageIcon className="text-gray-300" size={48} />
                      </div>
                    </div>
                  )}
                  {el.type === 'hero' && (
                    <div className="py-20 text-center space-y-6 px-12">
                      <h1 className="text-6xl font-black text-gray-900 leading-tight">{el.content}</h1>
                      <p className="text-xl text-gray-500 max-w-2xl mx-auto">Transforming ideas into reality with cutting-edge technology and design.</p>
                      <button 
                        className="px-10 py-4 text-black font-bold rounded-full shadow-xl"
                        style={{ backgroundColor: theme.primaryColor }}
                      >
                        Start Project
                      </button>
                    </div>
                  )}
                  {el.type === 'features' && (
                    <div className="py-12 px-12">
                      <h2 className="text-3xl font-black text-gray-900 text-center mb-12">{el.content}</h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="p-6 bg-gray-50 rounded-2xl text-center space-y-4">
                            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center mx-auto shadow-sm">
                              <CheckCircle2 className="text-green-500" />
                            </div>
                            <h4 className="font-bold text-gray-900">Feature {i}</h4>
                            <p className="text-sm text-gray-500">High-performance solutions tailored to your needs.</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {el.type === 'testimonials' && (
                    <div className="py-12 px-12 bg-gray-50">
                      <h2 className="text-3xl font-black text-gray-900 text-center mb-12">{el.content}</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {[1, 2].map(i => (
                          <div key={i} className="p-8 bg-white rounded-3xl shadow-sm space-y-4">
                            <p className="text-gray-600 italic">"The team at AkósoHub delivered beyond our expectations. Highly recommended!"</p>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gray-100" />
                              <div>
                                <p className="text-sm font-bold text-gray-900">Client Name</p>
                                <p className="text-xs text-gray-400">CEO, TechCorp</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {el.type === 'contact_form' && (
                    <div className="py-12 px-12">
                      <div className="max-w-xl mx-auto bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
                        <h2 className="text-2xl font-black text-gray-900 text-center">{el.content}</h2>
                        <div className="space-y-4">
                          <input type="text" placeholder="Name" className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none" />
                          <input type="email" placeholder="Email" className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none" />
                          <textarea placeholder="Message" rows={4} className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none resize-none" />
                          <button 
                            className="w-full py-4 text-black font-bold rounded-xl shadow-lg"
                            style={{ backgroundColor: theme.primaryColor }}
                          >
                            Send Message
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  {el.type === 'footer' && (
                    <footer className="py-12 px-12 border-t border-gray-100 text-center space-y-6">
                      <div className="flex items-center justify-center gap-6">
                        {['Twitter', 'LinkedIn', 'GitHub'].map(social => (
                          <span key={social} className="text-sm font-medium text-gray-400 hover:text-gray-900 cursor-pointer">{social}</span>
                        ))}
                      </div>
                      <p className="text-sm text-gray-400">{el.content}</p>
                    </footer>
                  )}

                  {/* Element Actions */}
                  <AnimatePresence>
                    {selectedId === el.id && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute -top-12 right-0 flex items-center gap-1 bg-white shadow-xl border border-gray-100 rounded-xl p-1.5 z-10"
                      >
                        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg"><Settings size={16} /></button>
                        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg"><Palette size={16} /></button>
                        <div className="w-px h-5 bg-gray-100 mx-1" />
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeElement(el.id); }}
                          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Drop Indicator */}
                  <div className="absolute inset-x-0 -bottom-4 h-1 bg-green-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-full" />
                </Reorder.Item>
              ))}

              {elements.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 py-40 border-2 border-dashed border-gray-100 rounded-3xl">
                  <Plus size={48} className="mb-4 opacity-10" />
                  <p className="font-medium">Drag components here or use AI to start</p>
                </div>
              )}
            </Reorder.Group>
          </motion.div>
        </div>
      </main>

      {/* Right Sidebar: Properties */}
      <aside className="w-72 bg-white border-l border-gray-200 hidden xl:block">
        <div className="p-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">Element Properties</h3>
        </div>
        <div className="p-6 space-y-6">
          {selectedId ? (
            <>
              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 mb-6">
                <div className="flex items-center gap-2 text-blue-700 mb-2">
                  <Sparkles size={16} />
                  <span className="text-xs font-bold uppercase">AI Content</span>
                </div>
                <button 
                  onClick={() => generateElementContent(selectedId)}
                  disabled={isGenerating}
                  className="w-full py-2 bg-white text-blue-600 text-[10px] font-bold rounded-lg border border-blue-200 hover:bg-blue-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isGenerating ? <Loader2 className="animate-spin" size={12} /> : <Sparkles size={12} />}
                  Generate Content
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Content</label>
                <textarea 
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none resize-none"
                  rows={4}
                  value={elements.find(el => el.id === selectedId)?.content}
                  onChange={(e) => {
                    const newElements = elements.map(el => 
                      el.id === selectedId ? { ...el, content: e.target.value } : el
                    );
                    setElements(newElements);
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Alignment</label>
                <div className="flex items-center gap-1 p-1 bg-gray-50 rounded-xl border border-gray-100">
                  {['left', 'center', 'right'].map(align => (
                    <button key={align} className="flex-1 py-2 text-[10px] font-bold uppercase rounded-lg hover:bg-white hover:shadow-sm transition-all text-gray-400 hover:text-gray-900">
                      {align}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-6 border-t border-gray-100">
                <button 
                  onClick={() => removeElement(selectedId)}
                  className="w-full py-3 flex items-center justify-center gap-2 text-red-500 font-bold text-xs hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 size={14} />
                  Delete Element
                </button>
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-gray-400">
              <MousePointer2 size={32} className="mx-auto mb-4 opacity-10" />
              <p className="text-xs">Select an element to edit its properties</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
