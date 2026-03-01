import React from 'react';
import { X, Send, BrainCircuit, Star, Target, Tag, BookOpen } from 'lucide-react';

export interface AnalysisPayload {
    title: string;
    tags: string[];
    problem_summary: string;
    logic_crux: string;
    technical_constraints: string;
    target_audience: string;
    quality_rating: number;
    refined_solution: string;
}

export const FinalReviewModal = ({
    analysis,
    onPublish,
    onCancel,
    isPublishing,
    progress = 0
}: {
    analysis: AnalysisPayload;
    onPublish: (analysis: AnalysisPayload) => void;
    onCancel: () => void;
    isPublishing: boolean;
    progress?: number;
}) => {
    return (
        <div className="fixed inset-0 z-[2147483647] flex items-center justify-center bg-black/60 backdrop-blur-md transition-opacity animate-in fade-in duration-300">
            {/* Main Modal Body */}
            <div className="bg-[#0A0A0A] text-zinc-300 rounded-2xl shadow-2xl overflow-hidden max-w-3xl w-full border border-zinc-800 mx-4 transform transition-all animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">

                {/* ... (Header and Content remain same) ... */}
                {/* I will use the actual content from the file to avoid placeholders */}

                <div className="border-b border-zinc-800 p-5 flex items-center justify-between bg-gradient-to-r from-zinc-900 to-[#0A0A0A]">
                    <div className="flex items-center gap-3">
                        <div className="bg-emerald-500/20 p-2 rounded-lg border border-emerald-500/30">
                            <BrainCircuit className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-lg text-white leading-tight">Refinery Logic Extraction</h2>
                            <p className="text-xs text-zinc-500">Preview AI metadata before publishing</p>
                        </div>
                    </div>
                    <button
                        onClick={onCancel}
                        disabled={isPublishing}
                        className="text-zinc-500 hover:text-white hover:bg-zinc-800 p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
                    <div className="space-y-4">
                        <div className="flex justify-between items-start">
                            <h3 className="text-2xl font-bold text-white bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
                                {analysis.title}
                            </h3>
                            <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full">
                                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                                <span className="text-sm font-semibold text-amber-500">{analysis.quality_rating}/10 Quality</span>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {analysis.tags.map((tag, idx) => (
                                <span key={idx} className="flex items-center text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-md border border-emerald-400/20">
                                    <Tag className="w-3 h-3 mr-1.5 opacity-70" /> {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-inner">
                            <h4 className="font-semibold text-white flex items-center gap-2 text-sm mb-3">
                                <BookOpen className="w-4 h-4 text-indigo-400" /> The Roadblock
                            </h4>
                            <p className="text-sm text-zinc-400 leading-relaxed font-medium">
                                {analysis.problem_summary}
                            </p>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-inner flex flex-col justify-between">
                            <div>
                                <h4 className="font-semibold text-white flex items-center gap-2 text-sm mb-3">
                                    <Target className="w-4 h-4 text-rose-400" /> Logic Crux
                                </h4>
                                <p className="text-sm text-zinc-400 leading-relaxed">
                                    {analysis.logic_crux}
                                </p>
                            </div>
                            <div className="mt-4 pt-4 border-t border-zinc-800 text-xs text-zinc-500">
                                <strong>Perfect for:</strong> {analysis.target_audience}
                            </div>
                        </div>

                        {analysis.technical_constraints && (
                            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-inner md:col-span-2">
                                <h4 className="font-semibold text-white flex items-center gap-2 text-sm mb-2">
                                    <span className="text-[10px] font-mono bg-zinc-700 text-zinc-300 px-1.5 py-0.5 rounded">ENV</span>
                                    Technical Constraints & Dependencies
                                </h4>
                                <p className="text-xs text-zinc-400 leading-relaxed font-mono">{analysis.technical_constraints}</p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-medium text-white text-sm px-1">Refined Solution Output</h3>
                        <div className="bg-[#050505] rounded-xl border border-zinc-800 shadow-inner overflow-hidden flex flex-col">
                            <div className="bg-zinc-900/50 border-b border-zinc-800 px-4 py-2 flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
                                <span className="ml-2 text-[10px] font-mono text-zinc-500 tracking-widest uppercase">solution.md</span>
                            </div>
                            <div className="p-4 max-h-64 overflow-y-auto custom-scrollbar relative">
                                <pre className="text-xs text-zinc-400 whitespace-pre-wrap font-mono leading-relaxed">
                                    {analysis.refined_solution || 'No refined content returned.'}
                                </pre>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-zinc-800 p-5 bg-zinc-950 flex items-center justify-between">
                    <button
                        onClick={onCancel}
                        disabled={isPublishing}
                        className="px-5 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all focus:outline-none focus:ring-2 focus:ring-zinc-700 disabled:opacity-50"
                    >
                        Discard Analysis
                    </button>

                    <button
                        onClick={() => onPublish(analysis)}
                        disabled={isPublishing}
                        className="group relative px-6 py-2.5 rounded-lg text-sm font-semibold bg-emerald-500 text-white hover:bg-emerald-400 transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] focus:outline-none flex items-center gap-2 overflow-hidden disabled:opacity-90 disabled:cursor-not-allowed"
                    >
                        {isPublishing && (
                            <div
                                className="absolute inset-0 bg-white/20 transition-all duration-500 ease-out z-0"
                                style={{ width: `${progress}%` }}
                            />
                        )}
                        <Send className="w-4 h-4 relative z-10" />
                        <span className="relative z-10">
                            {isPublishing ? `Publishing ${Math.round(progress)}%` : 'Publish to GetShareAI'}
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
};
