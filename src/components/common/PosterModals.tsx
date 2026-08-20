import React from 'react';
import { X, Download, ShieldAlert, ArrowRight } from 'lucide-react';
import { Event } from '../../types';

interface FullPosterModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
}

export const FullPosterModal: React.FC<FullPosterModalProps> = ({ event, isOpen, onClose }) => {
  if (!isOpen || !event) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = event.posterUrl;
    link.download = `${event.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_poster.jpg`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 rounded-3xl max-w-4xl w-full max-h-[90vh] shadow-2xl border border-slate-800 flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="p-4 bg-slate-900/90 border-b border-blue-900/40 flex items-center justify-between z-10">
          <div>
            <span className="text-[11px] text-cyan-400 font-bold uppercase tracking-wider">{event.sport} Tournament Poster</span>
            <h3 className="text-white font-extrabold text-sm sm:text-base line-clamp-1">{event.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/20"
            >
              <Download className="w-4 h-4 text-cyan-300" /> Download Poster
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-colors cursor-pointer border border-blue-900/40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Poster Image Container */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-950/80">
          <img
            src={event.posterUrl}
            alt={event.title}
            className="max-h-[75vh] w-auto object-contain rounded-xl shadow-2xl border border-blue-900/40"
          />
        </div>
      </div>
    </div>
  );
};

interface PosterRestrictionModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onRegister: (event: Event) => void;
}

export const PosterRestrictionModal: React.FC<PosterRestrictionModalProps> = ({
  event,
  isOpen,
  onClose,
  onRegister,
}) => {
  if (!isOpen || !event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-blue-900/40 text-center space-y-4">
        <div className="w-12 h-12 bg-amber-950/80 text-amber-400 border border-amber-800/60 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-extrabold text-slate-100">Poster Access Restricted</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            You must successfully register for <strong className="text-cyan-300">{event.title}</strong> before you can view and download the official high-resolution event poster.
          </p>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-blue-900/30"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRegister(event);
            }}
            className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-md shadow-blue-500/20"
          >
            <span>Register Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
