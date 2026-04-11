'use client';

import { 
  Zap, 
  Shield, 
  ArrowRight, 
  Chrome, 
  Terminal, 
  Box, 
  Code2, 
  Database, 
  Cpu, 
  Command,
  Layers,
  Search
} from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-emerald-500/30 overflow-hidden font-sans noise-overlay">
            
            {/* Global Grid Background */}
            <div className="fixed inset-0 bg-grid opacity-20 pointer-events-none" />

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 border-white/5 bg-[#0A0A0A]/60 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded bg-emerald-500 flex items-center justify-center">
                            <Layers className="w-5 h-5 text-black" />
                        </div>
                        <span className="font-semibold text-lg tracking-tight uppercase">GetShare<span className="opacity-50 font-light">AI</span></span>
                    </div>
                    
                    <div className="hidden md:flex items-center gap-8 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                        <a href="#features" className="hover:text-white transition-colors">Features</a>
                        <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
                        <Link href="/dashboard" className="text-emerald-500 hover:text-emerald-400">Launch Terminal</Link>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link href="/login" className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white">
                            Auth
                        </Link>
                        <Link href="/dashboard" className="px-4 py-2 bg-white text-black text-[11px] font-bold uppercase tracking-widest rounded-sm hover:invert transition-all">
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-40 pb-20 px-6 border-b border-white/5">
                <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-10">
                        <Box className="w-3 h-3" />
                        Protocol V1.0 Active
                    </div>
                    
                    <h1 className="text-6xl md:text-[5.5rem] font-bold tracking-tighter mb-8 leading-[0.95] gradient-text">
                        The Repository for <br />
                        <span className="text-white">Refined Logic.</span>
                    </h1>
                    
                    <p className="text-zinc-500 text-lg max-w-xl mx-auto mb-10 leading-relaxed font-light">
                        Extract, refine, and warehouse specialized technical logic directly from LLM streams into a private, semantically searchable hub.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold uppercase tracking-widest rounded transition-all flex items-center gap-3">
                            <Chrome className="w-4 h-4" />
                            Install Webhook
                            <ArrowRight className="w-3 h-3" />
                        </button>
                        <Link href="/dashboard" className="px-8 py-3.5 bg-transparent border border-white/10 text-white text-[11px] font-bold uppercase tracking-widest rounded hover:bg-white/5 transition-all flex items-center gap-3">
                            <Terminal className="w-4 h-4 text-emerald-500" />
                            Open Console
                        </Link>
                    </div>

                    {/* Bento Dashboard Preview */}
                    <div className="mt-20 w-full max-w-6xl grid grid-cols-12 gap-4">
                        <div className="col-span-12 md:col-span-8 h-96 p-8 glass rounded-xl border border-white/10 relative overflow-hidden text-left group">
                             <div className="flex justify-between items-center mb-10">
                                <div className="flex gap-2">
                                     <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                                     <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                                     <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                                </div>
                                <Search className="w-4 h-4 text-zinc-600" />
                             </div>
                             <div className="space-y-6">
                                <div className="p-5 border border-emerald-500/20 bg-emerald-500/5 rounded-lg group-hover:border-emerald-500/40 transition-colors">
                                    <div className="flex items-center gap-2 mb-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                                        <Code2 className="w-3 h-3" /> logic_distill_v4
                                    </div>
                                    <div className="text-lg font-medium text-white mb-2">Multi-Agent Orchestration Pattern</div>
                                    <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                                        <div className="h-full w-2/3 bg-emerald-500" />
                                    </div>
                                </div>
                                <div className="p-5 border border-white/5 bg-white/5 rounded-lg">
                                    <div className="flex items-center gap-2 mb-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                                        <Database className="w-3 h-3" /> store_sys_alpha
                                    </div>
                                    <div className="text-lg font-medium text-white/50 mb-2">Postgres Vector Semantic Search</div>
                                </div>
                             </div>
                        </div>
                        <div className="col-span-12 md:col-span-4 h-96 p-8 glass rounded-xl border border-white/10 flex flex-col justify-center items-center gap-6">
                             <div className="w-20 h-20 rounded-full border-2 border-dashed border-emerald-500/20 flex items-center justify-center">
                                <Cpu className="w-10 h-10 text-emerald-500 opacity-40 animate-pulse" />
                             </div>
                             <div className="text-center">
                                <h3 className="text-sm font-bold uppercase tracking-widest mb-1 text-white">Active Stream</h3>
                                <p className="text-xs text-zinc-500 leading-relaxed">System waiting for <br/> extension telemetry...</p>
                             </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid (Sleek Bento Style) */}
            <section id="features" className="py-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-4 grid-rows-2 gap-4 h-[600px]">
                        <div className="col-span-4 md:col-span-2 row-span-2 glass p-10 rounded-xl flex flex-col justify-end border-white/10 group">
                             <Zap className="w-12 h-12 text-emerald-500 mb-6 group-hover:scale-110 transition-transform" />
                             <h2 className="text-4xl font-bold tracking-tighter mb-4">Hardware Optimized <br/> Scraper Hook.</h2>
                             <p className="text-zinc-500 text-lg leading-relaxed max-w-sm font-light">
                                Our low-latency Webhook captures AI response streams with 100% fidelity, bypassing DOM lag and formatting artifacts.
                             </p>
                        </div>
                        <div className="col-span-4 md:col-span-2 glass p-10 rounded-xl flex flex-col justify-center border-white/10">
                             <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 rounded bg-zinc-900 border border-white/10 flex items-center justify-center">
                                    <Command className="w-6 h-6 text-zinc-500" />
                                </div>
                                <div className="text-xl font-bold tracking-tight">Semantic Indexing</div>
                             </div>
                             <p className="text-zinc-600 text-base leading-relaxed font-light">
                                Automatically embedding refined logic into vector space for instant query resolution.
                             </p>
                        </div>
                        <div className="col-span-4 md:col-span-1 glass p-10 rounded-xl flex flex-col items-center justify-center border-white/10 text-center">
                             <Shield className="w-10 h-10 text-emerald-500/50 mb-4" />
                             <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Secure Vault</div>
                        </div>
                        <div className="col-span-4 md:col-span-1 glass p-10 rounded-xl border-emerald-500/10 border bg-emerald-500/5 flex flex-col items-center justify-center text-center">
                             <div className="text-5xl font-black text-emerald-500 mb-2">99.8%</div>
                             <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Conversion Accuracy</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Platform Stats */}
            <section id="workflow" className="py-20 border-y border-white/5 bg-white/[0.02]">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-600 mb-2">Scraped Logic</div>
                        <div className="text-3xl font-bold tabular-nums">4.2M+</div>
                    </div>
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-600 mb-2">Avg Refinement</div>
                        <div className="text-3xl font-bold tabular-nums">0.8s</div>
                    </div>
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-600 mb-2">Dev Satisfaction</div>
                        <div className="text-3xl font-bold tabular-nums">100%</div>
                    </div>
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-600 mb-2">Open Issues</div>
                        <div className="text-3xl font-bold tabular-nums text-emerald-500">0</div>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-40 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-5xl md:text-7xl font-bold tracking-tighter mb-8 leading-[0.9]">Build Your Private <br/> Corporate Brain.</h2>
                    <p className="text-zinc-500 text-xl mb-12 max-w-lg mx-auto font-light leading-relaxed font-sans">
                        Synchronize your team’s expertise. Convert transient AI chatter into permanent organizational knowledge.
                    </p>
                    <button className="px-12 py-5 bg-white text-black text-[13px] font-bold uppercase tracking-widest rounded-sm hover:invert transition-all shadow-[0_20px_40px_rgba(255,255,255,0.1)]">
                        Deploy Protocol Today
                    </button>
                </div>
            </section>
            
            {/* Minimal Footer */}
            <footer className="py-12 px-6 border-t border-white/5 bg-[#050505]">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
                    <div className="flex items-center gap-2">
                        <Layers className="w-5 h-5 text-emerald-500" />
                        <span className="font-bold text-sm tracking-tighter uppercase">GetShare<span className="opacity-40">AI</span></span>
                    </div>
                    <div className="flex gap-10 text-[10px] font-bold uppercase tracking-widest text-zinc-600">
                        <a href="#" className="hover:text-white transition-colors">Endpoint</a>
                        <a href="#" className="hover:text-white transition-colors">Security</a>
                        <a href="#" className="hover:text-white transition-colors">Manifesto</a>
                    </div>
                    <div className="text-zinc-700 text-[9px] font-mono uppercase tracking-[0.3em]">
                        [ build_hash: 2026.03.25 ]
                    </div>
                </div>
            </footer>
        </div>
    );
}
