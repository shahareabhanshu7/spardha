import React, { useState } from 'react';
import { X, Trophy, Award, CheckCircle2 } from 'lucide-react';
import { Event, WinnerItem } from '../../types';
import { useSports } from '../../context/SportsContext';
import { useAuth } from '../../context/AuthContext';

interface PublishResultModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PublishResultModal: React.FC<PublishResultModalProps> = ({
  event,
  isOpen,
  onClose,
}) => {
  const { currentUser } = useAuth();
  const { publishEventResult } = useSports();

  const [summary, setSummary] = useState('');
  const [firstWinner, setFirstWinner] = useState('');
  const [firstScore, setFirstScore] = useState('');
  const [firstPrize, setFirstPrize] = useState(event ? Math.round(event.prizePool * 0.5) : 50000);

  const [secondWinner, setSecondWinner] = useState('');
  const [secondScore, setSecondScore] = useState('');
  const [secondPrize, setSecondPrize] = useState(event ? Math.round(event.prizePool * 0.3) : 30000);

  const [thirdWinner, setThirdWinner] = useState('');
  const [thirdScore, setThirdScore] = useState('');
  const [thirdPrize, setThirdPrize] = useState(event ? Math.round(event.prizePool * 0.2) : 20000);

  if (!isOpen || !event) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const winners: WinnerItem[] = [
      {
        position: 1,
        athleteName: firstWinner || 'Gold Medal Winner',
        scoreOrTime: firstScore || 'Winner',
        category: 'Open Category',
        prizeAmount: Number(firstPrize),
      },
      {
        position: 2,
        athleteName: secondWinner || 'Silver Medal Winner',
        scoreOrTime: secondScore || 'Runner Up',
        category: 'Open Category',
        prizeAmount: Number(secondPrize),
      },
      {
        position: 3,
        athleteName: thirdWinner || 'Bronze Medal Winner',
        scoreOrTime: thirdScore || '3rd Place',
        category: 'Open Category',
        prizeAmount: Number(thirdPrize),
      },
    ];

    publishEventResult({
      eventId: event.id,
      eventTitle: event.title,
      organizerId: currentUser.id,
      winners,
      summary: summary || `Official standings published for ${event.title}. Total Prize Pool ₹${event.prizePool} distributed to winners.`,
      rulebookNotes: 'Results verified by Chief Referee & Tournament Committee.',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 rounded-2xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-blue-900/40 overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-blue-900/40 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-bold text-sm sm:text-base text-white">Publish Official Tournament Results</h3>
              <p className="text-xs text-cyan-300">{event.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden flex-1 relative">
          
          <div className="overflow-y-auto p-6 space-y-4 text-xs text-slate-300 pb-24">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Tournament Summary & Commentary</label>
              <textarea
                rows={2}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="e.g. High intensity championship final between top seeds..."
                className="w-full px-3 py-2 bg-slate-950 border border-blue-900/50 rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400 focus:outline-hidden"
              />
            </div>

            {/* 1st Place Gold */}
            <div className="p-3.5 bg-amber-950/40 border border-amber-500/40 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-amber-300 font-extrabold">
                <Trophy className="w-4 h-4 text-amber-400" /> 1st Place (Gold Medal Champion)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Winner Name / Team"
                  value={firstWinner}
                  onChange={(e) => setFirstWinner(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-950 border border-amber-500/30 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-hidden"
                />
                <input
                  type="text"
                  placeholder="Score / Time / Sets"
                  value={firstScore}
                  onChange={(e) => setFirstScore(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-950 border border-amber-500/30 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-hidden"
                />
                <input
                  type="number"
                  placeholder="Prize (INR)"
                  value={firstPrize}
                  onChange={(e) => setFirstPrize(Number(e.target.value))}
                  className="px-2.5 py-1.5 bg-slate-950 border border-amber-500/30 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-hidden"
                />
              </div>
            </div>

            {/* 2nd Place Silver */}
            <div className="p-3.5 bg-slate-950 border border-slate-700/60 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-slate-200 font-extrabold">
                <Award className="w-4 h-4 text-slate-400" /> 2nd Place (Silver Medal Runner Up)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Runner Up Name"
                  value={secondWinner}
                  onChange={(e) => setSecondWinner(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-hidden"
                />
                <input
                  type="text"
                  placeholder="Score / Time"
                  value={secondScore}
                  onChange={(e) => setSecondScore(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-hidden"
                />
                <input
                  type="number"
                  placeholder="Prize (INR)"
                  value={secondPrize}
                  onChange={(e) => setSecondPrize(Number(e.target.value))}
                  className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-hidden"
                />
              </div>
            </div>

            {/* 3rd Place Bronze */}
            <div className="p-3.5 bg-amber-950/20 border border-amber-800/40 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-extrabold">
                <Award className="w-4 h-4 text-amber-500" /> 3rd Place (Bronze Medal)
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="3rd Place Name"
                  value={thirdWinner}
                  onChange={(e) => setThirdWinner(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-950 border border-amber-900/50 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-hidden"
                />
                <input
                  type="text"
                  placeholder="Score / Time"
                  value={thirdScore}
                  onChange={(e) => setThirdScore(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-950 border border-amber-900/50 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-hidden"
                />
                <input
                  type="number"
                  placeholder="Prize (INR)"
                  value={thirdPrize}
                  onChange={(e) => setThirdPrize(Number(e.target.value))}
                  className="px-2.5 py-1.5 bg-slate-950 border border-amber-900/50 rounded text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-4 bg-slate-950 border-t border-blue-900/40 flex items-center justify-end gap-3 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.3)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 text-slate-300 hover:bg-slate-700 border border-blue-900/30 transition-colors rounded-xl text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-200" /> Publish Leaderboard to Athletes
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
