import React from 'react';
import { Loader2, ArrowUpRight, Cpu } from 'lucide-react';

export const FloatingPill = ({
    onForkClick,
    isProcessing,
    progress = 0
}: {
    onForkClick: () => void;
    isProcessing: boolean;
    progress?: number;
}) => {
    return (
        <button
            onClick={onForkClick}
            disabled={isProcessing}
            className={`
                fixed bottom-6 right-6 z-[2147483646] 
                flex items-center gap-2.5 px-6 py-3.5 
                bg-[#0A0A0A] text-zinc-300 
                rounded-full border border-zinc-800
                transition-all duration-300 ease-in-out
                hover:border-zinc-500 hover:text-white hover:shadow-[0_0_30px_rgba(255,255,255,0.1)]
                hover:scale-105 active:scale-95
                disabled:opacity-90 disabled:hover:scale-100 disabled:cursor-not-allowed
                backdrop-blur-xl bg-opacity-80 overflow-hidden group
                ${isProcessing ? 'ring-2 ring-indigo-500/30' : 'shadow-2xl'}
            `}
            title="Refine Conversation"
        >
            {/* Completion Bar Background */}
            {isProcessing && (
                <div
                    className="absolute inset-0 bg-indigo-500/10 transition-all duration-500 ease-out z-0"
                    style={{ width: `${progress}%` }}
                />
            )}

            <div className={`relative z-10 p-1 rounded-full ${isProcessing ? 'bg-indigo-500/20' : 'bg-zinc-800 group-hover:bg-zinc-700'} transition-colors`}>
                {isProcessing ? (
                    <Cpu className="w-4 h-4 text-indigo-400 animate-pulse" />
                ) : (
                    <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-white" />
                )}
            </div>

            <div className="relative z-10 flex items-center gap-2">
                <span className="font-semibold text-sm tracking-wide">
                    {isProcessing ? 'Refining Logic...' : 'Refine Chat'}
                </span>
                {isProcessing && (
                    <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20 tabular-nums">
                        {Math.round(progress)}%
                    </span>
                )}
            </div>
        </button>
    );
};
