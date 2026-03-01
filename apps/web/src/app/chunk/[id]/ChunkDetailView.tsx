'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import {
    ArrowLeft, BrainCircuit, Star, Calendar, Users, Tag,
    ExternalLink, CheckCircle2, Edit3, Save, X as CloseIcon,
    Trash2, Cpu, Loader2, Copy, Check
} from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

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
}

export default function ChunkDetailView({ chunk: initialChunk }: { chunk: Chunk }) {
    const router = useRouter();
    const [chunk, setChunk] = useState(initialChunk);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [copied, setCopied] = useState(false);

    // Form state
    const [editTitle, setEditTitle] = useState(chunk.metadata.title || '');
    const [editContent, setEditContent] = useState(chunk.content);
    const [editCrux, setEditCrux] = useState(chunk.metadata.logic_crux || '');
    const [editConstraints, setEditConstraints] = useState(chunk.metadata.technical_constraints || '');

    const meta = chunk.metadata || {};
    const date = new Date(chunk.created_at).toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric'
    });

    const handleCopy = () => {
        navigator.clipboard.writeText(chunk.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const updatedMetadata = {
                ...meta,
                title: editTitle,
                logic_crux: editCrux,
                technical_constraints: editConstraints
            };

            const res = await fetch(`/api/chunk/${chunk.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content: editContent,
                    metadata: updatedMetadata
                })
            });

            if (!res.ok) throw new Error('Failed to update');

            setChunk({
                ...chunk,
                content: editContent,
                metadata: updatedMetadata
            });
            setIsEditing(false);
        } catch (err) {
            console.error('Save failed:', err);
            alert('Failed to save changes');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this logic chunk? This cannot be undone.')) return;

        setIsDeleting(true);
        try {
            const res = await fetch(`/api/chunk/${chunk.id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete');
            router.push('/');
        } catch (err) {
            console.error('Delete failed:', err);
            alert('Failed to delete chunk');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleFork = (llm: string) => {
        const basePrompt = `Here is a logic chunk I want to use as a starting point. Let's build upon it:\n\n# ${meta.title || 'Logic Chunk'}\n\n`;
        let contentToEncode = chunk.content;

        let encoded = encodeURIComponent(basePrompt + contentToEncode);
        const MAX_ENCODED_LENGTH = 3500;

        if (encoded.length > MAX_ENCODED_LENGTH) {
            while (encoded.length > MAX_ENCODED_LENGTH && contentToEncode.length > 50) {
                contentToEncode = contentToEncode.slice(0, contentToEncode.length - 100);
                encoded = encodeURIComponent(basePrompt + contentToEncode + '\n\n...[Content truncated due to length limits. Ask me for the rest if needed!]');
            }
        }

        let url = '';
        switch (llm) {
            case 'chatgpt': url = `https://chatgpt.com/?q=${encoded}`; break;
            case 'claude': url = `https://claude.ai/new?q=${encoded}`; break;
            case 'perplexity': url = `https://www.perplexity.ai/?q=${encoded}`; break;
            case 'gemini': url = `https://gemini.google.com/app?q=${encoded}`; break;
            case 'manus': url = `https://manus.ai/chat/new?q=${encoded}`; break;
            case 'deepseek': url = `https://chat.deepseek.com/?q=${encoded}`; break;
        }

        if (url) {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <div className="min-h-screen bg-[#0A0A0A] text-white font-sans">
            {/* Header */}
            <header className="fixed top-0 w-full z-50 bg-[#0A0A0A]/80 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-5xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-1.5 md:gap-2 text-zinc-400 hover:text-white transition-colors group">
                        <ArrowLeft className="w-4 h-4 shrink-0 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-xs md:text-sm font-medium whitespace-nowrap hidden sm:inline-block">Back to Library</span>
                        <span className="text-xs font-medium whitespace-nowrap sm:hidden">Back</span>
                    </Link>

                    <div className="flex items-center gap-3">
                        {!isEditing ? (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleCopy}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 transition-colors text-xs font-medium text-zinc-300"
                                >
                                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                                </button>
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600/10 border border-emerald-500/20 hover:bg-emerald-600/20 transition-colors text-xs font-medium text-emerald-400"
                                >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setIsEditing(false)}
                                    className="px-3 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors text-xs font-medium text-zinc-500"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 transition-colors text-xs font-medium text-white disabled:opacity-50 min-w-[120px] justify-center"
                                >
                                    {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                                </button>
                            </div>
                        )}
                        <div className="w-px h-4 bg-zinc-800 mx-1" />
                        <div className="flex items-center gap-2 md:gap-3 shrink-0">
                            <div className="w-6 h-6 md:w-7 md:h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                                <BrainCircuit className="w-3.5 h-3.5 md:w-4 md:h-4 text-emerald-400 shrink-0" />
                            </div>
                            <span className="font-semibold tracking-tight text-sm md:text-base hidden sm:inline-block">GetShare<span className="text-emerald-400">AI</span></span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 md:px-6 pt-24 pb-24 overflow-hidden w-full text-zinc-100">
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8 lg:gap-10">

                    {/* Main Content Column */}
                    <div className="min-w-0">
                        {isEditing ? (
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Title</label>
                                    <input
                                        type="text"
                                        value={editTitle}
                                        onChange={(e) => setEditTitle(e.target.value)}
                                        className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Logic Crux</label>
                                    <textarea
                                        value={editCrux}
                                        onChange={(e) => setEditCrux(e.target.value)}
                                        rows={2}
                                        className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 resize-none italic"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Technical Constraints</label>
                                    <input
                                        type="text"
                                        value={editConstraints}
                                        onChange={(e) => setEditConstraints(e.target.value)}
                                        className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                                        placeholder="e.g. Next.js 15, Turbopack, Tailwind CSS"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Content (Markdown)</label>
                                    <textarea
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        rows={15}
                                        className="w-full bg-[#121212] border border-white/10 rounded-xl px-4 py-3 text-white font-mono text-sm focus:outline-none focus:border-emerald-500/50 resize-y"
                                    />
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="mb-6 lg:mb-8">
                                    <h1 className="text-2xl md:text-3xl font-light tracking-tight text-white mb-3 lg:mb-4 leading-tight">
                                        {meta.title || 'Untitled Logic Chunk'}
                                    </h1>
                                    {meta.problem_summary && (
                                        <p className="text-zinc-400 text-base md:text-lg leading-relaxed">
                                            {meta.problem_summary}
                                        </p>
                                    )}
                                </div>

                                {/* Logic Crux Callout */}
                                {meta.logic_crux && (
                                    <div className="mb-8 p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20 shadow-lg shadow-emerald-500/5 relative overflow-hidden group/card">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
                                        <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em] mb-2 font-mono">Foundational Intent</p>
                                        <p className="text-zinc-200 text-base leading-relaxed italic">&ldquo;{meta.logic_crux}&rdquo;</p>
                                    </div>
                                )}

                                {/* The Refined Solution — Markdown */}
                                <div className="prose prose-invert prose-base max-w-full break-words
                                    prose-headings:font-medium prose-headings:tracking-tight prose-headings:text-zinc-100
                                    prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
                                    prose-p:text-zinc-300 prose-p:leading-relaxed
                                    prose-a:text-emerald-400 prose-a:no-underline hover:prose-a:underline
                                    prose-strong:text-white prose-strong:font-semibold
                                    prose-code:text-emerald-300 prose-code:bg-zinc-800/60 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none prose-code:break-words
                                    prose-pre:bg-[#0F0F0F] prose-pre:border prose-pre:border-zinc-800 prose-pre:rounded-xl prose-pre:text-sm prose-pre:overflow-x-auto prose-pre:max-w-[calc(100vw-2rem)] lg:prose-pre:max-w-none
                                    prose-blockquote:border-l-emerald-500/50 prose-blockquote:text-zinc-400
                                    prose-ul:text-zinc-300 prose-ol:text-zinc-300
                                    prose-li:marker:text-emerald-500
                                    prose-hr:border-zinc-800
                                    prose-table:text-zinc-300 prose-table:block prose-table:overflow-x-auto
                                    prose-th:text-zinc-100 prose-th:font-semibold prose-th:border-zinc-700
                                    prose-td:border-zinc-800">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {chunk.content}
                                    </ReactMarkdown>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Sidebar */}
                    <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">

                        {/* Quality Rating */}
                        <div className="p-5 rounded-2xl bg-[#121212] border border-white/5 shadow-xl">
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-4">Engineering Grade</p>
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={async () => {
                                        const currentRating = Number(chunk.metadata.quality_rating) || 0;
                                        const newRating = currentRating >= 10 ? 0 : currentRating + 1;

                                        // Optimistic update
                                        const updatedMeta = { ...chunk.metadata, quality_rating: newRating };
                                        setChunk({ ...chunk, metadata: updatedMeta });

                                        try {
                                            await fetch(`/api/chunk/${chunk.id}`, {
                                                method: 'PATCH',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify({ metadata: updatedMeta })
                                            });
                                        } catch (err) {
                                            console.error('Rating update failed:', err);
                                        }
                                    }}
                                    className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 hover:bg-emerald-500/20 transition-all active:scale-90 group"
                                >
                                    <Star className={`w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform ${Number(chunk.metadata.quality_rating) >= 7 ? 'fill-emerald-400' : ''}`} />
                                </button>
                                <div>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-3xl font-bold text-white tracking-tighter">{chunk.metadata.quality_rating || 0}</span>
                                        <span className="text-zinc-500 text-sm font-bold">/10</span>
                                    </div>
                                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Solution Robustness</p>
                                </div>
                            </div>
                        </div>

                        {/* Technical Constraints */}
                        {(meta.technical_constraints && !isEditing) && (
                            <div className="p-5 rounded-2xl bg-[#121212] border border-white/5 shadow-xl">
                                <div className="flex items-center gap-2 mb-4">
                                    <Cpu className="w-4 h-4 text-emerald-400" />
                                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Logic Environment</p>
                                </div>
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {meta.technical_constraints.split(',').map((item, i) => (
                                        <span key={i} className="px-2 py-1 text-[10px] font-bold bg-zinc-800/50 text-zinc-300 rounded border border-white/5">
                                            {item.trim()}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tags */}
                        {meta.tags && meta.tags.length > 0 && (
                            <div className="p-5 rounded-2xl bg-[#121212] border border-white/5 shadow-xl">
                                <div className="flex items-center gap-2 mb-4">
                                    <Tag className="w-4 h-4 text-emerald-400" />
                                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Context Tags</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {meta.tags.map((tag, i) => (
                                        <span key={i} className="px-2.5 py-1 text-xs font-semibold bg-emerald-500/5 text-emerald-400/80 rounded-lg border border-emerald-500/10 hover:bg-emerald-500/10 transition-colors">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Metadata */}
                        <div className="p-5 rounded-2xl bg-[#121212] border border-white/5 shadow-xl flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <Calendar className="w-4 h-4 text-zinc-500" />
                                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Captured</p>
                                </div>
                                <p className="text-zinc-300 text-xs font-medium ml-6">{date}</p>
                            </div>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="p-2.5 rounded-xl text-zinc-600 hover:text-red-400 hover:bg-red-400/10 hover:border hover:border-red-400/20 transition-all group"
                                title="Purge logic from Global Index"
                            >
                                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                            </button>
                        </div>

                        {/* Fork Logic to LLM */}
                        {!isEditing && (
                            <div className="p-5 rounded-2xl bg-gradient-to-b from-[#121212] to-[#0A0A0A] border border-white/5 shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full translate-x-12 -translate-y-12" />
                                <div className="flex items-center gap-2 mb-4 relative z-10">
                                    <ExternalLink className="w-4 h-4 text-emerald-400" />
                                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Re-Inject Context</p>
                                </div>
                                <p className="text-zinc-500 text-[11px] mb-5 leading-relaxed relative z-10 font-medium">
                                    Instantly fork this verified architectural logic into your active AI session for iterative development.
                                </p>
                                <div className="grid grid-cols-2 gap-2 relative z-10">
                                    {['ChatGPT', 'Claude', 'Gemini', 'Perplexity', 'Manus', 'DeepSeek'].map((name) => (
                                        <button
                                            key={name}
                                            onClick={() => handleFork(name.toLowerCase())}
                                            className="py-2.5 px-3 bg-white/5 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 rounded-xl text-[11px] font-bold text-zinc-400 hover:text-white transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                                        >
                                            {name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </aside>
                </div>
            </main>
        </div>
    );
}
