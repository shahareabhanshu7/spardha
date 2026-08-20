import React from 'react';
import { X, Trophy, Medal, Award, CheckCircle } from 'lucide-react';
import { EventResult } from '../../types';

interface ResultModalProps {
  result: EventResult | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({ result, isOpen, onClose }) => {
  if (!isOpen || !result) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-blue-900/40 overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 text-white flex items-center justify-between border-b border-blue-900/40">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-bold text-sm sm:text-base">Official Tournament Results</h3>
              <p className="text-xs text-slate-400">{result.eventTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Summary */}
          <div className="p-3.5 bg-amber-950/40 border border-amber-900/50 rounded-xl text-xs text-amber-300 leading-relaxed">
            <p className="font-semibold text-amber-200 mb-1">Tournament Summary:</p>
            {result.summary}
          </div>

          {/* Winners Podium */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Winners & Medalists</h4>
            <div className="space-y-3">
              {result.winners.map((winner) => {
                const isGold = winner.position === 1;
                const isSilver = winner.position === 2;
                const isBronze = winner.position === 3;

                return (
                  <div
                    key={winner.position}
                    className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                      isGold
                        ? 'bg-amber-950/30 border-amber-500/50 shadow-xs'
                        : isSilver
                        ? 'bg-slate-950 border-slate-700'
                        : 'bg-amber-950/20 border-amber-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-white ${
                          isGold
                            ? 'bg-amber-500 shadow-md shadow-amber-500/30'
                            : isSilver
                            ? 'bg-slate-600'
                            : 'bg-amber-800'
                        }`}
                      >
                        {winner.position === 1 ? <Trophy className="w-4 h-4 text-amber-950" /> : winner.position}
                      </div>

                      <div>
                        <p className="text-xs font-black text-slate-100">{winner.athleteName}</p>
                        <p className="text-[11px] text-slate-400">
                          {winner.category} • <span className="font-semibold text-slate-300">{winner.scoreOrTime}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-extrabold text-emerald-400">
                        ₹{winner.prizeAmount.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] text-slate-500 block">Cash Prize</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {result.rulebookNotes && (
            <p className="text-[11px] text-slate-400 italic border-t border-slate-800 pt-3">
              * {result.rulebookNotes}
            </p>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950 border-t border-blue-900/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md shadow-blue-500/20"
          >
            Close Leaderboard
          </button>
        </div>

      </div>
    </div>
  );
};
