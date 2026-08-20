import React from 'react';
import { X, FileText, Download, Shield, CheckCircle, BookOpen, AlertTriangle } from 'lucide-react';
import { Event } from '../../types';

interface RulebookViewerProps {
  event: Event;
  isOpen: boolean;
  onClose: () => void;
}

export const RulebookViewer: React.FC<RulebookViewerProps> = ({ event, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-blue-900/40 overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 text-white flex items-center justify-between border-b border-blue-900/40">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-950 border border-blue-900/60 rounded-lg">
              <BookOpen className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">Official Rulebook & Tournament Protocols</h3>
              <p className="text-xs text-blue-200">{event.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Document Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-200">
          
          {/* Document Banner */}
          <div className="p-4 bg-slate-950 border border-blue-900/40 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-cyan-400" />
              <div>
                <p className="text-xs font-bold text-slate-100">Document Reference: SPD-DOC-{event.id.toUpperCase()}-2026.pdf</p>
                <p className="text-[11px] text-slate-400">Issued by {event.organizerName} • Verified Rulebook</p>
              </div>
            </div>
            <button
              onClick={() => alert(`Simulating PDF Download for ${event.title} Rulebook!`)}
              className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-blue-500/20"
            >
              <Download className="w-3.5 h-3.5" /> Download PDF
            </button>
          </div>

          {/* Rules Sections */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-cyan-400" /> Tournament Rules & Directives
            </h4>
            <div className="space-y-3">
              {event.rules && event.rules.length > 0 ? (
                event.rules.map((rule, idx) => (
                  <div key={rule.id || idx} className="p-3 bg-slate-950 border border-blue-900/40 rounded-xl flex gap-3">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <span className="text-xs font-bold text-cyan-300 mr-2">[{rule.category}]</span>
                      <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{rule.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">Standard national federation sports rules apply for {event.sport}.</p>
              )}
            </div>
          </div>

          {/* Event Schedule */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Day Schedule & Timings</h4>
            <div className="border border-blue-900/40 rounded-xl overflow-hidden text-xs">
              {event.schedule && event.schedule.length > 0 ? (
                event.schedule.map((item, idx) => (
                  <div key={idx} className={`p-3 flex items-center justify-between ${idx % 2 === 0 ? 'bg-slate-950' : 'bg-slate-900'}`}>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-cyan-400 min-w-20">{item.time}</span>
                      <span className="font-medium text-slate-200">{item.activity}</span>
                    </div>
                    {item.venueSection && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 bg-blue-950 border border-blue-805 text-cyan-300 rounded">
                        {item.venueSection}
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <p className="p-3 text-slate-400 text-center">Schedule will be broadcast 24 hours prior to tournament kickoff.</p>
              )}
            </div>
          </div>

          {/* Disqualification & Code of Conduct */}
          <div className="p-4 bg-amber-950/60 border border-amber-900/60 rounded-xl text-xs text-amber-300 space-y-1">
            <p className="font-bold flex items-center gap-1.5 text-amber-400">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Disqualification & Fair Play Warning
            </p>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Athletes failing to present original ID verification at registration desk, or violating sportsmanship conduct will be disqualified without entry fee refund. Referee decisions are final.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-950 border-t border-blue-900/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold cursor-pointer border border-blue-900/30"
          >
            Close Document
          </button>
        </div>

      </div>
    </div>
  );
};
