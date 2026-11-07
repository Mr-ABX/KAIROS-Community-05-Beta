import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface LandingPageProps {
  onUnlock: (key: string) => void;
  onDemo: () => void;
}

// --- LOGO COMPONENT (The Hyper Prism) ---
const HyperPrismLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 100 100" className={className}>
        <defs>
            <linearGradient id="prismGradLanding" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="50%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
        </defs>
        <path 
            d="M50 15 L85 50 L50 85 L15 50 Z" 
            fill="none" 
            stroke="url(#prismGradLanding)" 
            strokeWidth="8"
            strokeLinejoin="round"
        />
        <path 
            d="M50 15 L50 85 M15 50 L85 50" 
            stroke="url(#prismGradLanding)" 
            strokeWidth="4" 
            opacity="0.5"
        />
        <circle cx="50" cy="50" r="6" fill="white" />
    </svg>
);

export const LandingPage: React.FC<LandingPageProps> = ({ onUnlock, onDemo }) => {
  const [scrolled, setScrolled] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLaunchCockpit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    localStorage.setItem('kairos_license_key', 'COMMUNITY_EDITION');
    localStorage.setItem('kairos_license_status', 'active');
    
    // If running on the dedicated landing domain, redirect directly to the app domain
    if (typeof window !== 'undefined' && window.location.hostname.includes('trykairos')) {
      window.location.href = 'https://app-kairos.xbuilds.online';
      return;
    }

    onUnlock('COMMUNITY_EDITION');
  };


  const testimonials = [
    {
      name: "Marcus Thorne",
      role: "Creative Director @ Nexus",
      content: "KAIROS changed how we handle AI. The BYOK model saved us over $4k in subscription fees last quarter alone. The performance is unmatched.",
      avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g1' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%236366f1'/><stop offset='100%' stop-color='%23a855f7'/></linearGradient></defs><circle cx='50' cy='50' r='50' fill='url(%23g1)'/><text x='50' y='60' font-size='36' font-family='sans-serif' font-weight='900' fill='white' text-anchor='middle'>MT</text></svg>"
    },
    {
      name: "Elena Rodriguez",
      role: "Independent Digital Artist",
      content: "Finally, a tool that respects my privacy. Knowing my prompts and Brand DNA stay in my browser's local storage gives me the confidence to use AI for client work.",
      avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g2' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%23ec4899'/><stop offset='100%' stop-color='%23f43f5e'/></linearGradient></defs><circle cx='50' cy='50' r='50' fill='url(%23g2)'/><text x='50' y='60' font-size='36' font-family='sans-serif' font-weight='900' fill='white' text-anchor='middle'>ER</text></svg>"
    },
    {
      name: "David Chen",
      role: "Lead Strategist @ FlowState",
      content: "The Strategy Hub is a masterpiece. It doesn't just generate text; it understands the architectural intent of a brand. Essential for any serious agency.",
      avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g3' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='%2310b981'/><stop offset='100%' stop-color='%2306b6d4'/></linearGradient></defs><circle cx='50' cy='50' r='50' fill='url(%23g3)'/><text x='50' y='60' font-size='36' font-family='sans-serif' font-weight='900' fill='white' text-anchor='middle'>DC</text></svg>"
    }
  ];

  const faqs = [
    {
      q: "What does 'Bring Your Own Key' (BYOK) mean?",
      a: "It means you connect your own API keys directly from providers like Google Gemini or OpenRouter (GPT, Claude, FLUX). You pay the providers directly for what you use at wholesale cost, with 0% markup from us."
    },
    {
      q: "Is KAIROS Community Edition 100% free?",
      a: "Yes! KAIROS Community Edition is a 100% free creative operating system licensed under MIT. You can deploy it on your own domains, run it locally, or distribute it without subscription fees or locked features."
    },
    {
      q: "Can I use any custom models from supported providers?",
      a: "Yes. KAIROS provides direct passthrough for custom models. You can enter any supported model identifier from Google Gemini, OpenAI, Anthropic, or OpenRouter inside Studio Settings."
    },
    {
      q: "Is my Brand DNA and work private?",
      a: "Yes. KAIROS is built on a local-first browser architecture. Your Brand DNA, images, model rosters, and generated assets stay in your browser's IndexedDB. We have no central database, no trackers, and zero server telemetry."
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Floating Navigation */}
      <nav className={`fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-6xl z-50 transition-all duration-500 ${scrolled ? 'top-4' : 'top-6'}`}>
        <div className={`flex items-center justify-between px-10 h-16 rounded-full border transition-all duration-500 ${scrolled ? 'bg-black/80 border-white/10 backdrop-blur-xl shadow-2xl' : 'bg-white/5 border-white/5 backdrop-blur-md'}`}>
          
          {/* Left: Nav Menu */}
          <div className="flex items-center gap-6 flex-1">
            <a href="#features" className="text-[10px] font-black text-zinc-400 hover:text-white uppercase tracking-[0.2em] transition-colors hidden sm:block">Features</a>
            <a href="#community" className="text-[10px] font-black text-zinc-400 hover:text-white uppercase tracking-[0.2em] transition-colors hidden sm:block">Community Edition</a>
            <button onClick={() => handleLaunchCockpit()} className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-[0.2em] transition-colors hidden sm:block">Launch Cockpit</button>
          </div>


          {/* Center: Animated Logo */}
          <div 
            className="flex items-center justify-center relative group cursor-pointer"
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
          >
            <motion.div
              animate={{ rotate: logoHovered ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-8 h-8 relative z-10"
            >
              <HyperPrismLogo className="w-full h-full" />
            </motion.div>
            
            <AnimatePresence>
              {logoHovered && (
                <motion.div
                  initial={{ opacity: 0, x: -10, width: 0 }}
                  animate={{ opacity: 1, x: 0, width: 'auto' }}
                  exit={{ opacity: 0, x: -10, width: 0 }}
                  className="overflow-hidden ml-2"
                >
                  <span className="text-sm font-black tracking-[0.3em] text-white uppercase">KAIROS</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: CTA */}
          <div className="flex items-center justify-end gap-4 flex-1">
            <a href="#connect" className="hidden sm:block text-[10px] font-black text-zinc-400 hover:text-white uppercase tracking-[0.2em] transition-colors">BYOK Architecture</a>
            <button 
              onClick={() => handleLaunchCockpit()}
              className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full transition-all shadow-lg shadow-indigo-500/20 cursor-pointer"
            >
              Launch Cockpit
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-48 pb-32 px-12 md:px-20 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
          <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px]"></div>
          <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[100px]"></div>
          <div className="absolute top-[40%] right-[10%] w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[100px]"></div>
        </div>

        <div className="max-w-6xl mx-auto px-12 md:px-20 text-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-10"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            The Professional BYOK Creative Suite
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.85]"
          >
            UNLEASH YOUR<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40">
              CREATIVE CORE.
            </span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-12 leading-relaxed font-medium"
          >
            Stop the subscription bleed. Own your tools. Bring your own API keys and experience a professional-grade creative ecosystem that runs at the speed of thought.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={() => handleLaunchCockpit()}
              className="group relative w-full sm:w-auto px-10 py-5 bg-white text-black hover:scale-105 text-xs font-black uppercase tracking-[0.2em] rounded-2xl transition-all shadow-[0_0_50px_rgba(255,255,255,0.15)] overflow-hidden cursor-pointer"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">🚀 Launch AI Cockpit</span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            </button>
            <a 
              href="#community" 
              className="w-full sm:w-auto px-8 py-5 bg-zinc-900/50 border border-white/10 hover:bg-zinc-800 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl transition-all backdrop-blur-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              Community Edition ($0)
            </a>
            <a 
              href="#connect" 
              className="w-full sm:w-auto px-8 py-5 bg-zinc-950/70 border border-indigo-500/30 hover:border-indigo-500/60 text-indigo-300 text-xs font-black uppercase tracking-[0.2em] rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              BYOK Security
            </a>
          </motion.div>
        </div>

        {/* App Preview Mockup - Upgraded */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 40 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-6xl mx-auto mt-32 relative z-10"
        >
          <div className="relative group">
            {/* Glow Effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            
            <div className="relative aspect-video rounded-[2rem] border border-white/10 bg-[#0c0c0e] shadow-2xl overflow-hidden">
              {/* Mockup UI Header */}
              <div className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-black/40 backdrop-blur-md">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/30"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/30"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/30"></div>
                </div>
                <div className="px-4 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-black text-zinc-500 uppercase tracking-widest">
                  KAIROS_COCKPIT_V5.0
                </div>
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10"></div>
              </div>
              
              {/* Mockup UI Body */}
              <div className="p-12 grid grid-cols-12 gap-8 h-[calc(100%-3.5rem)]">
                <div className="col-span-3 space-y-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-10 bg-white/5 rounded-xl border border-white/5 animate-pulse" style={{ animationDelay: `${i * 100}ms` }}></div>
                  ))}
                </div>
                <div className="col-span-9 bg-white/[0.02] rounded-3xl border border-white/5 p-8 flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center mb-6 border border-indigo-500/20 shadow-2xl shadow-indigo-500/20">
                    <HyperPrismLogo className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-black text-white mb-3 tracking-tight">SYSTEMS ONLINE</h3>
                  <p className="text-zinc-500 text-sm max-w-sm font-medium">Ready to process high-fidelity creative operations across multiple neural engines.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Reviews Section - Auto Scrolling */}
      <section className="py-32 bg-[#050505] relative border-t border-white/5 overflow-hidden">
        <div className="max-w-6xl mx-auto px-12 md:px-20 mb-16">
          <div className="text-center">
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-6 uppercase">Trusted by the<br />Elite.</h2>
            <p className="text-zinc-500 max-w-xl mx-auto font-medium">Join the thousands of creative professionals who have reclaimed their workflow.</p>
          </div>
        </div>

        <div className="relative flex overflow-hidden group">
          <div className="flex animate-marquee group-hover:pause-marquee gap-8 py-4">
            {[...testimonials, ...testimonials].map((t, i) => (
              <div 
                key={i}
                className="w-[400px] flex-shrink-0 p-8 rounded-[2rem] bg-zinc-900/30 border border-white/5 relative hover:border-white/10 transition-all"
              >
                <div className="flex items-center gap-4 mb-6">
                  <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full border border-white/10 grayscale group-hover:grayscale-0 transition-all" referrerPolicy="no-referrer" />
                  <div>
                    <h4 className="text-sm font-black uppercase tracking-widest">{t.name}</h4>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{t.role}</p>
                  </div>
                </div>
                <p className="text-zinc-400 text-sm leading-relaxed italic font-medium">"{t.content}"</p>
                <div className="mt-6 flex gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <svg key={star} className="w-3 h-3 text-indigo-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section - Bento Style */}
      <section id="features" className="py-32 bg-[#050505] relative">
        <div className="max-w-6xl mx-auto px-12 md:px-20">
          <div className="mb-20">
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-6">ENGINEERED FOR<br />PERFORMANCE.</h2>
            <p className="text-zinc-500 max-w-xl font-medium">Every module in KAIROS is built to handle professional workloads without the overhead of enterprise bloat.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <motion.div 
              whileHover={{ y: -5 }}
              className="md:col-span-2 p-10 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-[80px] group-hover:bg-indigo-600/20 transition-colors"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-8 border border-indigo-500/20">
                  <span className="text-2xl">🔑</span>
                </div>
                <h3 className="text-2xl font-black mb-4">BRING YOUR OWN KEY</h3>
                <p className="text-zinc-400 leading-relaxed max-w-md font-medium">
                  Complete architectural freedom. Connect Gemini, OpenAI, or Anthropic. Pay only for the tokens you consume directly to the source. No middleman, no markup.
                </p>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -5 }}
              className="p-10 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 relative overflow-hidden group"
            >
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-600/10 blur-[60px] group-hover:bg-emerald-600/20 transition-colors"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-8 border border-emerald-500/20">
                  <span className="text-2xl">🔒</span>
                </div>
                <h3 className="text-2xl font-black mb-4">LOCAL FIRST</h3>
                <p className="text-zinc-400 leading-relaxed font-medium">
                  Your data is your property. Everything is stored locally in your browser's secure sandbox.
                </p>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -5 }}
              className="p-10 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 relative overflow-hidden group"
            >
              <div className="absolute top-0 left-0 w-48 h-48 bg-purple-600/10 blur-[60px] group-hover:bg-purple-600/20 transition-colors"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-8 border border-purple-500/20">
                  <span className="text-2xl">⚡</span>
                </div>
                <h3 className="text-2xl font-black mb-4">PRO SUITE</h3>
                <p className="text-zinc-400 leading-relaxed font-medium">
                  Studio, Copy Forge, Strategy Hub. A unified workflow for modern creators.
                </p>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -5 }}
              className="md:col-span-2 p-10 rounded-[2.5rem] bg-zinc-900/40 border border-white/5 relative overflow-hidden group"
            >
              <div className="absolute bottom-0 right-0 w-64 h-64 bg-amber-600/10 blur-[80px] group-hover:bg-amber-600/20 transition-colors"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-8 border border-amber-500/20">
                  <span className="text-2xl">📦</span>
                </div>
                <h3 className="text-2xl font-black mb-4">EXPORT & IMPORT</h3>
                <p className="text-zinc-400 leading-relaxed max-w-md font-medium">
                  Take your workspace anywhere. Export your entire configuration to a single file and restore it on any device in seconds.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 bg-[#050505] border-t border-white/5">
        <div className="max-w-6xl mx-auto px-12 md:px-20">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-6 uppercase">Intelligence<br />Briefing.</h2>
            <p className="text-zinc-500 font-medium">Everything you need to know about the Kairos ecosystem.</p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
                <button 
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full p-6 flex items-center justify-between text-left hover:bg-white/[0.02] transition-all"
                >
                  <span className="text-sm font-black uppercase tracking-widest">{faq.q}</span>
                  <svg 
                    className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${activeFaq === i ? 'rotate-180' : ''}`} 
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <AnimatePresence>
                  {activeFaq === i && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-6 pb-6"
                    >
                      <p className="text-zinc-400 text-sm leading-relaxed font-medium">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="community" className="py-32 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-12 md:px-20 grid md:grid-cols-2 gap-20 items-center">

          
          {/* Community Edition Suite Card */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-12 rounded-[3rem] bg-gradient-to-b from-zinc-900 to-black border border-white/10 relative overflow-hidden shadow-2xl"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[100px]"></div>
            <div className="flex items-center gap-2 mb-8">
              <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em]">
                COMMUNITY EDITION
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">
                CLIENT-SIDE BYOK
              </span>
            </div>

            <div className="flex items-baseline gap-3 mb-2">
              <span className="text-7xl font-black tracking-tighter text-white">$0</span>
              <span className="text-zinc-500 text-xl font-bold">/ forever</span>
            </div>
            
            {/* Open Source Highlight Box */}
            <div className="my-6 p-4 rounded-2xl bg-gradient-to-r from-purple-950/40 to-indigo-950/40 border border-purple-500/30 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-purple-300 uppercase tracking-widest">Community Edition</span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">100% UNLOCKED</span>
              </div>
              <p className="text-xs text-zinc-300 font-medium">
                Free for creators, studios, and developers. Bring your own Google AI Studio or OpenRouter API key and pay zero markup.
              </p>
            </div>

            <ul className="space-y-4 mb-8">
              {[
                'Full access to all 12 KAIROS creative modules without paywalls', 
                'Multi-Provider Support: Google Gemini, OpenAI / GPT, Anthropic, FLUX & OpenRouter', 
                'Zero-Markup BYOK: Direct connection with 0% platform markup or credit limits', 
                '100% Client-Side Privacy: All Brand DNA & keys stored locally in your browser', 
                'PWA Desktop App Support: Run natively on Mac, Windows, and Linux'
              ].map((feature, i) => (
                <li key={i} className="flex items-center gap-3 text-zinc-300 text-xs font-medium">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shrink-0">
                    <svg className="w-3 h-3 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            
            <div className="space-y-3">
              <button 
                onClick={() => handleLaunchCockpit()}
                className="w-full py-5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-black uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>🚀 Launch KAIROS Cockpit</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </div>
          </motion.div>

          {/* Reassuring Zero-Input BYOK Architecture Card */}
          <motion.div 
            id="connect" 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-10 md:p-12 rounded-[3rem] bg-gradient-to-b from-[#0e0e12] to-black border border-zinc-800/80 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-56 h-56 bg-emerald-500/5 blur-[90px] pointer-events-none"></div>

            <div className="mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase tracking-[0.2em] mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Secure Client-Side BYOK
              </div>
              <h3 className="text-3xl md:text-4xl font-black tracking-tighter text-white mb-3">
                ZERO-KEY LANDING.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400">
                  100% PRIVATE IN-APP.
                </span>
              </h3>
              <p className="text-zinc-400 text-xs md:text-sm leading-relaxed font-medium">
                Entering API keys on public landing pages feels unsafe. With KAIROS Community Edition, you bring your own keys securely inside your private studio session.
              </p>
            </div>

            <div className="space-y-3 mb-8">
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex items-start gap-3.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs">🔒</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Local Storage Only</h4>
                  <p className="text-[11px] text-zinc-400 leading-snug">
                    Keys stay locked inside your browser's IndexedDB. No intermediate servers or telemetry proxies ever touch them.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex items-start gap-3.5">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs">⚡</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Direct Provider Calls</h4>
                  <p className="text-[11px] text-zinc-400 leading-snug">
                    Requests execute straight from your browser to Google AI Studio & OpenRouter with zero platform markup.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex items-start gap-3.5">
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs">⚙️</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Configured Inside Settings</h4>
                  <p className="text-[11px] text-zinc-400 leading-snug">
                    Launch the cockpit first. Add, test, or switch your provider keys anytime via the Studio Settings panel.
                  </p>
                </div>
              </div>
            </div>

            <button 
              onClick={() => handleLaunchCockpit()}
              className="w-full py-5 bg-white text-black hover:bg-zinc-200 text-xs font-black uppercase tracking-[0.2em] rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-white/10 hover:scale-[1.02] cursor-pointer"
            >
              <span>🚀 LAUNCH COCKPIT (BYOK)</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </button>

            <div className="mt-4 text-center">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                No Credit Card • No Account Creation • 100% Free MIT
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer - Simplified & Minimal */}
      <footer className="py-20 border-t border-white/5 bg-black relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-12 md:px-20 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="flex items-center gap-3">
              <HyperPrismLogo className="w-8 h-8" />
              <span className="text-lg font-black tracking-[0.3em] uppercase">KAIROS</span>
            </div>
            
            <div className="flex items-center gap-10">
              <a href="#features" className="text-[10px] font-black text-zinc-500 hover:text-white uppercase tracking-[0.2em] transition-colors">Features</a>
              <a href="#community" className="text-[10px] font-black text-zinc-500 hover:text-white uppercase tracking-[0.2em] transition-colors">Community Edition</a>
              <a href="https://github.com/Mr-ABX/KAIROS---The-AI-Cockpit-Beta-4.O-_-z2.0-BYOK-SaaS-" target="_blank" rel="noreferrer" className="text-[10px] font-black text-zinc-500 hover:text-white uppercase tracking-[0.2em] transition-colors">GitHub</a>
            </div>

            <div className="flex flex-col items-center md:items-end gap-2">
              <p className="text-[9px] text-zinc-600 uppercase tracking-[0.2em] font-black">
                © {new Date().getFullYear()} KAIROS CREATIVE • COMMUNITY EDITION • MIT LICENSE
              </p>
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-emerald-500"></div>
                <span className="text-[8px] font-black text-emerald-500/40 uppercase tracking-widest">COMMUNITY_ACTIVE</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};
