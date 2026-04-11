'use client';

import { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Layers, Star, Terminal, Calendar, Users,
  ChevronRight, Search, X, Loader2, Copy, Check,
  ArrowUpRight, Hash, Filter, LayoutGrid, Zap, Code2, Command,
  Database, Activity
} from 'lucide-react';

interface Chunk {
    id: string;
    content: string;
    metadata: {
        title?: string;
        tags?: string[];
        problem_summary?: string;
        logic_crux?: string;
        technical_constraints?: string;
        target_audience?: string;
        quality_rating?: number | string;
        original_url?: string;
    };
    created_at: string;
    similarity?: number;
}

interface DashboardClientProps {
    initialChunks: Chunk[];
}

const SkeletonCard = () => (
    <div className="bg-[#121212] border border-white/5 rounded-lg p-6 h-full animate-pulse">
        <div className="flex justify-between mb-4">
            <div className="flex gap-2">
                {[1, 2].map((i) => (
                    <div key={i} className="h-6 w-12 bg-zinc-800 rounded" />
                ))}
            </div>
            <div className="h-6 w-10 bg-emerald-500/10 rounded" />
        </div>
        <div className="h-7 w-3/4 bg-zinc-800 rounded mb-3" />
        <div className="h-4 w-full bg-zinc-800/50 rounded mb-2" />
        <div className="h-4 w-5/6 bg-zinc-800/50 rounded mb-6" />
        <div className="pt-4 border-t border-white/5 flex justify-between">
            <div className="h-4 w-24 bg-zinc-800 rounded" />
            <div className="h-6 w-6 rounded-full bg-zinc-800" />
        </div>
    </div>
);

export default function DashboardClient({ initialChunks }: DashboardClientProps) {
    const [query, setQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Chunk[] | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'all' | 'high-value' | 'recent'>('all');
    const [localChunks, setLocalChunks] = useState<Chunk[]>(initialChunks);
    const [copyingId, setCopyingId] = useState<string | null>(null);

    const handleSearch = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) {
            setSearchResults(null);
            return;
        }
        setIsSearching(true);
        setSearchError(null);
        try {
            const res = await fetch('/api/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: query.trim() }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Search failed');
            setSearchResults(data.results);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Search failed';
            setSearchError(message);
        } finally {
            setIsSearching(false);
        }
    }, [query]);

    const handleRate = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const chunk = localChunks.find(c => c.id === id);
        if (!chunk) return;

        const currentRating = Number(chunk.metadata.quality_rating) || 0;
        const newRating = currentRating >= 10 ? 0 : currentRating + 1;

        const updatedChunks = localChunks.map(c => {
            if (c.id === id) {
                return {
                    ...c,
                    metadata: { ...c.metadata, quality_rating: newRating }
                };
            }
            return c;
        });
        setLocalChunks(updatedChunks);

        try {
            await fetch(`/api/chunk/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    metadata: { ...chunk.metadata, quality_rating: newRating }
                })
            });
        } catch (err) {
            console.error('Rating update failed:', err);
        }
    };

    const handleCopy = (id: string, text: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        navigator.clipboard.writeText(text);
        setCopyingId(id);
        setTimeout(() => setCopyingId(null), 2000);
    };

    const clearSearch = () => {
        setQuery('');
        setSearchResults(null);
        setSearchError(null);
    };

    const handleQuickFork = (chunk: Chunk, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const basePrompt = `Here is a logic chunk I want to use as a starting point. Let's build upon it:\n\n# ${chunk.metadata.title || 'Logic Chunk'}\n\n`;
        let contentToEncode = chunk.content;
        let encoded = encodeURIComponent(basePrompt + contentToEncode);
        const MAX_ENCODED_LENGTH = 3500;

        if (encoded.length > MAX_ENCODED_LENGTH) {
            contentToEncode = contentToEncode.slice(0, 500) + '...';
            encoded = encodeURIComponent(basePrompt + contentToEncode);
        }
        window.open(`https://chatgpt.com/?q=${encoded}`, '_blank', 'noopener,noreferrer');
    };

    const filteredChunks = useMemo(() => {
        const base = searchResults !== null ? searchResults : localChunks;

        if (activeTab === 'high-value') {
            return [...base].sort((a, b) => (Number(b.metadata.quality_rating) || 0) - (Number(a.metadata.quality_rating) || 0)).filter(c => Number(c.metadata.quality_rating) >= 7);
        }
        if (activeTab === 'recent') {
            return [...base].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }
        return base;
    }, [searchResults, localChunks, activeTab]);

    const isShowingSearchResults = searchResults !== null;

    return (
        <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-emerald-500/30 noise-overlay">

            {/* Global Grid Background */}
            <div className="fixed inset-0 bg-grid opacity-10 pointer-events-none" />

            {/* Header */}
            <header className="fixed top-0 w-full z-50 bg-[#0A0A0A]/60 backdrop-blur-md border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center">
                            <Layers className="w-4 h-4 text-black" />
                        </div>
                        <span className="font-semibold text-sm tracking-tight uppercase">GetShare<span className="opacity-40 font-light">AI</span></span>
                    </Link>
                    <nav className="flex items-center gap-8 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                        <Link href="/dashboard" className="text-white">Archive</Link>
                        <a href="#" className="hover:text-white transition-colors">Documentation</a>
                        <button 
                            onClick={async () => {
                                const { createClient } = await import('@/utils/supabase/client');
                                const supabase = createClient();
                                await supabase.auth.signOut();
                                window.location.href = '/';
                            }}
                            className="hover:text-red-500 transition-colors border-l border-white/10 pl-4"
                        >
                            Exit
                        </button>
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 pt-24 pb-24 relative z-10">

                {/* Title Section */}
                <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-2 text-emerald-500 mb-4">
                            <Activity className="w-3.5 h-3.5" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Protocol Synced</span>
                        </div>
                        <h1 className="text-4xl font-bold tracking-tighter mb-4 text-zinc-100 uppercase">
                            Repository Archive
                        </h1>
                        <p className="text-zinc-500 text-sm max-w-sm leading-relaxed font-light">
                            Enterprise-grade warehouse for AI-distilled logic assets and architectural blueprints.
                        </p>
                    </div>

                    <div className="flex bg-zinc-900/50 p-1 rounded border border-white/5 backdrop-blur">
                        {[
                            { id: 'all', label: 'All Assets', icon: LayoutGrid },
                            { id: 'high-value', label: 'Priority', icon: Zap },
                            { id: 'recent', label: 'Recent', icon: Calendar },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as 'all' | 'high-value' | 'recent')}
                                className={`flex items-center gap-2 px-4 py-1.5 rounded transition-all text-[10px] font-bold uppercase tracking-widest ${activeTab === tab.id
                                    ? 'bg-white text-black'
                                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
                                    }`}
                            >
                                <tab.icon className="w-3 h-3" />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Command Bar Search */}
                <form onSubmit={handleSearch} className="relative mb-16 max-w-2xl">
                    <div className="relative flex items-center group">
                        <Command className="absolute left-4 w-4 h-4 text-zinc-500 pointer-events-none group-focus-within:text-emerald-500 transition-colors z-10" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Execute semantic search query..."
                            suppressHydrationWarning
                            className="w-full pl-12 pr-40 py-3.5 bg-zinc-900/40 border border-white/10 rounded text-zinc-200 placeholder-zinc-600 text-sm focus:outline-none focus:border-emerald-500/30 focus:bg-zinc-900/60 transition-all font-mono tracking-tight relative z-0"
                        />
                        <div className="absolute right-2 flex items-center gap-2 z-10">
                            {query && (
                                <button type="button" onClick={clearSearch} className="p-1.5 rounded text-zinc-500 hover:text-white">
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={isSearching || !query.trim()}
                                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-[10px] font-bold uppercase tracking-widest rounded transition-all flex items-center gap-2"
                            >
                                {isSearching ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                                {isSearching ? 'Parsing...' : 'Query'}
                            </button>
                        </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between px-1">
                        <p className="text-[9px] text-zinc-600 flex items-center gap-2 uppercase font-bold tracking-[0.2em]">
                            <span className="text-emerald-500">✦</span> Protocol Node: Active-Alpha
                        </p>
                    </div>
                </form>

                {searchError && (
                    <div className="mb-8 p-4 rounded bg-red-500/5 border border-red-500/10 text-red-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-3">
                        <Terminal className="w-4 h-4 shrink-0" />
                        <span>Query Failure: {searchError}</span>
                    </div>
                )}

                {/* Card Grid */}
                {isSearching ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <SkeletonCard key={i} />
                        ))}
                    </div>
                ) : filteredChunks.length === 0 ? (
                    <div className="w-full text-center py-40 rounded-xl border border-dashed border-white/5 glass relative overflow-hidden">
                        <Terminal className="w-12 h-12 text-zinc-800 mx-auto mb-6 opacity-40" />
                        <h3 className="text-lg font-bold mb-2 text-zinc-400 uppercase tracking-tighter">
                            {isShowingSearchResults ? 'Architecture mismatch' : 'Dormant Archive'}
                        </h3>
                        <p className="text-zinc-600 max-w-xs mx-auto text-xs leading-relaxed mb-8">
                            {isShowingSearchResults
                                ? 'Semantic query failed to resolve matching vectors.'
                                : 'Awaiting telemetry from browser extension hook.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        {filteredChunks.map((chunk) => {
                            const meta = chunk.metadata || {};
                            const date = new Date(chunk.created_at).toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric'
                            });
                            const isHighValue = Number(meta.quality_rating) >= 8;

                            return (
                                <Link key={chunk.id} href={`/chunk/${chunk.id}`} className="group relative block h-full">
                                    <div className={`flex flex-col h-full relative p-6 transition-all duration-300 glass hover:bg-zinc-900/40 hover:border-emerald-500/20 rounded-lg border ${isHighValue ? 'border-emerald-500/10' : 'border-white/5'} overflow-hidden`}>

                                        {/* Minimal Glow */}
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/[0.03] blur-[40px] rounded-full translate-x-1/2 -translate-y-1/2 group-hover:bg-emerald-500/5 transition-colors" />

                                        {/* Tags & Performance */}
                                        <div className="flex items-start justify-between mb-8 relative z-10">
                                            <div className="flex flex-wrap gap-1 items-center">
                                                <Hash className="w-2.5 h-2.5 text-zinc-600" />
                                                {meta.tags?.slice(0, 2).map((tag: string, i: number) => (
                                                    <span key={i} className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 group-hover:text-zinc-300 transition-colors">
                                                        {tag}{i === 0 && meta.tags!.length > 1 ? ',' : ''}
                                                    </span>
                                                ))}
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={(e) => handleRate(chunk.id, e)}
                                                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded transition-all text-[9px] font-black ${isHighValue
                                                        ? 'bg-emerald-500/10 text-emerald-400'
                                                        : 'text-zinc-600 hover:text-white'
                                                        }`}
                                                >
                                                    <Star className={`w-3 h-3 ${isHighValue ? 'fill-emerald-400' : ''}`} />
                                                    {meta.quality_rating || 0}
                                                </button>
                                                {chunk.similarity !== undefined && (
                                                    <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-tighter opacity-50">
                                                        {(chunk.similarity * 100).toFixed(0)}m
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Title area */}
                                        <div className="flex-1 relative z-10">
                                            <div className="flex items-start justify-between mb-4 gap-4">
                                                <h2 className="text-lg font-bold text-white tracking-tight uppercase group-hover:text-emerald-400 transition-colors">
                                                    {meta.title || 'NULL_LOGIC'}
                                                </h2>
                                                <ArrowUpRight className="w-4 h-4 text-zinc-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                                            </div>

                                            <p className="text-zinc-500 text-xs leading-relaxed mb-6 line-clamp-2 uppercase tracking-wide opacity-80">
                                                {meta.logic_crux || meta.problem_summary || 'N/A'}
                                            </p>
                                        </div>

                                        {/* Footer Area */}
                                        <div className="flex items-center justify-between pt-6 border-t border-white/5 mt-auto relative z-10">
                                            <div className="flex items-center gap-4 text-[9px] text-zinc-600 font-bold uppercase tracking-widest">
                                                <div className="flex items-center gap-1.5">
                                                    <Calendar className="w-3 h-3" />
                                                    <span>{date}</span>
                                                </div>
                                                {meta.target_audience && (
                                                    <div className="flex items-center gap-1.5 border-l border-white/5 pl-4 hidden md:flex">
                                                        <Users className="w-3 h-3" />
                                                        <span className="truncate max-w-[60px]">{meta.target_audience.split(' ')[0]}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={(e) => handleQuickFork(chunk, e)}
                                                    className="p-1.5 rounded hover:bg-emerald-500/10 text-zinc-600 hover:text-emerald-400 transition-all"
                                                >
                                                    <Zap className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={(e) => handleCopy(chunk.id, chunk.content, e)}
                                                    className="p-1.5 rounded hover:bg-white/5 text-zinc-600 hover:text-white transition-all"
                                                >
                                                    {copyingId === chunk.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
