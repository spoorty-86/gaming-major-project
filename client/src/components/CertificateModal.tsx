import React from 'react';
import { Award, Printer, X } from 'lucide-react';
import type { CertificateItem } from '../types';

interface CertificateModalProps {
  certificate: CertificateItem | null;
  playerName: string;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  playerName,
  onClose,
}) => {
  if (!certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="relative w-full max-w-2xl rounded-2xl border-2 border-amber-400/60 bg-gradient-to-br from-[#0b1224] via-[#070b18] to-[#130d24] p-8 text-center shadow-[0_0_60px_rgba(245,158,11,0.28)]">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:text-white cursor-pointer print:hidden"
          aria-label="Close certificate"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-amber-400/60 bg-amber-500/15 text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.35)]">
          <Award className="h-8 w-8" />
        </div>

        <p className="font-display text-xs font-bold uppercase tracking-[0.3em] text-amber-300">
          Code2Learn Official Achievement
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl font-black text-white">
          {certificate.title.toUpperCase()}
        </h2>

        <p className="mt-6 text-sm uppercase tracking-widest text-slate-400">Presented To</p>
        <p className="mt-1 font-display text-3xl font-black text-cyan-300 neon-text-cyan">{playerName}</p>

        <p className="mt-5 text-base text-slate-300 max-w-lg mx-auto leading-relaxed">
          For completing all required lessons, video explanations, 45 gaming challenges, 6 coding problems, and passing
          all 3 difficulty assessments with an average score of{' '}
          <strong className="text-white">{certificate.avg_assessment_score}%</strong>.
        </p>

        <div className="mt-6 flex items-center justify-center gap-8 border-t border-slate-800 pt-5 text-xs text-slate-400">
          <div>
            <p className="uppercase tracking-wider text-slate-500">Total XP</p>
            <p className="font-display font-bold text-cyan-300">{certificate.xp_at_issue} XP</p>
          </div>
          <div>
            <p className="uppercase tracking-wider text-slate-500">Issued On</p>
            <p className="font-display font-bold text-slate-200">
              {certificate.issued_at ? new Date(certificate.issued_at).toLocaleDateString() : 'Today'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-3 print:hidden">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/20 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-amber-200 hover:bg-amber-500/30 transition cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Download / Print Certificate
          </button>
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-slate-200 hover:bg-slate-700 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
