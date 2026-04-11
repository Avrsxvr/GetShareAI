'use client';

import { useState } from 'react';
import { BrainCircuit, Mail, Lock, Loader2, ArrowRight, Github } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const { error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            setError(error.message);
            setLoading(false);
        } else {
            setSuccess(true);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center p-6 selection:bg-emerald-500/30 font-sans">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(16,185,129,0.05),transparent_50%)] pointer-events-none" />
            
            <div className="w-full max-w-md relative animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center mb-10">
                    <Link href="/" className="inline-flex items-center justify-center w-16 h-16 rounded-[1.25rem] bg-[#121212] border border-white/5 mb-6 shadow-2xl group transition-all hover:scale-105 active:scale-95">
                        <BrainCircuit className="w-10 h-10 text-emerald-500 group-hover:text-emerald-400" />
                    </Link>
                    <h1 className="text-4xl font-light tracking-tight italic mb-2">Initialize your Hub.</h1>
                    <p className="text-zinc-500 text-sm font-light">Join the next generation of knowledge capture.</p>
                </div>

                <div className="bg-[#121212] rounded-[2.5rem] border border-white/5 p-10 shadow-2xl relative overflow-hidden backdrop-blur-sm">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
                    
                    {success ? (
                        <div className="text-center space-y-8 animate-in zoom-in-95 duration-500">
                             <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto border border-emerald-500/20 shadow-2xl">
                                <Mail className="w-10 h-10 text-emerald-500" />
                             </div>
                             <h2 className="text-3xl font-light tracking-tight italic">Initiating Protocol...</h2>
                             <p className="text-zinc-400 font-light leading-relaxed">
                                We've sent a verification link to <span className="text-emerald-400 font-bold">{email}</span>. Click it to activate your engineering console.
                             </p>
                             <button onClick={() => setSuccess(false)} className="text-sm font-bold text-zinc-500 hover:text-white transition-colors underline-offset-4 hover:underline">
                                 Try a different email
                             </button>
                        </div>
                    ) : (
                        <>
                        <form onSubmit={handleSignup} className="space-y-6">
                            <div className="space-y-2">
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 transition-colors group-focus-within:text-emerald-500" />
                                    <input 
                                        type="email" 
                                        placeholder="your@email.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full pl-12 pr-4 py-4 bg-[#0A0A0A] border border-white/5 rounded-2xl text-sm focus:outline-none focus:border-emerald-500/50 transition-all font-light placeholder:text-zinc-700 font-sans" 
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 transition-colors group-focus-within:text-emerald-500" />
                                    <input 
                                        type="password" 
                                        placeholder="••••••••" 
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="w-full pl-12 pr-4 py-4 bg-[#0A0A0A] border border-white/5 rounded-2xl text-sm focus:outline-none focus:border-emerald-500/50 transition-all font-light placeholder:text-zinc-700 font-sans" 
                                    />
                                </div>
                                <p className="text-[10px] text-zinc-600 text-center font-bold uppercase tracking-widest pt-2">Minimum 6 characters required</p>
                            </div>

                            {error && (
                                <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-4 rounded-xl font-medium animate-in fade-in zoom-in-95">
                                    {error}
                                </div>
                            )}

                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-bold rounded-2xl transition-all shadow-xl shadow-emerald-900/40 flex items-center justify-center gap-2 active:scale-95 group"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Request Entry'}
                                {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                            </button>
                        </form>

                        <div className="mt-10 pt-10 border-t border-white/5 space-y-4">
                            <button className="w-full py-4 bg-zinc-900 hover:bg-zinc-800 border border-white/5 text-sm font-bold rounded-2xl transition-all flex items-center justify-center gap-3 active:scale-95">
                                <Github className="w-5 h-5" />
                                Register with GitHub
                            </button>
                            
                            <div className="text-center">
                                <p className="text-xs text-zinc-600 font-medium">
                                    Already have a hub? <Link href="/login" className="text-emerald-500 hover:text-emerald-400 transition-colors underline-offset-4 hover:underline">Sign In</Link>
                                </p>
                            </div>
                        </div>
                        </>
                    )}
                </div>

                <div className="mt-8 text-center text-zinc-700 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-4">
                    <span className="h-px w-8 bg-zinc-900" />
                    New Repository Protocol
                    <span className="h-px w-8 bg-zinc-900" />
                </div>
            </div>
        </div>
    );
}
