
import React, { useState, useEffect } from 'react';
import { Menu, X, ChevronLeft, Sparkles, Facebook, Github, Linkedin, Lock, Home, User, Briefcase, Mail, Layers, Smartphone, Globe2 } from 'lucide-react';

interface NavbarProps {
  onAdminClick?: () => void;
  isLoggedIn?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onAdminClick, isLoggedIn }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);

      // Intelligent scroll spy with offset
      const sections = ['home', 'about', 'services', 'portfolio', 'contact'];
      const scrollPosition = window.scrollY + 200; // Offset for better triggering

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isMobileMenuOpen]);

  const navLinks = [
    { name: 'الرئيسية', href: '#home', id: 'home', icon: <Home size={18} /> },
    { name: 'من أنا', href: '#about', id: 'about', icon: <User size={18} /> },
    { name: 'الخدمات', href: '#services', id: 'services', icon: <Layers size={18} /> },
    { name: 'الأعمال', href: '#portfolio', id: 'portfolio', icon: <Briefcase size={18} /> },
    { name: 'تواصل', href: '#contact', id: 'contact', icon: <Mail size={18} /> },
  ];

  const socialLinks = [
    { icon: <Facebook size={20} />, href: 'https://www.facebook.com/soohaibbb/' },
    { icon: <Smartphone size={20} />, href: 'https://api.whatsapp.com/send/?phone=2011551614309&text&type=phone_number&app_absent=0' },
    { icon: <Github size={20} />, href: 'https://github.com/mohamed5440' },
    { icon: <Globe2 size={20} />, href: 'https://www.behance.net/abnegypt' },
  ];

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${isScrolled ? 'py-3 px-4' : 'py-6 px-6 sm:px-10'}`}>
        <nav className={`container mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 py-3 rounded-2xl transition-all duration-500 ${isScrolled
            ? 'glass-morphism shadow-premium border-white/10'
            : 'bg-transparent border-transparent'
          }`}>
          {/* Logo */}
          <a href="#home" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center text-space-950 group-hover:rotate-12 transition-transform shadow-lg shadow-accent/20">
              <Sparkles size={20} fill="currentColor" />
            </div>
            <span className="font-black text-xl text-white tracking-tighter">صهيب</span>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1 bg-white/5 p-1.5 rounded-2xl border border-white/5 backdrop-blur-md">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className={`px-6 py-2.5 rounded-xl font-bold text-xs transition-all duration-300 ${activeSection === link.id
                    ? 'bg-accent text-space-950 shadow-lg shadow-accent/20 scale-105'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={onAdminClick}
              title="لوحة التحكم"
              className="w-11 h-11 flex items-center justify-center rounded-xl bg-white/5 text-slate-400 hover:text-accent border border-white/10 transition-all active-scale hover:bg-white/10"
            >
              <Lock size={18} />
            </button>

            <a href="#contact" className="hidden md:flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-xl font-bold text-xs transition-all border border-white/10 active-scale group">
              <span>لنبدأ العمل</span>
              <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            </a>

            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="w-11 h-11 flex items-center justify-center rounded-xl bg-accent text-space-950 active-scale transition-all shadow-lg shadow-accent/20 lg:hidden"
            >
              <Menu size={22} />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Overlay & Drawer */}
      <div className={`fixed inset-0 z-[200] lg:hidden transition-visibility duration-500 ${isMobileMenuOpen ? 'visible' : 'invisible'}`}>

        {/* Backdrop */}
        <div
          className={`absolute inset-0 bg-space-950/80 backdrop-blur-xl transition-opacity duration-500 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Sidebar Drawer */}
        <div className={`absolute top-0 right-0 h-full w-[85%] max-w-[320px] bg-space-950 border-l border-white/10 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>

          {/* Drawer Header */}
          <div className="p-6 flex items-center justify-between border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent border border-accent/10">
                <Sparkles size={20} />
              </div>
              <div>
                <span className="font-black text-lg text-white block leading-none">القائمة</span>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Navigation</span>
              </div>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-10 h-10 rounded-xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-all active-scale"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-3 scrollbar-hide">
            {navLinks.map((link, i) => (
              <a
                key={link.id}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-4 p-4 rounded-2xl transition-all duration-500 group relative overflow-hidden ${activeSection === link.id
                    ? 'bg-accent text-space-950 shadow-lg shadow-accent/20 translate-x-2'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                style={{
                  transitionDelay: `${isMobileMenuOpen ? i * 50 : 0}ms`,
                  opacity: isMobileMenuOpen ? 1 : 0,
                  transform: isMobileMenuOpen ? 'translateX(0)' : 'translateX(20px)'
                }}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${activeSection === link.id ? 'bg-black/10 text-space-950' : 'bg-white/5 text-slate-500 group-hover:text-white'}`}>
                  {link.icon}
                </div>
                <span className="text-base font-black tracking-tight flex-1">{link.name}</span>
                {activeSection === link.id && (
                  <ChevronLeft size={18} className="animate-pulse" />
                )}
              </a>
            ))}
          </div>

          {/* Drawer Footer */}
          <div className="p-6 border-t border-white/5 bg-space-900/50 space-y-5">
            {/* Socials */}
            <div className="flex justify-center gap-3">
              {socialLinks.map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-accent hover:border-accent/30 transition-all active-scale"
                  style={{
                    transitionDelay: `${isMobileMenuOpen ? (navLinks.length + i) * 50 : 0}ms`,
                    opacity: isMobileMenuOpen ? 1 : 0,
                    transform: isMobileMenuOpen ? 'translateY(0)' : 'translateY(10px)'
                  }}
                >
                  {social.icon}
                </a>
              ))}
            </div>

            {/* Admin CTA */}
            <button
              onClick={() => { setIsMobileMenuOpen(false); if (onAdminClick) onAdminClick(); }}
              className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-white/5 border border-white/10 text-slate-300 font-bold hover:bg-white/10 hover:text-white transition-all active-scale text-xs"
              style={{
                transitionDelay: `${isMobileMenuOpen ? (navLinks.length + socialLinks.length) * 50 : 0}ms`,
                opacity: isMobileMenuOpen ? 1 : 0
              }}
            >
              <Lock size={16} />
              دخول المسؤول
            </button>

            <div className="text-center">
              <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] opacity-50">Designed by Sohaib © 2026</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
