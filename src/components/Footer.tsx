import React from 'react';
import { Trophy, ShieldCheck, Heart } from 'lucide-react';
import { useSports } from '../context/SportsContext';

export const Footer: React.FC = React.memo(() => {
  const { analytics } = useSports();

  return (
    <footer className="bg-slate-950 text-slate-300 mt-20 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
                <Trophy className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-lg text-white">Spardha<span className="text-cyan-400">.</span></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Unified digital sports infrastructure empowering Indian Athletes, Tournament Organizers, and Sports Governing Bodies.
            </p>
          </div>

          {/* Quick Metrics */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Live Platform Impact</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex justify-between">
                <span>Registered Athletes:</span>
                <span className="font-semibold text-cyan-300">{analytics.totalAthletes} Active</span>
              </li>
              <li className="flex justify-between">
                <span>Approved Events:</span>
                <span className="font-semibold text-blue-400">{analytics.approvedEvents} Events</span>
              </li>
              <li className="flex justify-between">
                <span>Total Prize Pool:</span>
                <span className="font-semibold text-amber-400">₹{analytics.totalPrizePoolDistributed.toLocaleString('en-IN')}</span>
              </li>
              <li className="flex justify-between">
                <span>Confirmed Registrations:</span>
                <span className="font-semibold text-cyan-400">{analytics.totalRegistrations} Passes Issued</span>
              </li>
            </ul>
          </div>

          {/* Compliance & Verification */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-3">Security & Compliance</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Organizers undergo strict account verification before hosting events. All registrations generate authenticated tickets with reference numbers.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-medium">
              <ShieldCheck className="w-4 h-4 text-cyan-400" /> 100% Verifiable Sports Credentials
            </div>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 Spardha. All Rights Reserved. Built for Indian Sports Ecosystem.</p>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Empowering grassroots sports across 28 States & 8 Union Territories</span>
            <Heart className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400 ml-1" />
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
