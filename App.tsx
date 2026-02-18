
import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { GoogleGenAI } from "@google/genai";
import {
  Sparkles,
  Briefcase,
  Users,
  ArrowUpRight,
  ExternalLink,
  Mail,
  Send,
  ArrowUp,
  CheckCircle2,
  X,
  LayoutDashboard,
  LogOut,
  Plus,
  Trash2,
  MessageSquare,
  Settings,
  Eye,
  EyeOff,
  Lock,
  User,
  BarChart3,
  Activity,
  ArrowRight,
  RefreshCw,
  Facebook,
  Linkedin,
  Github,
  Twitter,
  Edit3,
  ToggleLeft,
  ToggleRight,
  MapPin,
  Copy,
  Check,
  UploadCloud,
  PenTool,
  Smartphone,
  Globe2,
  LayoutGrid,
  Code2,
  Palette,
  Type,
  FileImage,
  Link as LinkIcon,
  Menu,
  Bell,
  Search,
  ShoppingCart,
  Cpu,
  MousePointer2,
  ShieldCheck,
  Star,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Rocket
} from 'lucide-react';
import { ProjectCategory, Project, Service } from './types';

// --- UI Constants for Consistency ---
const UI = {
  sectionPadding: "py-20 sm:py-28", // Slightly reduced for better flow
  container: "container mx-auto px-6",
  // Adjusted headings for better hierarchy
  heading1: "text-4xl sm:text-5xl md:text-7xl font-black tracking-tighter leading-[1.1] text-white",
  heading2: "text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter leading-tight text-white",
  heading3: "text-xl sm:text-2xl font-black tracking-tight text-white",
  paragraph: "text-slate-400 text-sm sm:text-base leading-7 font-medium",
  subHeading: "text-accent font-black text-[10px] sm:text-xs tracking-[0.3em] uppercase mb-4 block",

  // Refined card padding
  card: "glass-morphism rounded-[2rem] border border-white/5 p-6 sm:p-8 transition-all duration-500 hover:border-accent/30 hover:shadow-glow",

  // Sleeker buttons
  buttonPrimary: "bg-accent hover:bg-accent-dark text-space-950 rounded-2xl font-black text-sm transition-all active-scale shadow-lg shadow-accent/20 flex items-center justify-center gap-2 py-3.5 px-6",
  buttonSecondary: "bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl font-bold text-sm transition-all active-scale flex items-center justify-center gap-2 py-3.5 px-6",

  // Refined inputs
  input: "w-full bg-space-950/50 border border-white/10 rounded-2xl py-3.5 px-5 text-sm font-bold text-white focus:border-accent focus:bg-space-950 outline-none transition-all placeholder:text-slate-600 text-right",
  label: "text-slate-400 text-xs font-bold mb-2 block text-right",
};

// --- Reusable Reveal Component ---
const Reveal: React.FC<{ children: React.ReactNode, delay?: number, direction?: 'up' | 'down' | 'left' | 'right' | 'scale', className?: string }> = ({ children, delay = 0, direction = 'up', className = "" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const getTransform = () => {
    if (isVisible) return 'translate(0, 0) scale(1)';
    switch (direction) {
      case 'up': return 'translateY(30px) scale(0.98)';
      case 'down': return 'translateY(-30px) scale(0.98)';
      case 'left': return 'translateX(30px) scale(0.98)';
      case 'right': return 'translateX(-30px) scale(0.98)';
      case 'scale': return 'scale(0.9)';
      default: return 'translateY(30px) scale(0.98)';
    }
  };

  return (
    <div
      ref={ref}
      className={`transition-all duration-[800ms] cubic-bezier(0.25, 1, 0.5, 1) ${className}`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: getTransform(),
        transitionDelay: `${delay}ms`,
        willChange: 'transform, opacity'
      }}
    >
      {children}
    </div>
  );
};

import { supabase } from './supabaseClient';

// --- App Main Component ---
const App: React.FC = () => {
  // Navigation & Authentication State
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'messages' | 'settings'>('overview');
  const [loginError, setLoginError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Navigation State for Portfolio
  const [portfolioView, setPortfolioView] = useState<'home' | 'all-projects'>('home');

  // Modal States
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Project Management State (Add/Edit)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newProjectForm, setNewProjectForm] = useState({
    title: '',
    category: ProjectCategory.PROGRAMMING,
    image: '',
    description: '',
    link: ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Delete Confirmation State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [projectToDeleteId, setProjectToDeleteId] = useState<number | null>(null);

  const confirmDeleteProject = (id: number) => {
    setProjectToDeleteId(id);
    setShowDeleteModal(true);
  };

  const executeDeleteProject = async () => {
    if (projectToDeleteId) {
      console.log('Deleting project with ID:', projectToDeleteId);
      const { error } = await supabase.from('projects').delete().eq('id', projectToDeleteId);

      if (error) {
        console.error('Delete error:', error);
        alert('فشل الحذف: ' + error.message);
      } else {
        console.log('Delete successful');
        await fetchProjects();
      }
      setShowDeleteModal(false);
      setProjectToDeleteId(null);
    }
  };

  // Portfolio Content State
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>(ProjectCategory.ALL);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [formState, setFormState] = useState({ loading: false, success: false });
  const [requestFormState, setRequestFormState] = useState({ loading: false, success: false });
  const [copied, setCopied] = useState(false);
  const [settings, setSettings] = useState({
    maintenance: false,
    notifications: true,
    publicProfile: true
  });

  // Dynamic Content with Supabase
  const [projectsList, setProjectsList] = useState<Project[]>([]);
  const [messages, setMessages] = useState<any[]>([]);

  // Fetch Data on Load
  useEffect(() => {
    fetchProjects();
    fetchMessages();
  }, []);

  const fetchProjects = async () => {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (error) console.error('Error fetching projects:', error);
    else setProjectsList(data || []);
  };

  const fetchMessages = async () => {
    const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
    if (error) console.error('Error fetching messages:', error);
    else setMessages(data || []);
  };

  useEffect(() => {
    localStorage.setItem('isLoggedIn', isLoggedIn.toString());
  }, [isLoggedIn]);

  const handleLoginSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    const formData = new FormData(e.currentTarget);
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;

    // Default Credentials: admin / 123456 (Ideally, move this to Supabase Auth later)
    setTimeout(() => {
      if (username === 'admin' && password === '123456') {
        setIsLoggedIn(true);
        setShowLogin(false);
        setIsAdminMode(true);
        setIsLoggingIn(false);
      } else {
        setLoginError('بيانات الدخول غير صحيحة، حاول مرة أخرى.');
        setIsLoggingIn(false);
      }
    }, 1200);
  };

  const handleAdminClick = () => {
    if (isLoggedIn) {
      setIsAdminMode(true);
    } else {
      setShowLogin(true);
    }
  };

  const handleAIContentGeneration = async () => {
    if (!newProjectForm.title) {
      alert('يرجى إدخال اسم المشروع أولاً ليتمكن الذكاء الاصطناعي من إنشاء الوصف.');
      return;
    }

    setIsGeneratingAI(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const prompt = `اكتب وصفاً احترافياً وجذاباً وموجزاً لمشروع تقني بعنوان "${newProjectForm.title}" في فئة "${newProjectForm.category}". الوصف يجب أن يكون باللغة العربية الفصحى، مناسباً لمعرض أعمال (Portfolio) لمطور محترف، ولا يتجاوز 35 كلمة.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setNewProjectForm(prev => ({ ...prev, description: response.text?.trim() || '' }));
    } catch (error) {
      console.error('AI Generation Error:', error);
      alert('حدث خطأ أثناء محاولة إنشاء الوصف. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("حجم الصورة كبير جداً. يرجى اختيار صورة أقل من 2 ميجابايت.");
        return;
      }
      setImageFile(file); // Store file for upload

      // Keep preview logic
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProjectForm(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormState({ ...formState, loading: true }); // Use loading state if UI supports it

    let imageUrl = newProjectForm.image;

    // Upload Image if new file selected
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const { data, error } = await supabase.storage
        .from('images')
        .upload(fileName, imageFile);

      if (error) {
        console.error('Upload Error:', error);
        alert('فشل رفع الصورة: ' + error.message);
        setFormState({ ...formState, loading: false });
        return;
      }

      if (data) {
        const { data: { publicUrl } } = supabase.storage
          .from('images')
          .getPublicUrl(fileName);
        imageUrl = publicUrl;
      }
    }

    const projectData = {
      title: newProjectForm.title,
      category: newProjectForm.category,
      image: imageUrl,
      description: newProjectForm.description,
      link: newProjectForm.link
    };

    if (editingId) {
      const { error } = await supabase.from('projects').update(projectData).eq('id', editingId);
      if (error) alert('Error updating project: ' + error.message);
    } else {
      const { error } = await supabase.from('projects').insert([projectData]);
      if (error) alert('Error adding project: ' + error.message);
    }

    await fetchProjects();
    setFormState({ ...formState, loading: false });
    closeProjectModal();
  };

  const openEditModal = (project: Project) => {
    setEditingId(project.id);
    setNewProjectForm({
      title: project.title,
      category: project.category,
      image: project.image,
      description: project.description || '',
      link: project.link || ''
    });
    setImageFile(null);
    setShowAddProjectModal(true);
  };

  const closeProjectModal = () => {
    setShowAddProjectModal(false);
    setEditingId(null);
    setNewProjectForm({ title: '', category: ProjectCategory.PROGRAMMING, image: '', description: '', link: '' });
    setImageFile(null);
  };

  const deleteProject = async (id: number) => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا المشروع؟')) {
      console.log('Deleting project with ID:', id);
      const { error } = await supabase.from('projects').delete().eq('id', id);

      if (error) {
        console.error('Delete error:', error);
        alert('فشل الحذف: ' + error.message);
      } else {
        console.log('Delete successful');
        // Force refresh from server to ensure sync
        await fetchProjects();
      }
    }
  };

  const deleteMessage = async (id: number) => {
    if (window.confirm('هل تريد حذف هذه الرسالة؟')) {
      const { error } = await supabase.from('messages').delete().eq('id', id);
      if (error) {
        alert('فشل الحذف: ' + error.message);
      } else {
        setMessages(messages.filter(m => m.id !== id));
      }
    }
  };

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormState({ ...formState, loading: true });

    const formData = new FormData(e.currentTarget);
    const serviceType = formData.get('service_type');
    const messageText = formData.get('message');

    const newMessage = {
      sender: formData.get('name'),
      email: formData.get('email'),
      text: serviceType ? `[${serviceType}] ${messageText}` : messageText,
    };

    const { error } = await supabase.from('messages').insert([newMessage]);

    if (error) {
      alert('فشل الإرسال: ' + error.message);
      setFormState({ loading: false, success: false });
    } else {
      await fetchMessages();
      setFormState({ loading: false, success: true });
      setTimeout(() => {
        setFormState({ loading: false, success: false }); // Reset success
      }, 3000);
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRequestFormState({ ...requestFormState, loading: true });

    const formData = new FormData(e.currentTarget);
    const newMessage = {
      sender: formData.get('name'),
      email: formData.get('email'),
      text: `[طلب خدمة: ${formData.get('service')}] - تفاصيل: ${formData.get('details')}`,
    };

    const { error } = await supabase.from('messages').insert([newMessage]);

    if (error) {
      alert('فشل الإرسال: ' + error.message);
      setRequestFormState({ loading: false, success: false });
    } else {
      await fetchMessages();
      setRequestFormState({ loading: false, success: true });
      setTimeout(() => {
        setShowRequestModal(false);
        setRequestFormState({ loading: false, success: false });
      }, 2000);
    }
  };

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const copyEmail = () => {
    navigator.clipboard.writeText('sohaib200596@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const services: Service[] = [
    {
      id: 'web',
      title: 'تطوير الويب الفاخر',
      description: 'بناء تطبيقات ويب فائقة الأداء باستخدام أحدث التقنيات لضمان تجربة مستخدم سريعة وسلسة.',
      image: '',
      icon: <Cpu />,
      features: ['تطبيقات Real-time', 'تحسين أداء مذهل', 'واجهات ذكية تفاعلية']
    },
    {
      id: 'uiux',
      title: 'تصميم تجربة المستخدم',
      description: 'تحويل الأفكار المعقدة إلى واجهات بسيطة وجذابة تعزز ولاء عملائك وترفع من جودة منتجك.',
      image: '',
      icon: <MousePointer2 />,
      features: ['نماذج أولية تفاعلية', 'تحليل رحلة العميل', 'تصميم عصري Minimalist']
    },
    {
      id: 'brand',
      title: 'بناء الهوية البصرية',
      description: 'نصيغ هوية بصرية قوية تعبر عن جوهر علامتك التجارية وتترك انطباعاً دائماً لا يُنسى.',
      image: '',
      icon: <Sparkles />,
      features: ['تصميم شعارات مبتكر', 'دليل هوية متكامل', 'تصميم منصات التواصل']
    }
  ];

  // --- Administrative View (Dashboard) ---
  const renderDashboard = () => (
    <div className="min-h-screen bg-[#050a18] flex flex-col lg:flex-row rtl animate-fade-in text-right relative overflow-hidden font-sans">
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      {isSidebarOpen && (
        <div className="fixed inset-0 bg-space-950/80 backdrop-blur-sm z-[105] lg:hidden transition-all duration-300" onClick={() => setIsSidebarOpen(false)} />
      )}

      <aside className={`fixed lg:sticky top-0 right-0 h-screen w-64 bg-[#080d21]/95 backdrop-blur-3xl border-l border-white/5 p-6 flex flex-col gap-8 shadow-2xl z-[110] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between lg:justify-start gap-4 px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-space-950 shadow-xl shadow-accent/20 rotate-3 transition-transform hover:rotate-6">
              <LayoutDashboard size={20} />
            </div>
            <div className="text-right">
              <span className="font-black text-lg tracking-tighter text-white block leading-tight">المدير</span>
              <span className="text-accent text-[8px] font-bold uppercase tracking-[0.2em] block mt-0.5">Control Center</span>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-slate-500 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-col gap-1.5 flex-1 overflow-y-auto scrollbar-hide py-4">
          {[
            { id: 'overview', icon: <BarChart3 size={18} />, label: 'الرئيسية' },
            { id: 'projects', icon: <Briefcase size={18} />, label: 'إدارة المشاريع' },
            { id: 'messages', icon: <MessageSquare size={18} />, label: 'صندوق الوارد' },
            { id: 'settings', icon: <Settings size={18} />, label: 'إعدادات الحساب' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id as any); setIsSidebarOpen(false); }}
              className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl font-bold text-xs transition-all duration-300 relative group ${activeTab === item.id
                ? 'bg-accent text-space-950 shadow-lg shadow-accent/10 translate-x-1'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
            >
              <div className="relative z-10">{item.icon}</div>
              <span className="relative z-10">{item.label}</span>
              {activeTab === item.id && (
                <div className="absolute left-3 w-1.5 h-1.5 bg-space-950 rounded-full animate-pulse" />
              )}
            </button>
          ))}
        </nav>

        <div className="pt-6 border-t border-white/5 space-y-3">
          <button
            onClick={() => { setIsAdminMode(false); setIsSidebarOpen(false); }}
            className={`w-full h-12 ${UI.buttonSecondary}`}
          >
            <Eye size={16} className="group-hover:text-accent transition-colors" />
            <span>عرض الموقع الحي</span>
          </button>
          <button
            onClick={() => { setIsLoggedIn(false); setIsAdminMode(false); localStorage.removeItem('isLoggedIn'); }}
            className={`w-full h-12 bg-red-500/5 hover:bg-red-500/10 text-red-400 border border-red-500/10 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 group`}
          >
            <LogOut size={16} className="group-hover:-translate-x-0.5 transition-transform" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 bg-grid relative flex flex-col h-screen overflow-hidden">
        <header className="sticky top-0 z-50 bg-[#050a18]/70 backdrop-blur-xl border-b border-white/5 px-6 lg:px-10 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white active-scale">
              <Menu size={20} />
            </button>
            <div className="relative max-w-xs w-full hidden md:block group">
              <Search size={16} className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-600 group-focus-within:text-accent transition-colors" />
              <input className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pr-10 pl-4 text-[11px] text-white focus:border-accent outline-none transition-all placeholder:text-slate-700 focus:bg-white/10 text-right" placeholder="بحث سريع..." />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/5 border border-emerald-500/10">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Active</span>
            </div>
            <button className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white relative active-scale group">
              <Bell size={18} />
              <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-accent rounded-full border-2 border-[#050a18]" />
            </button>
            <div className="flex items-center gap-3 pr-4 border-r border-white/10">
              <div className="text-right hidden sm:block">
                <p className="text-white font-black text-[11px] leading-none">صهيب أحمد</p>
                <p className="text-slate-600 text-[8px] font-bold mt-1 uppercase">Admin</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-accent/20 overflow-hidden border border-accent/20 shrink-0 shadow-lg">
                <img src="https://soohaib.netlify.app/assets/me-BT6Mk-Un.png" className="w-full h-full object-cover grayscale" />
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 scrollbar-hide">
          <div className="max-w-6xl mx-auto space-y-8 animate-fade-in text-right">

            {/* --- Overview Tab --- */}
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-fade-in">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div>
                    <h2 className={UI.heading2}>لوحة القيادة</h2>
                    <p className={UI.paragraph + " mt-2"}>مرحباً بعودتك، إليك ملخص سريع لأداء موقعك.</p>
                  </div>
                  <button onClick={() => setShowAddProjectModal(true)} className={UI.buttonPrimary + " self-start"}>
                    <Plus size={18} />
                    <span>إضافة مشروع جديد</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { icon: <Briefcase size={20} />, label: 'إجمالي الأعمال', value: projectsList.length, trend: '+2', color: 'emerald' },
                    { icon: <MessageSquare size={20} />, label: 'الرسائل الواردة', value: messages.length, trend: '+5', color: 'blue' },
                    { icon: <Users size={20} />, label: 'الزيارات اليومية', value: '342', trend: '+12%', color: 'purple' },
                    { icon: <ShieldCheck size={20} />, label: 'حالة النظام', value: 'ممتاز', trend: 'Stable', color: 'emerald' }
                  ].map((stat, i) => (
                    <div key={i} className="glass-morphism p-6 rounded-[2rem] border border-white/5 hover:border-accent/30 transition-all group overflow-hidden relative shadow-lg text-right">
                      <div className={`w-14 h-14 rounded-2xl bg-${stat.color}-500/10 flex items-center justify-center text-${stat.color}-400 mb-6 relative z-10 transition-transform group-hover:scale-105 shadow-inner border border-${stat.color}-500/10`}>
                        {stat.icon}
                      </div>
                      <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] mb-2 relative z-10">{stat.label}</p>
                      <div className="flex items-end justify-between relative z-10">
                        <h4 className="text-3xl font-black text-white tracking-tighter leading-none">{stat.value}</h4>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-lg border ${stat.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/10' : 'bg-blue-500/10 text-blue-500 border-blue-500/10'}`}>{stat.trend}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recent Activity Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className={UI.card}>
                    <h3 className={UI.heading3 + " mb-6 flex items-center gap-2"}>
                      <Activity size={20} className="text-accent" />
                      النشاط الأخير
                    </h3>
                    <div className="space-y-6">
                      <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                        <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0 mt-1">
                          <MessageSquare size={16} />
                        </div>
                        <div>
                          <p className="text-white text-sm font-bold">رسالة جديدة من "شركة المستقبل"</p>
                          <p className="text-slate-500 text-xs mt-1">استفسار بخصوص خدمات التصميم...</p>
                          <span className="text-slate-600 text-[9px] font-bold block mt-2">منذ ساعتين</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                        <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0 mt-1">
                          <Plus size={16} />
                        </div>
                        <div>
                          <p className="text-white text-sm font-bold">تم إضافة مشروع جديد</p>
                          <p className="text-slate-500 text-xs mt-1">مشروع "واجهة متجر إلكتروني" تمت إضافته للمعرض.</p>
                          <span className="text-slate-600 text-[9px] font-bold block mt-2">منذ يوم واحد</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className={UI.card + " flex flex-col justify-center items-center text-center"}>
                    <div className="w-20 h-20 rounded-[2rem] bg-accent/5 flex items-center justify-center text-accent mb-6 border border-accent/10">
                      <Rocket size={32} />
                    </div>
                    <h3 className={UI.heading3 + " mb-2"}>تعزيز الموقع</h3>
                    <p className={UI.paragraph + " mb-8"}>قم بتحسين أداء موقعك ومراجعة الكلمات المفتاحية للوصول لجمهور أكبر.</p>
                    <button className={UI.buttonSecondary}>تحليل SEO (قريباً)</button>
                  </div>
                </div>
              </div>
            )}

            {/* --- Projects Management Tab --- */}
            {activeTab === 'projects' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className={UI.heading2}>إدارة المشاريع</h2>
                    <p className={UI.paragraph + " mt-2"}>لديك {projectsList.length} مشروع في المعرض</p>
                  </div>
                  <button onClick={() => { setEditingId(null); setShowAddProjectModal(true); }} className={UI.buttonPrimary}>
                    <Plus size={18} /> إضافة
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projectsList.map((project) => (
                    <div key={project.id} className="group glass-morphism rounded-[2rem] overflow-hidden border border-white/5 hover:border-accent/30 transition-all relative shadow-lg">
                      <div className="h-48 w-full overflow-hidden relative">
                        <img src={project.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                        <span className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1.5 rounded-lg border border-white/10">{project.category}</span>
                      </div>
                      <div className="p-6">
                        <h3 className="text-white font-bold text-lg mb-2">{project.title}</h3>
                        <p className="text-slate-500 text-xs line-clamp-2 mb-6 leading-relaxed">{project.description}</p>
                        <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                          <button onClick={() => openEditModal(project)} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-white/5">
                            <Edit3 size={14} /> تعديل
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              confirmDeleteProject(project.id);
                            }}
                            className="w-10 h-10 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/10 flex items-center justify-center transition-colors cursor-pointer relative z-20"
                            title="حذف المشروع"
                          >
                            <Trash2 size={16} className="pointer-events-none" />
                          </button>

                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* --- Messages Inbox Tab --- */}
            {activeTab === 'messages' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className={UI.heading2}>صندوق الوارد</h2>
                    <p className={UI.paragraph + " mt-2"}>الرسائل والاستفسارات الحديثة</p>
                  </div>
                </div>

                <div className="glass-morphism rounded-[2rem] border border-white/5 overflow-hidden">
                  {messages.length === 0 ? (
                    <div className="p-16 text-center text-slate-500">
                      <MessageSquare size={48} className="mx-auto mb-6 opacity-20" />
                      <p className="text-base font-bold">لا توجد رسائل جديدة</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/5">
                      {messages.map((msg) => (
                        <div key={msg.id} className="p-6 hover:bg-white/[0.02] transition-colors flex flex-col sm:flex-row gap-6 items-start sm:items-center group">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent to-emerald-700 flex items-center justify-center text-white font-black text-sm shrink-0 shadow-lg shadow-accent/10">
                            {msg.sender.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0 text-right">
                            <div className="flex items-center justify-between mb-1.5">
                              <h4 className="text-white font-bold text-base truncate">{msg.sender}</h4>
                              <span className="text-slate-600 text-[10px] font-bold bg-white/5 px-2 py-1 rounded-lg">{msg.date}</span>
                            </div>
                            <p className="text-accent text-xs truncate mb-1 font-medium">{msg.email}</p>
                            <p className="text-slate-300 text-sm line-clamp-1 leading-relaxed">{msg.text}</p>
                          </div>
                          <button onClick={() => deleteMessage(msg.id)} className="w-10 h-10 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/10 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 sm:self-center self-end">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* --- Settings Tab --- */}
            {activeTab === 'settings' && (
              <div className="space-y-8 animate-fade-in">
                <h2 className={UI.heading2}>إعدادات النظام</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className={UI.card}>
                    <h3 className={UI.heading3 + " mb-6"}>عام</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                        <div className="flex items-center gap-3">
                          <div className={`w-2.5 h-2.5 rounded-full ${settings.maintenance ? 'bg-yellow-500' : 'bg-emerald-500'}`} />
                          <span className="text-slate-300 text-sm font-bold">وضع الصيانة</span>
                        </div>
                        <button onClick={() => setSettings({ ...settings, maintenance: !settings.maintenance })} className={`text-3xl transition-colors ${settings.maintenance ? 'text-accent' : 'text-slate-600'}`}>
                          {settings.maintenance ? <ToggleRight /> : <ToggleLeft />}
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                        <span className="text-slate-300 text-sm font-bold mr-5">الملف الشخصي العام</span>
                        <button onClick={() => setSettings({ ...settings, publicProfile: !settings.publicProfile })} className={`text-3xl transition-colors ${settings.publicProfile ? 'text-accent' : 'text-slate-600'}`}>
                          {settings.publicProfile ? <ToggleRight /> : <ToggleLeft />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className={UI.card}>
                    <h3 className={UI.heading3 + " mb-6"}>الأمان</h3>
                    <button className={`w-full ${UI.buttonSecondary} justify-start px-6 mb-3`}>
                      تغيير كلمة المرور
                    </button>
                    <button className={`w-full bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 text-red-400 rounded-2xl font-bold text-sm transition-all flex items-center justify-start gap-2 py-3.5 px-6`}>
                      تسجيل الخروج من كل الأجهزة
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
        {showDeleteModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center px-4" style={{ direction: 'rtl' }}>
            <div className="absolute inset-0 bg-[#050a18]/80 backdrop-blur-sm" onClick={() => setShowDeleteModal(false)} />
            <div className="bg-[#080d21] border border-white/10 rounded-3xl p-8 max-w-sm w-full relative z-10 animate-fade-in text-center shadow-2xl">
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mx-auto mb-6 border border-red-500/20">
                <Trash2 size={32} />
              </div>
              <h3 className="text-white font-bold text-xl mb-2">حذف المشروع؟</h3>
              <p className="text-slate-400 text-sm mb-8 leading-relaxed">هل أنت متأكد من رغبتك في حذف هذا المشروع؟ هذا الإجراء لا يمكن التراجع عنه.</p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-sm transition-colors border border-white/5"
                >
                  إلغاء
                </button>
                <button
                  onClick={executeDeleteProject}
                  className="flex-1 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-colors shadow-lg shadow-red-500/20"
                >
                  حذف نهائي
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );

  // --- Portfolio View ---
  const renderPortfolio = () => {
    const displayedProjects = portfolioView === 'home'
      ? projectsList.slice(0, 4)
      : projectsList.filter(p => activeFilter === ProjectCategory.ALL || p.category === activeFilter);

    if (portfolioView === 'all-projects') {
      return (
        <div className="min-h-screen bg-space-950 w-full overflow-x-hidden text-right animate-fade-in pt-28 pb-20">
          <Navbar onAdminClick={handleAdminClick} isLoggedIn={isLoggedIn} />
          <div className="container mx-auto px-6">
            <Reveal className="w-full text-right mb-12">
              <button onClick={() => { setPortfolioView('home'); window.scrollTo(0, 0); }} className="flex items-center gap-2 text-slate-500 hover:text-accent transition-all mb-4 group font-bold text-xs uppercase tracking-widest">
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                <span>العودة للرئيسية</span>
              </button>
              <h1 className={UI.heading1}>كافة <span className="gradient-text">المشاريع</span></h1>
              <p className={UI.paragraph + " mt-6 max-w-2xl ml-auto"}>تصفح معرض أعمالنا الكامل واستكشف الحلول الرقمية التي قدمناها لعملائنا.</p>
            </Reveal>

            {/* Enhanced Filters */}
            <div className="flex justify-center mb-16">
              <div className="inline-flex items-center bg-white/5 p-1.5 rounded-2xl border border-white/10 relative">
                {[ProjectCategory.ALL, ProjectCategory.PROGRAMMING, ProjectCategory.DESIGN].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveFilter(cat)}
                    className={`relative z-10 px-8 py-3 rounded-xl text-xs font-bold transition-all duration-300 ${activeFilter === cat ? 'text-space-950' : 'text-slate-400 hover:text-white'}`}
                  >
                    {cat}
                    {activeFilter === cat && (
                      <div className="absolute inset-0 bg-accent rounded-xl -z-10 shadow-lg shadow-accent/20 animate-scale-in" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedProjects.map((project, i) => (
                <Reveal key={project.id} delay={i * 100} direction="up">
                  <div onClick={() => setSelectedProject(project)} className="group relative overflow-hidden rounded-[2.5rem] cursor-pointer aspect-square shadow-premium border border-white/5 bg-space-900 transition-all duration-500 hover:-translate-y-2 hover:shadow-glow hover:border-accent/20">

                    {/* Image & Overlay */}
                    <div className="absolute inset-0 w-full h-full">
                      <img src={project.image} alt={project.title} className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100" />
                      <div className="absolute inset-0 bg-gradient-to-t from-space-950 via-space-950/50 to-transparent opacity-90 group-hover:opacity-70 transition-all duration-500" />
                    </div>

                    {/* Content */}
                    <div className="absolute inset-0 p-8 flex flex-col justify-end text-right">
                      <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                        <div className="inline-flex items-center gap-2 mb-3">
                          <span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                          <span className="text-accent font-black text-[10px] tracking-widest uppercase">{project.category}</span>
                        </div>

                        <h3 className="text-2xl font-black mb-4 text-white leading-tight tracking-tight">{project.title}</h3>

                        {/* Action Button */}
                        <div className="h-0 group-hover:h-10 overflow-hidden transition-all duration-500 opacity-0 group-hover:opacity-100">
                          <div className="flex items-center gap-2 text-white text-xs font-bold pt-1">
                            <span className="underline decoration-accent/50 underline-offset-4 decoration-2">عرض التفاصيل</span>
                            <ArrowUpRight size={16} className="text-accent" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Corner Icon */}
                    <div className="absolute top-6 right-6 w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 -translate-y-2 group-hover:translate-y-0 transition-all duration-500 shadow-xl">
                      <ArrowUpRight size={24} />
                    </div>

                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <Footer />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-space-950 w-full overflow-x-hidden text-right">
        <Navbar onAdminClick={handleAdminClick} isLoggedIn={isLoggedIn} />
        <main className="w-full">
          {/* Hero Section - Centered & Optimized Sizes */}
          <section id="home" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-32 pb-20">
            <div className="absolute top-0 left-0 w-full h-full hero-gradient pointer-events-none" />
            <div className="container mx-auto px-6 relative z-10">
              <div className="flex flex-col items-center text-center max-w-5xl mx-auto">
                <Reveal delay={100} direction="down" className="mb-10 relative w-full flex justify-center">
                  <div className="relative group cursor-pointer animate-float-slow w-full sm:w-auto flex justify-center">
                    <div className="absolute -inset-2 bg-gradient-to-b from-accent/30 to-emerald-500/10 rounded-[3rem] blur-2xl opacity-40 group-hover:opacity-60 transition duration-1000"></div>
                    <div className="relative glass-morphism p-2 rounded-[2.5rem] overflow-hidden w-64 sm:w-80 aspect-[3/4] border-accent/20">
                      <img src="https://soohaib.netlify.app/assets/me-BT6Mk-Un.png" alt="صهيب" className="w-full h-full object-cover rounded-[2rem] grayscale group-hover:grayscale-0 transition-all duration-700" />
                    </div>
                    {/* Floating Badge */}
                    <div className="absolute -bottom-6 -right-6 sm:-right-8 z-20 flex items-center gap-4 bg-white/95 backdrop-blur-md px-5 py-3 rounded-[2rem] shadow-premium border border-white/40 animate-float-slow" style={{ animationDelay: '1s' }}>
                      <div className="flex flex-col items-start order-1">
                        <div className="text-space-950 font-black text-[10px] whitespace-nowrap mb-0.5 text-right">
                          <span dir="ltr">+500</span> عميل
                        </div>
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => <Star key={i} size={10} className="text-yellow-400 fill-yellow-400" />)}
                        </div>
                      </div>
                      <div className="flex -space-x-3 rtl:space-x-reverse items-center order-2">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="w-8 h-8 rounded-full border-2 border-white overflow-hidden shadow-sm">
                            <img src={`https://i.pravatar.cc/100?img=${i + 18}`} className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
                <Reveal delay={250} direction="down" className="w-full flex justify-center">
                  <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-morphism mb-8 border-accent/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                    <span className="text-[9px] font-bold text-accent tracking-[0.2em] uppercase">متاح لمشاريع جديدة</span>
                  </div>
                </Reveal>
                <Reveal delay={400} className="w-full">
                  <h1 className={UI.heading1 + " mb-8 text-center"}>
                    نصنع <span className="gradient-text">المستقبل</span> <br className="hidden sm:block" />
                    بلمسات <span className="text-white">رقمية.</span>
                  </h1>
                </Reveal>
                <Reveal delay={550} className="max-w-2xl px-4">
                  <p className="text-base sm:text-lg text-slate-400 font-medium leading-relaxed mb-10 text-center">أهلاً بك، أنا صهيب. مطور ويب ومصمم تجربة مستخدم، أساعد الشركات على بناء منتجات رقمية تجمع بين الأناقة البصرية والأداء المتفوق.</p>
                </Reveal>
                <Reveal delay={700} className="w-full">
                  <div className="flex flex-col sm:flex-row justify-center gap-4 w-full px-6">
                    <a href="#portfolio" className={UI.buttonPrimary}>
                      <span>تصفح أعمالي</span>
                      <ArrowUpRight size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </a>
                    <button onClick={() => setShowRequestModal(true)} className={UI.buttonSecondary}>
                      <span>طلب خدمة</span>
                      <ShoppingCart size={18} />
                    </button>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          {/* About Section - Unified */}
          <section id="about" className={`${UI.sectionPadding} relative scroll-mt-20 overflow-hidden border-b border-white/5`}>
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/2" />

            <div className={UI.container + " relative z-10"}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
                {/* Text Content */}
                <Reveal direction="right">
                  <div className="text-right">
                    <div className="flex items-center gap-3 mb-6">
                      <span className="w-12 h-[2px] bg-accent"></span>
                      <span className="text-accent font-black text-xs tracking-[0.3em] uppercase">من أنا</span>
                    </div>
                    <h2 className={UI.heading2 + " mb-8"}>
                      مطور شغوف، <br />
                      <span className="gradient-text">ومصمم مبدع.</span>
                    </h2>
                    <div className="space-y-6 text-slate-400 text-sm sm:text-base leading-relaxed font-medium">
                      <p>
                        أهلاً، أنا صهيب. بدأت رحلتي في عالم البرمجة والتصميم منذ أكثر من 5 سنوات، مدفوعاً بفضول لا ينتهي وشغف لبناء أشياء تعيش على الإنترنت.
                      </p>
                      <p>
                        تخصصت في بناء واجهات المستخدم (Frontend) وتصميم تجربة المستخدم (UI/UX)، حيث أؤمن أن الكود النظيف والتصميم الجميل هما وجهان لعملة واحدة. هدفي ليس مجرد كتابة أسطر برمجية، بل خلق تجارب رقمية سلسة، سريعة، ومبهرة بصرياً.
                      </p>
                      <p>
                        أعمل مع الشركات الناشئة وأصحاب الرؤى لتحويل أفكارهم إلى منتجات رقمية قابلة للتوسع والمنافسة في السوق العالمي.
                      </p>
                    </div>

                    {/* Skills/Tools */}
                    <div className="mt-10">
                      <h4 className="text-white font-bold text-sm mb-4">الأدوات والتقنيات التي أتقنها:</h4>
                      <div className="flex flex-wrap gap-2.5">
                        {['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Figma', 'UI/UX Design', 'Git'].map((tech) => (
                          <span key={tech} className="px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-slate-300 text-xs font-bold hover:bg-accent/10 hover:text-accent hover:border-accent/20 transition-all cursor-default">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>

                {/* Visual/Stats Content */}
                <Reveal direction="left">
                  <div className="relative">
                    {/* Abstract Decor */}
                    <div className="absolute -inset-4 bg-gradient-to-tr from-accent/20 to-blue-500/20 rounded-[3rem] blur-2xl opacity-40 animate-pulse-glow" />

                    <div className={UI.card + " relative"}>
                      <div className="grid grid-cols-2 gap-4 sm:gap-6">
                        <div className="space-y-4 sm:space-y-6">
                          <div className="bg-space-950/60 p-5 rounded-[1.5rem] border border-white/5 text-center hover:border-accent/30 transition-colors group">
                            <h3 className="text-3xl font-black text-white mb-1 group-hover:text-accent transition-colors">5+</h3>
                            <p className="text-slate-400 text-[10px] font-bold">سنوات خبرة</p>
                          </div>
                          <div className="bg-accent text-space-950 p-5 rounded-[1.5rem] border border-accent/20 text-center shadow-lg shadow-accent/20">
                            <h3 className="text-3xl font-black mb-1">100%</h3>
                            <p className="text-space-950/80 text-[10px] font-bold">التزام بالمواعيد</p>
                          </div>
                        </div>
                        <div className="space-y-4 sm:space-y-6 mt-8 sm:mt-12">
                          <div className="bg-space-950/60 p-5 rounded-[1.5rem] border border-white/5 text-center hover:border-accent/30 transition-colors group">
                            <h3 className="text-3xl font-black text-white mb-1 group-hover:text-accent transition-colors">+50</h3>
                            <p className="text-slate-400 text-[10px] font-bold">مشروع ناجح</p>
                          </div>
                          <div className="bg-space-950/60 p-5 rounded-[1.5rem] border border-white/5 text-center hover:border-accent/30 transition-colors group">
                            <h3 className="text-3xl font-black text-white mb-1 group-hover:text-accent transition-colors">+30</h3>
                            <p className="text-slate-400 text-[10px] font-bold">عميل سعيد</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Floating elements */}
                    <div className="absolute -top-6 -right-6 glass-morphism p-4 rounded-2xl animate-float-slow" style={{ animationDelay: '0s' }}>
                      <Code2 size={24} className="text-accent" />
                    </div>
                    <div className="absolute -bottom-8 -left-4 glass-morphism p-4 rounded-2xl animate-float-slow" style={{ animationDelay: '2s' }}>
                      <Palette size={24} className="text-purple-400" />
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          {/* Services Section - Unified */}
          <section id="services" className={`${UI.sectionPadding} relative scroll-mt-20`}>
            <div className={UI.container}>
              <Reveal className="mb-16 text-center">
                <span className={UI.subHeading}>قدراتي التقنية</span>
                <h2 className={UI.heading2}>حلول ذكية لأعمال <span className="gradient-text">متطورة.</span></h2>
              </Reveal>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {services.map((service, i) => (
                  <Reveal key={service.id} delay={i * 150} direction="up" className="h-full">
                    <div className={`${UI.card} h-full flex flex-col items-start text-right group bg-space-900/30`}>
                      <div className="w-14 h-14 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 border border-accent/10 shadow-lg shadow-accent/5">
                        {React.cloneElement(service.icon as React.ReactElement, { size: 24 })}
                      </div>
                      <h3 className="text-xl font-black mb-3 text-white group-hover:text-accent transition-colors leading-tight w-full">{service.title}</h3>
                      <p className={UI.paragraph + " mb-6 flex-grow"}>{service.description}</p>
                      <div className="space-y-2 border-t border-white/5 pt-6 w-full flex flex-col items-start">
                        {service.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-slate-300 text-[10px] font-bold justify-start group/item">
                            <CheckCircle2 size={14} className="text-accent shrink-0" />
                            <span className="group-hover/item:text-white transition-colors">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* Portfolio Section - Unified */}
          <section id="portfolio" className={`${UI.sectionPadding} bg-space-950/50 scroll-mt-20 border-y border-white/5`}>
            <div className={UI.container}>
              <div className="flex flex-col items-center justify-center gap-4 mb-12 text-center">
                <Reveal>
                  <span className={UI.subHeading}>أعمال مختارة</span>
                  <h2 className={UI.heading2}>مشاريع تركت <span className="gradient-text">بصمة.</span></h2>
                </Reveal>
                <Reveal delay={200}>
                  <button onClick={() => { setPortfolioView('all-projects'); window.scrollTo(0, 0); }} className="hidden md:flex items-center gap-2 text-white border-b border-white/30 pb-1 hover:text-accent hover:border-accent transition-all text-xs font-bold group mt-2">
                    <span>عرض كل المشاريع</span>
                    <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                  </button>
                </Reveal>
              </div>

              {/* Enhanced Filter Bar */}
              <div className="flex justify-center mb-10 overflow-x-auto pb-4 md:pb-0 scrollbar-hide">
                <div className="inline-flex items-center bg-white/5 p-1 rounded-2xl border border-white/10">
                  {[
                    { id: ProjectCategory.ALL, label: 'الكل' },
                    { id: ProjectCategory.PROGRAMMING, label: 'برمجة وتطوير' },
                    { id: ProjectCategory.DESIGN, label: 'تصميم جرافيك' }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveFilter(cat.id)}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 whitespace-nowrap ${activeFilter === cat.id
                        ? 'bg-accent text-space-950 shadow-lg shadow-accent/20'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                        }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
                {displayedProjects.map((project, i) => (
                  <Reveal key={project.id} delay={project.delay} direction="up">
                    <div onClick={() => setSelectedProject(project)} className="group relative overflow-hidden rounded-[2rem] cursor-pointer aspect-[16/10] shadow-premium border border-white/5 bg-space-900 transition-all duration-500 hover:-translate-y-2 hover:shadow-glow hover:border-accent/20">

                      {/* Enhanced Image & Overlay */}
                      <div className="absolute inset-0 w-full h-full">
                        <img src={project.image} alt={project.title} className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100" />
                        <div className="absolute inset-0 bg-gradient-to-t from-space-950 via-space-950/60 to-transparent opacity-90 group-hover:opacity-60 transition-all duration-500" />
                      </div>

                      {/* Top Badges */}
                      <div className="absolute top-6 right-6 flex gap-2 translate-y-[-20px] opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out z-20">
                        <span className="px-3 py-1.5 bg-white/10 backdrop-blur-xl rounded-full text-white text-[10px] font-bold border border-white/10 shadow-lg flex items-center gap-1.5">
                          {project.category === ProjectCategory.PROGRAMMING ? <Code2 size={12} /> : <Palette size={12} />}
                          {project.category}
                        </span>
                      </div>

                      {/* Content Area */}
                      <div className="absolute inset-0 p-8 flex flex-col justify-end text-right">
                        <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                          <div className="inline-flex items-center gap-2 mb-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                            <span className="text-accent font-black text-[9px] tracking-widest uppercase">{project.category}</span>
                          </div>
                          <h3 className="text-2xl sm:text-3xl font-black mb-2 text-white leading-tight tracking-tight drop-shadow-lg">{project.title}</h3>

                          {/* Hidden details that slide up */}
                          <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-500 opacity-0 group-hover:opacity-100">
                            <p className="text-slate-200 text-xs line-clamp-2 leading-relaxed mb-4 max-w-lg pt-1 font-medium">{project.description}</p>
                            <div className="flex items-center gap-2 text-accent text-xs font-bold group/btn">
                              <span>مشاهدة المشروع</span>
                              <ArrowLeft size={14} className="group-hover/btn:-translate-x-1 transition-transform" />
                            </div>
                          </div>
                        </div>

                        {/* Floating Action Button */}
                        <div className="absolute bottom-6 left-6 w-12 h-12 rounded-full bg-white text-space-950 flex items-center justify-center opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500 shadow-2xl hover:bg-accent">
                          <ArrowUpRight size={20} />
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>

              {/* Mobile View All Button */}
              <div className="mt-12 flex md:hidden justify-center">
                <button onClick={() => { setPortfolioView('all-projects'); window.scrollTo(0, 0); }} className={UI.buttonSecondary}>
                  <span>عرض كل المشاريع</span>
                  <ArrowLeft size={16} />
                </button>
              </div>
            </div>
          </section>

          {/* Contact Section - Unified Inputs */}
          <section id="contact" className={`${UI.sectionPadding} relative scroll-mt-20 overflow-hidden`}>
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />

            <div className={UI.container + " relative z-10"}>
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">

                {/* Contact Info (2 cols) */}
                <div className="lg:col-span-2 text-center flex flex-col items-center space-y-8">
                  <Reveal>
                    <span className={UI.subHeading}>تواصل معنا</span>
                    <h2 className={UI.heading2}>هل لديك مشروع؟ <br /><span className="gradient-text">لنتحدث عنه.</span></h2>
                    <p className={UI.paragraph + " mt-4"}>نحن هنا لمساعدتك في تحويل أفكارك إلى واقع رقمي. سواء كان لديك استفسار أو مشروع جديد، لا تتردد في التواصل معنا.</p>
                  </Reveal>

                  <Reveal delay={200} className="space-y-4 w-full">
                    {/* Email Card */}
                    <div onClick={copyEmail} className="group flex items-center gap-4 p-4 rounded-[1.5rem] bg-white/5 border border-white/5 hover:border-accent/30 hover:bg-white/10 transition-all cursor-pointer relative overflow-hidden">
                      <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                        <Mail size={20} />
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 text-[9px] font-black uppercase tracking-widest block mb-1">البريد الإلكتروني</span>
                        <span className="text-white font-bold text-sm font-sans" dir="ltr">sohaib200596@gmail.com</span>
                      </div>
                      <div className="mr-auto text-slate-500 group-hover:text-accent transition-colors">
                        {copied ? <Check size={18} /> : <Copy size={18} />}
                      </div>
                    </div>

                    {/* Phone Card */}
                    <a href="https://api.whatsapp.com/send/?phone=2011551614309&text&type=phone_number&app_absent=0" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-[1.5rem] bg-white/5 border border-white/5 hover:border-accent/30 hover:bg-white/10 transition-all">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                        <Smartphone size={20} />
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 text-[9px] font-black uppercase tracking-widest block mb-1">رقم الهاتف</span>
                        <span className="text-white font-bold text-sm" dir="ltr">+20 155 161 4309</span>
                      </div>
                    </a>

                    {/* Location/Availability Card */}
                    <div className="flex items-center gap-4 p-4 rounded-[1.5rem] bg-white/5 border border-white/5">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                        <MapPin size={20} />
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 text-[9px] font-black uppercase tracking-widest block mb-1">العنوان</span>
                        <span className="text-white font-bold text-sm">مصر, القاهرة</span>
                      </div>
                    </div>
                  </Reveal>
                </div>

                {/* Form (3 cols) */}
                <div className="lg:col-span-3 w-full">
                  <Reveal delay={400} direction="up" className="h-full">
                    <div className="bg-space-900/50 backdrop-blur-xl p-8 sm:p-10 rounded-[2.5rem] border border-white/10 shadow-premium relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-l from-accent via-emerald-500 to-transparent opacity-50" />

                      {formState.success ? (
                        <div className="h-[400px] flex flex-col items-center justify-center text-center animate-fade-in">
                          <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6 animate-scale-in">
                            <CheckCircle2 size={40} />
                          </div>
                          <h3 className={UI.heading3 + " mb-3"}>تم استلام رسالتك!</h3>
                          <p className={UI.paragraph + " max-w-xs mx-auto"}>شكراً لتواصلك معنا. سنقوم بالرد عليك في أقرب وقت ممكن.</p>
                          <button onClick={() => setFormState(prev => ({ ...prev, success: false }))} className="mt-8 text-accent text-xs font-bold hover:underline">إرسال رسالة أخرى</button>
                        </div>
                      ) : (
                        <form onSubmit={handleContactSubmit} className="space-y-6">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className={UI.label}>الاسم الكامل</label>
                              <div className="relative group/input">
                                <User size={18} className="absolute top-1/2 left-5 -translate-y-1/2 text-slate-500 group-focus-within/input:text-accent transition-colors pointer-events-none" />
                                <input required name="name" className={`${UI.input} pl-12`} placeholder="الاسم..." />
                              </div>
                            </div>
                            <div className="space-y-1.5">
                              <label className={UI.label}>البريد الإلكتروني</label>
                              <div className="relative group/input">
                                <Mail size={18} className="absolute top-1/2 left-5 -translate-y-1/2 text-slate-500 group-focus-within/input:text-accent transition-colors pointer-events-none" />
                                <input required name="email" type="email" className={`${UI.input} pl-12`} placeholder="example@mail.com" />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className={UI.label}>نوع الخدمة</label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {['تطوير ويب', 'تصميم UI/UX', 'هوية بصرية', 'أخرى'].map((type) => (
                                <label key={type} className="cursor-pointer">
                                  <input type="radio" name="service_type" className="peer sr-only" value={type} />
                                  <div className="text-center py-3 rounded-xl bg-space-950 border border-white/10 text-slate-500 text-[10px] sm:text-xs font-bold peer-checked:bg-accent peer-checked:text-space-950 peer-checked:border-accent transition-all hover:bg-white/5">
                                    {type}
                                  </div>
                                </label>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className={UI.label}>تفاصيل المشروع</label>
                            <textarea required name="message" rows={4} className={`${UI.input} resize-none leading-relaxed text-right`} placeholder="أخبرنا المزيد عن مشروعك، الميزانية المتوقعة، والجدول الزمني..."></textarea>
                          </div>

                          <button disabled={formState.loading} className={`w-full ${UI.buttonPrimary} text-sm`}>
                            {formState.loading ? <Loader2 size={20} className="animate-spin" /> : <><span>إرسال الرسالة</span><Send size={18} className="-scale-x-100" /></>}
                          </button>
                        </form>
                      )}
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          </section>
        </main>
        <Footer />
      </div >
    );
  };

  // --- Footer Component ---
  const Footer: React.FC = () => {
    return (
      <footer className="bg-space-950 pt-16 pb-8 border-t border-white/5 relative overflow-hidden text-right font-sans">
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-16">
            <div className="space-y-6 text-right flex flex-col items-start">
              <a href="#home" className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-space-950 shadow-xl shadow-accent/20 transition-transform">
                  <Sparkles size={20} fill="currentColor" />
                </div>
                <span className="font-black text-2xl text-white tracking-tighter">صهيب</span>
              </a>
              <p className="text-slate-400 text-xs leading-relaxed font-bold max-w-xs text-right">نحول الأفكار المعقدة إلى تجارب رقمية بسيطة ومبهرة. نركز على الابتكار والجودة.</p>
              <div className="flex items-center gap-3">
                {[
                  { icon: <Facebook size={18} />, href: 'https://www.facebook.com/soohaibbb/' },
                  { icon: <Smartphone size={18} />, href: 'https://api.whatsapp.com/send/?phone=2011551614309&text&type=phone_number&app_absent=0' },
                  { icon: <Github size={18} />, href: 'https://github.com/mohamed5440' },
                  { icon: <Globe2 size={18} />, href: 'https://www.behance.net/abnegypt' }
                ].map((item, i) => (
                  <a key={i} href={item.href} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-accent transition-all active-scale hover:border-accent/30">
                    {item.icon}
                  </a>
                ))}
              </div>
            </div>

            <div className="text-right flex flex-col items-start">
              <h4 className="text-white font-black text-base mb-6 flex items-center gap-3 uppercase tracking-tight">
                <div className="w-1 h-5 bg-accent rounded-full" />
                روابط سريعة
              </h4>
              <ul className="space-y-3 text-right w-full">
                {['الرئيسية', 'من أنا', 'الأعمال', 'الخدمات'].map((item, i) => (
                  <li key={i}>
                    <a href="#" className="text-slate-500 hover:text-accent transition-all font-bold text-xs flex items-center gap-2 group">
                      <ArrowRight size={14} className="opacity-40 group-hover:opacity-100 group-hover:-translate-x-1 transition-transform" />
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="text-right flex flex-col items-start">
              <h4 className="text-white font-black text-base mb-6 flex items-center gap-3 uppercase tracking-tight">
                <div className="w-1 h-5 bg-accent rounded-full" />
                حلولنا
              </h4>
              <ul className="space-y-3 text-right w-full">
                {['تطوير منصات', 'تصميم UI/UX', 'تطبيقات الهواتف', 'الهوية البصرية'].map((item, i) => (
                  <li key={i}>
                    <a href="#" className="text-slate-500 hover:text-accent transition-all font-bold text-xs flex items-center gap-2 group">
                      <ArrowRight size={14} className="opacity-40 group-hover:opacity-100 group-hover:-translate-x-1 transition-transform" />
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white/5 p-8 rounded-[1.5rem] border border-white/10 relative overflow-hidden text-right flex flex-col items-start">
              <div className="relative z-10 w-full">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  <span className="text-accent font-black text-[10px] uppercase tracking-widest">متاح للعمل</span>
                </div>
                <h4 className="text-white font-black text-lg mb-6 leading-tight">هل تبحث عن شريك لنجاحك القادم؟</h4>
                <a href="#contact" className="w-full h-12 bg-accent text-space-950 rounded-xl font-black text-xs flex items-center justify-center gap-2 hover:bg-white transition-all active-scale group">
                  <Send size={16} className="-scale-x-100" />
                  <span>لنتحدث الآن</span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-slate-600 text-[10px] font-black tracking-widest uppercase text-center sm:text-right">
            <p>© ٢٠٢٦ صهيب عبد المنعم أحمد - جميع الحقوق محفوظة</p>
            <div className="flex items-center gap-8">
              <a href="#" className="hover:text-white transition-colors">الخصوصية</a>
              <a href="#" className="hover:text-white transition-colors">الشروط</a>
            </div>
          </div>
        </div>
      </footer>
    );
  };

  return (
    <>
      {isAdminMode ? renderDashboard() : renderPortfolio()}

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 text-right">
          <div className="absolute inset-0 bg-space-950/95 backdrop-blur-2xl animate-fade-in" onClick={() => !isLoggingIn && setShowLogin(false)} />
          <div className="relative glass-morphism w-full max-w-md p-10 sm:p-14 rounded-[3rem] border border-white/10 animate-scale-in shadow-2xl overflow-hidden text-right">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-emerald-400 to-accent" />
            <button onClick={() => setShowLogin(false)} className="absolute top-6 left-6 text-slate-600 hover:text-white transition-colors active-scale"><X size={24} /></button>
            <div className="text-center mb-10">
              <div className="w-16 h-16 rounded-[1.5rem] bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mx-auto mb-4 shadow-inner">
                <Lock size={32} />
              </div>
              <h2 className={UI.heading2}>وصول المسؤول</h2>
              <p className="text-slate-500 text-[10px] mt-2 font-bold uppercase tracking-widest">Admin Authorization Portal</p>
            </div>
            <form onSubmit={handleLoginSubmit} className="space-y-6 text-right">
              <div className="space-y-2">
                <label className={UI.label}>اسم المستخدم</label>
                <div className="relative group">
                  <User size={20} className="absolute top-1/2 right-5 -translate-y-1/2 text-slate-600 group-focus-within:text-accent z-10" />
                  <input required name="username" className={`${UI.input} pr-14`} placeholder="admin" />
                </div>
              </div>
              <div className="space-y-2">
                <label className={UI.label}>كلمة المرور</label>
                <div className="relative group">
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-1/2 left-5 -translate-y-1/2 text-slate-600 hover:text-white z-10">
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                  <Lock size={20} className="absolute top-1/2 right-5 -translate-y-1/2 text-slate-600 group-focus-within:text-accent z-10" />
                  <input required name="password" type={showPassword ? "text" : "password"} className={`${UI.input} pr-14 pl-14`} placeholder="••••••••" />
                </div>
              </div>
              {loginError && (
                <div className="flex items-center gap-2 text-red-400 text-[10px] font-bold bg-red-400/5 p-3 rounded-xl border border-red-400/10 animate-shake justify-end">
                  <span>{loginError}</span>
                  <AlertCircle size={14} className="shrink-0" />
                </div>
              )}
              <button disabled={isLoggingIn} className={`w-full py-4 ${UI.buttonPrimary} text-base mt-2`}>
                {isLoggingIn ? <Loader2 size={24} className="animate-spin" /> : <><ShieldCheck size={20} className="shrink-0" /><span>دخول آمن للمنصة</span></>}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Project Modal */}
      {showAddProjectModal && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-6 text-right">
          <div className="absolute inset-0 bg-space-950/95 backdrop-blur-2xl animate-fade-in" onClick={closeProjectModal} />
          <div className="relative glass-morphism w-full max-w-2xl p-10 sm:p-14 rounded-[3rem] border border-white/10 animate-scale-in shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto scrollbar-hide text-right">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-emerald-400 to-accent" />
            <button onClick={closeProjectModal} className="absolute top-6 left-6 text-slate-600 hover:text-white transition-colors active-scale"><X size={24} /></button>

            <div className="mb-10 text-center sm:text-right">
              <h2 className={UI.heading2}>{editingId ? 'تعديل بيانات المشروع' : 'إطلاق مشروع جديد'}</h2>
              <p className={UI.paragraph + " mt-2"}>{editingId ? 'قم بتحديث المعلومات لضمان دقة معرض أعمالك.' : 'أضف لمسة إبداعية جديدة إلى معرض أعمالك.'}</p>
            </div>

            <form onSubmit={handleProjectSubmit} className="space-y-8">
              {/* Title & Category Grid */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className={UI.label}>عنوان المشروع</label>
                  <div className="relative group">
                    <Type size={20} className="absolute top-1/2 right-5 -translate-y-1/2 text-slate-500 group-focus-within:text-accent z-10" />
                    <input required value={newProjectForm.title} onChange={(e) => setNewProjectForm({ ...newProjectForm, title: e.target.value })} className={`${UI.input} pr-14`} placeholder="مثال: منصة تعليمية ذكية..." />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={UI.label}>التصنيف</label>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { value: ProjectCategory.PROGRAMMING, label: 'برمجة وتطوير', icon: <Code2 size={24} /> },
                      { value: ProjectCategory.DESIGN, label: 'تصميم وجرافيك', icon: <Palette size={24} /> }
                    ].map((cat) => (
                      <label key={cat.value} className="cursor-pointer group relative">
                        <input
                          type="radio"
                          name="category"
                          value={cat.value}
                          checked={newProjectForm.category === cat.value}
                          onChange={(e) => setNewProjectForm({ ...newProjectForm, category: e.target.value as ProjectCategory })}
                          className="peer sr-only"
                        />
                        <div className="flex flex-col items-center justify-center gap-3 py-6 rounded-2xl bg-white/5 border border-white/10 text-slate-400 transition-all peer-checked:bg-accent/10 peer-checked:border-accent peer-checked:text-accent hover:bg-white/10 h-full">
                          {cat.icon}
                          <span className="text-sm font-bold">{cat.label}</span>
                        </div>
                        <div className="absolute inset-0 rounded-2xl border-2 border-accent opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"></div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={UI.label}>رابط المشروع</label>
                  <div className="relative group">
                    <LinkIcon size={20} className="absolute top-1/2 right-5 -translate-y-1/2 text-slate-500 group-focus-within:text-accent z-10" />
                    <input value={newProjectForm.link} onChange={(e) => setNewProjectForm({ ...newProjectForm, link: e.target.value })} className={`${UI.input} pr-14`} placeholder="https://example.com" />
                  </div>
                </div>
              </div>

              {/* Image Upload Area */}
              <div className="space-y-2">
                <label className={UI.label}>صورة العرض</label>
                <div className="relative group cursor-pointer w-full aspect-video sm:aspect-[21/9] bg-white/5 border-2 border-dashed border-white/10 rounded-2xl overflow-hidden hover:border-accent/50 hover:bg-white/[0.07] transition-all">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-30"
                  />

                  {newProjectForm.image ? (
                    <div className="relative w-full h-full group/image">
                      <img src={newProjectForm.image} className="w-full h-full object-cover transition-transform duration-700 group-hover/image:scale-105" alt="Preview" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/image:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3 z-20 backdrop-blur-sm">
                        <UploadCloud size={32} className="text-white" />
                        <span className="text-white font-bold text-sm">تغيير الصورة</span>
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-slate-400 group-hover:text-white transition-colors">
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center shadow-inner">
                        <FileImage size={32} className="opacity-50 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="text-center space-y-1">
                        <p className="text-sm font-bold">اضغط أو اسحب الصورة هنا</p>
                        <p className="text-[10px] font-medium opacity-50">PNG, JPG, WEBP (Max 2MB)</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Description Area */}
              <div className="space-y-2">
                <div className="flex items-center justify-between mb-2">
                  <label className={UI.label}>الوصف والتفاصيل</label>
                  <button type="button" onClick={handleAIContentGeneration} disabled={isGeneratingAI} className="group/ai flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 hover:border-purple-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                    <span className="text-[10px] font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent group-hover/ai:text-white transition-colors">
                      {isGeneratingAI ? 'جاري الكتابة...' : 'صياغة بالذكاء الاصطناعي'}
                    </span>
                    {isGeneratingAI ? <Loader2 size={12} className="text-purple-400 animate-spin" /> : <Sparkles size={12} className="text-purple-400 group-hover/ai:text-white transition-colors" />}
                  </button>
                </div>
                <div className="relative group">
                  <textarea required rows={4} value={newProjectForm.description} onChange={(e) => setNewProjectForm({ ...newProjectForm, description: e.target.value })} className={`${UI.input} resize-none leading-relaxed`} placeholder="اكتب وصفاً جذاباً للمشروع يبرز أهم مميزاته والتقنيات المستخدمة..."></textarea>
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button type="button" onClick={closeProjectModal} className="flex-1 h-14 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white font-bold transition-all border border-transparent hover:border-white/10">إلغاء</button>
                <button type="submit" className={`flex-[2] h-14 ${UI.buttonPrimary}`}>
                  {editingId ? <><RefreshCw size={20} className={formState.loading ? 'animate-spin' : ''} /><span>تحديث البيانات</span></> : <><Plus size={20} /><span>نشر المشروع</span></>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Request Service Modal - Enhanced UX & Matching Image */}
      {showRequestModal && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 sm:p-6 text-right">
          <div className="absolute inset-0 bg-space-950/90 backdrop-blur-2xl animate-fade-in" onClick={() => setShowRequestModal(false)} />
          <div className="relative glass-morphism w-full max-w-xl p-10 sm:p-14 rounded-[3rem] border border-white/10 animate-scale-in shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto scrollbar-hide text-right">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-emerald-400 to-accent" />
            <button onClick={() => setShowRequestModal(false)} className="absolute top-6 left-6 text-slate-600 hover:text-white transition-colors active-scale"><X size={24} /></button>
            <div className="text-center mb-10">
              <div className="w-16 h-16 rounded-[1.5rem] bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mx-auto mb-4 shadow-inner relative group">
                <ShoppingCart size={32} className="relative z-10" />
              </div>
              <h2 className={UI.heading2}>ابدأ مشروعك القادم</h2>
              <p className={UI.paragraph + " mt-2"}>أخبرنا عن رؤيتك لنحولها إلى واقع ملموس باحترافية.</p>
            </div>
            <form onSubmit={handleRequestSubmit} className="space-y-6 text-right">

              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <label className={UI.label}>الاسم الكامل</label>
                  <div className="relative group">
                    <User size={20} className="absolute top-1/2 left-5 -translate-y-1/2 text-slate-600 group-focus-within:text-accent z-10" />
                    <input required name="name" className={`${UI.input} pl-14`} placeholder="الاسم..." />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className={UI.label}>البريد الإلكتروني</label>
                  <div className="relative group">
                    <Mail size={20} className="absolute top-1/2 left-5 -translate-y-1/2 text-slate-600 group-focus-within:text-accent z-10" />
                    <input required name="email" type="email" className={`${UI.input} pl-14`} placeholder="example@mail.com" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className={UI.label}>نوع الخدمة</label>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: 'web', label: 'تطوير ويب' },
                    { id: 'ui', label: 'تصميم UI/UX' },
                    { id: 'brand', label: 'هوية بصرية' },
                    { id: 'other', label: 'أخرى' },
                  ].map((item) => (
                    <label key={item.id} className="cursor-pointer group relative">
                      <input type="radio" name="service" value={item.label} className="peer sr-only" required />
                      <div className="flex flex-col items-center justify-center py-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 transition-all peer-checked:bg-accent/10 peer-checked:border-accent peer-checked:text-accent hover:bg-white/10 h-16">
                        <span className="text-xs font-bold">{item.label}</span>
                      </div>
                      <div className="absolute inset-0 rounded-2xl border-2 border-accent opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"></div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className={UI.label}>تفاصيل المشروع</label>
                <div className="relative group">
                  <textarea required name="details" rows={4} className={`${UI.input} resize-none leading-relaxed text-right`} placeholder="أخبرنا المزيد عن مشروعك، الميزانية المتوقعة، والجدول الزمني..." />
                </div>
              </div>

              <button disabled={requestFormState.loading || requestFormState.success} className={`w-full h-14 ${UI.buttonPrimary} mt-4`}>
                {requestFormState.loading ? <Loader2 size={24} className="animate-spin" /> : requestFormState.success ? <><CheckCircle2 size={24} /><span>تم استلام طلبك بنجاح</span></> : <><span>إرسال الرسالة</span><Send size={20} className="-scale-x-100" /></>}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedProject && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 overflow-hidden text-right">
          <div className="absolute inset-0 bg-space-950/95 backdrop-blur-2xl animate-fade-in" onClick={() => setSelectedProject(null)} />
          <div className="relative glass-morphism w-full max-w-4xl max-h-[85vh] rounded-[2.5rem] overflow-y-auto scrollbar-hide border border-white/10 flex flex-col md:flex-row animate-scale-in shadow-2xl">
            <button onClick={() => setSelectedProject(null)} className="absolute top-6 left-6 z-[210] w-12 h-12 glass-morphism rounded-2xl flex items-center justify-center hover:bg-accent hover:text-space-950 transition-all active-scale shadow-2xl"><X size={24} /></button>
            <div className="w-full md:w-1/2 min-h-[300px] md:h-auto relative overflow-hidden bg-space-900 shadow-xl">
              <img src={selectedProject.image} alt={selectedProject.title} className="w-full h-full object-cover" />
            </div>
            <div className="w-full md:w-1/2 p-10 sm:p-12 flex flex-col justify-center text-right bg-[#050a18]/80 backdrop-blur-3xl">
              <span className="text-accent font-black text-xs uppercase tracking-[0.3em] mb-4 block">{selectedProject.category}</span>
              <h2 className={UI.heading2 + " mb-6"}>{selectedProject.title}</h2>
              <div className="w-16 h-1.5 bg-accent rounded-full mb-8" />
              <p className={UI.paragraph + " mb-10"}>{selectedProject.description || "نحن نفخر بتقديم حلول رقمية تتجاوز التوقعات."}</p>
              <a href={selectedProject.link || '#'} target="_blank" rel="noopener noreferrer" className="w-full bg-white text-space-950 h-14 rounded-2xl font-black text-sm text-center flex items-center justify-center gap-3 active-scale transition-all hover:bg-slate-200">
                <span>مشاهدة العمل</span>
                <ExternalLink size={20} />
              </a>
            </div>
          </div>
        </div>
      )}

      {!isAdminMode && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className={`fixed bottom-10 left-8 sm:left-auto sm:right-12 z-[150] w-14 h-14 glass-morphism text-white rounded-2xl shadow-ultra transition-all duration-500 hover:scale-110 active-scale flex items-center justify-center border border-white/10 ${showScrollTop ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-24 opacity-0 scale-50'}`}>
          <ArrowUp size={24} />
        </button>
      )}
    </>
  );
};

export default App;
