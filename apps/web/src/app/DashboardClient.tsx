'use client';

import { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
    BrainCircuit, Star, TerminalSquare, Calendar, Users,
    ChevronRight, Search, X, Loader2, Copy, Check,
    ArrowUpRight, Sparkles, Filter, LayoutGrid, Zap, Code2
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
    <div className="bg-[#121212] border border-white/5 rounded-2xl p-6 h-full animate-pulse">
        <div className="flex justify-between mb-4">
            <div className="flex gap-2">
                {[1, 2].map((i) => (
                    <div key={i} className="h-6 w-12 bg-zinc-800 rounded-md" />
                ))}
            </div>
            <div className="h-6 w-10 bg-emerald-500/10 rounded-md" />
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
        } catch (err: any) {
            setSearchError(err.message);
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

        // Optimistic update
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
        let base = searchResults !== null ? searchResults : localChunks;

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
        <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-emerald-500/30">

            {/* Header */}
            <header className="fixed top-0 w-full z-50 bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="group relative">
                            <div className="absolute -inset-1 bg-emerald-500 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                            <div className="relative w-8 h-8 rounded-lg bg-[#0A0A0A] flex items-center justify-center border border-emerald-500/30">
                                <BrainCircuit className="w-5 h-5 text-emerald-400" />
                            </div>
                        </div>
                        <span className="font-semibold text-lg tracking-tight">GetShare<span className="text-emerald-400">AI</span></span>
                    </div>
                    <nav className="flex items-center gap-6 text-sm font-medium">
                        <a href="#" className="text-white relative after:absolute after:bottom-[-4px] after:left-0 after:w-full after:h-px after:bg-emerald-500">Library</a>
                        <a href="#" className="text-zinc-400 hover:text-white transition-colors">Discover</a>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500/20 to-emerald-500/5 border border-emerald-500/20 flex items-center justify-center">
                            <Users className="w-4 h-4 text-emerald-400" />
                        </div>
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 pt-32 pb-24">

                {/* Title Section */}
                <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="flex items-center gap-2 text-emerald-400 mb-2">
                            <Sparkles className="w-4 h-4" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Verified Knowledge</span>
                        </div>
                        <h1 className="text-5xl font-light tracking-tight mb-4 flex items-center gap-4 italic">
                            Knowledge Hub
                        </h1>
                        <p className="text-zinc-400 text-lg max-w-xl leading-relaxed">
                            Your high-fidelity library of AI-distilled logic, architectural patterns, and engineering cruxes.
                        </p>
                    </div>

                    <div className="flex bg-[#121212] p-1 rounded-xl border border-white/5 self-start">
                        {[
                            { id: 'all', label: 'All Assets', icon: LayoutGrid },
                            { id: 'high-value', label: 'High Value', icon: Zap },
                            { id: 'recent', label: 'Recent', icon: Calendar },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === tab.id
                                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20'
                                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
                                    }`}
                            >
                                <tab.icon className="w-3.5 h-3.5" />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Semantic Search Bar */}
                <form onSubmit={handleSearch} className="relative mb-12 max-w-3xl">
                    <div className="relative flex items-center group">
                        <div className="absolute inset-0 bg-emerald-500/5 blur-2xl rounded-3xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
                        <Search className="absolute left-5 w-5 h-5 text-zinc-500 pointer-events-none group-focus-within:text-emerald-400 transition-colors z-10" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Describe a problem or seek logic... e.g. 'implementing rsc in next.js 15'"
                            suppressHydrationWarning
                            className="w-full pl-14 pr-40 py-4 bg-[#121212] border border-white/10 rounded-2xl text-white placeholder-zinc-600 text-base focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-all font-light relative z-0"
                        />
                        <div className="absolute right-3 flex items-center gap-2 z-10">
                            {query && (
                                <button type="button" onClick={clearSearch} className="p-2 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={isSearching || !query.trim()}
                                className="px-6 py-2.5 bg-zinc-100 hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-500 text-black text-sm font-bold rounded-xl transition-all flex items-center gap-2 active:scale-95 shadow-xl shadow-white/5"
                            >
                                {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                                {isSearching ? 'Analyzing...' : 'Query Hub'}
                            </button>
                        </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between px-2">
                        <p className="text-[10px] text-zinc-600 flex items-center gap-1.5 uppercase font-bold tracking-wider">
                            <span className="text-emerald-500">✦</span> Semantic Latent Embedding active
                        </p>
                        {isShowingSearchResults && (
                            <button onClick={clearSearch} className="text-[10px] text-emerald-400 hover:text-emerald-300 transition-colors font-bold uppercase tracking-wider">
                                Exit Search
                            </button>
                        )}
                    </div>
                </form>

                {searchError && (
                    <div className="mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3">
                        <TerminalSquare className="w-5 h-5 shrink-0" />
                        <span>Search Error: {searchError}</span>
                    </div>
                )}

                {/* Card Grid */}
                {isSearching ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <SkeletonCard key={i} />
                        ))}
                    </div>
                ) : filteredChunks.length === 0 ? (
                    <div className="w-full text-center py-40 rounded-[2.5rem] border border-dashed border-zinc-800 bg-[#0A0A0A] relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none" />
                        <TerminalSquare className="w-16 h-16 text-zinc-800 mx-auto mb-6" />
                        <h3 className="text-2xl font-light mb-3 text-zinc-300 italic">
                            {isShowingSearchResults ? 'Architecture match not found.' : 'The Hub is currently dormant.'}
                        </h3>
                        <p className="text-zinc-500 max-w-sm mx-auto text-sm leading-relaxed mb-8">
                            {isShowingSearchResults
                                ? 'Your technical query didn\'t resonate with the current index. Try describing the foundational logic you seek.'
                                : 'Extract verified logic from ChatGPT/Claude using the browser extension to populate your engineering index.'}
                        </p>
                        {!isShowingSearchResults && (
                            <div className="inline-flex items-center gap-3 px-6 py-3 bg-zinc-900 border border-white/5 rounded-2xl text-xs font-bold text-zinc-400">
                                <Filter className="w-3.5 h-3.5" />
                                Waiting for first extraction...
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {filteredChunks.map((chunk) => {
                            const meta = chunk.metadata || {};
                            const date = new Date(chunk.created_at).toLocaleDateString('en-US', {
                                month: 'short', day: 'numeric'
                            });
                            const isHighValue = Number(meta.quality_rating) >= 8;

                            return (
                                <Link key={chunk.id} href={`/chunk/${chunk.id}`} className="group relative block h-full">
                                    <div className={`flex flex-col h-full relative bg-[#121212] border ${isHighValue ? 'border-emerald-500/20' : 'border-white/5'} rounded-2xl p-7 transition-all duration-500 hover:border-emerald-500/40 hover:bg-[#151515] hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(16,185,129,0.1)] cursor-pointer overflow-hidden`}>

                                        {/* Glow Effect */}
                                        <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 blur-[80px] rounded-full translate-x-1/2 -translate-y-1/2 group-hover:bg-emerald-500/10 transition-colors duration-700" />

                                        {/* Header: Rating & Similarity */}
                                        <div className="flex items-start justify-between mb-6 relative z-10">
                                            <div className="flex flex-wrap gap-1.5 flex-1 mr-4">
                                                {meta.tags?.slice(0, 2).map((tag: string, i: number) => (
                                                    <span key={i} className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-tight bg-zinc-800/80 text-zinc-400 rounded border border-zinc-700/50 group-hover:text-zinc-200 group-hover:border-zinc-500/30 transition-colors">
                                                        {tag}
                                                    </span>
                                                ))}
                                                {(meta.tags?.length || 0) > 2 && (
                                                    <span className="px-1.5 py-0.5 text-[10px] font-bold text-zinc-600">
                                                        +{meta.tags!.length - 2}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-col items-end gap-2">
                                                <button
                                                    onClick={(e) => handleRate(chunk.id, e)}
                                                    className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition-all active:scale-90 ${isHighValue
                                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                                        : 'bg-zinc-800/50 text-zinc-500 border-white/5 hover:border-emerald-500/30 hover:text-emerald-400'
                                                        }`}
                                                >
                                                    <Star className={`w-3.5 h-3.5 ${isHighValue ? 'fill-emerald-400' : ''}`} />
                                                    <span className="text-xs font-bold">{meta.quality_rating || 0}</span>
                                                </button>
                                                {chunk.similarity !== undefined && (
                                                    <span className="text-[9px] font-bold text-emerald-500/60 uppercase tracking-widest bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                                                        {(chunk.similarity * 100).toFixed(0)}% Intent
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Content Area */}
                                        <div className="flex-1 relative z-10">
                                            <div className="flex items-start justify-between mb-3 gap-4">
                                                <h2 className="text-xl font-medium text-zinc-100 leading-tight group-hover:text-white transition-colors">
                                                    {meta.title || 'Untitled Logic Asset'}
                                                </h2>
                                                <ArrowUpRight className="w-5 h-5 text-zinc-700 group-hover:text-emerald-400 transition-colors shrink-0" />
                                            </div>

                                            <p className="text-zinc-400 text-sm line-clamp-3 leading-relaxed mb-6 italic font-light opacity-80 group-hover:opacity-100 transition-opacity">
                                                &ldquo;{meta.logic_crux || meta.problem_summary || 'No refined summary available.'}&rdquo;
                                            </p>

                                            {/* Technical Context Chips */}
                                            {meta.technical_constraints && (
                                                <div className="flex flex-wrap gap-2 mb-6">
                                                    {meta.technical_constraints.split(',').slice(0, 3).map((tool, i) => (
                                                        <div key={i} className="flex items-center gap-1.5 px-2 py-1 bg-[#1A1A1A] border border-white/5 rounded text-[10px] text-zinc-500 font-medium">
                                                            <Code2 className="w-3 h-3 text-emerald-500/50" />
                                                            {tool.trim()}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {/* Footer Area */}
                                        <div className="flex items-center justify-between pt-6 border-t border-white/5 mt-auto relative z-10">
                                            <div className="flex items-center gap-4 text-[10px] text-zinc-500 font-bold uppercase tracking-[0.15em]">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-3.5 h-3.5 opacity-40" />
                                                    <span>{date}</span>
                                                </div>
                                                {meta.target_audience && (
                                                    <div className="flex items-center gap-2 border-l border-white/5 pl-4 hidden md:flex">
                                                        <Users className="w-3.5 h-3.5 opacity-40" />
                                                        <span className="line-clamp-1 max-w-[80px]">{meta.target_audience.split(' ')[0]}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={(e) => handleQuickFork(chunk, e)}
                                                    className="p-2.5 rounded-xl bg-emerald-500/0 hover:bg-emerald-500/10 text-zinc-500 hover:text-emerald-400 transition-all group/btn"
                                                    title="Instant Fork to ChatGPT"
                                                >
                                                    <Zap className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={(e) => handleCopy(chunk.id, chunk.content, e)}
                                                    className="p-2.5 rounded-xl bg-zinc-800/0 hover:bg-zinc-800 text-zinc-500 hover:text-white transition-all group/btn"
                                                    title="Quick Copy Logic"
                                                >
                                                    {copyingId === chunk.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                                                </button>
                                                <div className="w-8 h-8 rounded-full bg-emerald-500/0 hover:bg-emerald-500/10 flex items-center justify-center text-zinc-500 group-hover:text-emerald-400 transition-all">
                                                    <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Hover Indicator Line */}
                                        <div className="absolute bottom-0 left-0 h-1 bg-emerald-500 w-0 group-hover:w-full transition-all duration-700 ease-out" />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Premium Background Elements */}
            <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.02] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:40px_40px]" />
            </div>
        </div>
    );
}
