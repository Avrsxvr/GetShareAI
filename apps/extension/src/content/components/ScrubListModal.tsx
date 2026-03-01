import React, { useState } from 'react';
import { ShieldAlert, CheckCircle, BrainCircuit, X, Save, Lock, ChevronRight } from 'lucide-react';
export const ScrubListModal = ({
    scrubbedText,
    redactions,
    onConfirm,
    onCancel
}: {
    scrubbedText: string;
    redactions: { match: string, category: string, confidence_score: number }[];
    onConfirm: (scrubbedContent: string) => void;
    onCancel: () => void;
}) => {
    return (
        <div className="fixed inset-0 z-[2147483647] flex items-center justify-center bg-black/60 backdrop-blur-md transition-opacity animate-in fade-in duration-300">
            {/* Main Modal Body */}
            <div className="bg-[#0A0A0A] text-zinc-300 rounded-2xl shadow-2xl overflow-hidden max-w-2xl w-full border border-zinc-800 mx-4 transform transition-all animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="border-b border-zinc-800 p-5 flex items-center justify-between bg-gradient-to-r from-zinc-900 to-[#0A0A0A]">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-500/20 p-2 rounded-lg border border-indigo-500/30">
                            <BrainCircuit className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-lg text-white leading-tight">AI Privacy Filter</h2>
                            <p className="text-xs text-zinc-500">GetShareAI scanned this chat for sensitive data.</p>
                        </div>
                    </div>
                    <button
                        onClick={onCancel}
                        className="text-zinc-500 hover:text-white hover:bg-zinc-800 p-2 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content Area - Scrollable */}
                <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">

                    {/* Privacy Scrubber Card */}
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-inner">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-medium text-white flex items-center gap-2 text-sm">
                                <Lock className="w-4 h-4 text-zinc-400" />
                                AI-Powered Redaction Scan
                            </h3>
                            {redactions.length > 0 ? (
                                <span className="flex items-center text-xs font-medium text-orange-400 bg-orange-400/10 px-2 py-1 rounded-md border border-orange-400/20">
                                    <ShieldAlert className="w-3 h-3 mr-1.5" /> Items Redacted
                                </span>
                            ) : (
                                <span className="flex items-center text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-md border border-emerald-400/20">
                                    <CheckCircle className="w-3 h-3 mr-1.5" /> Clean
                                </span>
                            )}
                        </div>

                        {redactions.length > 0 ? (
                            <div className="space-y-3">
                                <p className="text-xs text-zinc-400 leading-relaxed max-w-lg mb-4">
                                    GetShareAI detected sensitive information in this thread. We have <strong>hidden these values</strong> before committing them to the database.
                                </p>
                                <ul className="space-y-2">
                                    {redactions.map((item, idx) => (
                                        <li key={idx} className="flex items-center bg-zinc-950 p-2.5 rounded-lg border border-zinc-800">
                                            <span className="font-mono text-[10px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded mr-3 border border-red-500/20 uppercase tracking-wider font-bold shrink-0">REDACTED</span>
                                            <div className="flex flex-col flex-1 min-w-0">
                                                <span className="text-xs font-medium text-white line-through opacity-80 decoration-red-500 truncate">{item.match}</span>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="text-[10px] text-zinc-500 font-mono tracking-wider">{item.category}</span>
                                                    <span className={`text-[9px] font-bold px-1 py-0.5 rounded ${item.confidence_score >= 0.9 ? 'bg-red-500/20 text-red-400' :
                                                        item.confidence_score >= 0.6 ? 'bg-orange-500/20 text-orange-400' :
                                                            'bg-yellow-500/20 text-yellow-400'
                                                        }`}>{Math.round(item.confidence_score * 100)}% confidence</span>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <div className="text-xs text-zinc-500 flex items-center mt-2">
                                No sensitive patterns (API keys, emails, phone numbers) were detected in the payload.
                            </div>
                        )}
                    </div>

                    {/* Extracted JSON/Text Display */}
                    <div className="space-y-2">
                        <h3 className="font-medium text-white text-sm px-1">Raw Extracted DOM</h3>
                        <div className="bg-[#050505] rounded-xl border border-zinc-800 shadow-inner overflow-hidden flex flex-col">
                            {/* Mac-like header for code block */}
                            <div className="bg-zinc-900/50 border-b border-zinc-800 px-4 py-2 flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-zinc-700"></div>
                                <span className="ml-2 text-[10px] font-mono text-zinc-500 tracking-widest uppercase">payload.json</span>
                            </div>
                            <div className="p-4 max-h-64 overflow-y-auto custom-scrollbar relative">
                                <pre className="text-xs text-zinc-400 whitespace-pre-wrap font-mono leading-relaxed">
                                    {scrubbedText || 'No text extracted. The content block is empty.'}
                                </pre>
                            </div>
                        </div>
                    </div>

                    <p className="text-[11px] text-center text-zinc-500 italic">
                        By deploying to the refinery, this anonymized context will be processed.
                    </p>
                </div>

                {/* Footer Actions */}
                <div className="border-t border-zinc-800 p-5 bg-zinc-950 flex items-center justify-between">
                    <button
                        onClick={onCancel}
                        className="px-5 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all focus:outline-none focus:ring-2 focus:ring-zinc-700"
                    >
                        Discard
                    </button>

                    <button
                        onClick={() => onConfirm(scrubbedText)}
                        className="group relative px-6 py-2.5 rounded-lg text-sm font-semibold bg-white text-black hover:bg-zinc-200 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] focus:outline-none focus:ring-2 focus:ring-white/50 flex items-center gap-2 overflow-hidden"
                    >
                        <Save className="w-4 h-4" />
                        <span>Commit to Refinery</span>
                        <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </button>
                </div>

            </div>
        </div>
    );
};
