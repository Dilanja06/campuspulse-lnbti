import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CommitteeLayout } from '../../components/CommitteeLayout';
import { useAuth } from '../../context/AuthContext';
import { dataService } from '../../services/dataService';
import { ProposalItem } from '../../types';

/**
 * C1/C6 — Committee dashboard: overview of MY club's proposals by workflow
 * stage. No sign-off actions, no seat impersonation.
 */
const statusStyle = (status: string): string => {
  if (status === 'Approved & Published' || status === 'Approved')
    return 'bg-success-container text-on-success-container';
  if (status === 'Revision Requested') return 'bg-warning-container text-on-warning-container';
  if (status === 'Rejected') return 'bg-light-error-container text-light-on-error-container';
  if (status === 'Higher Authority' || status === 'Pending Review')
    return 'bg-info-container text-on-info-container';
  return 'bg-light-surface-container text-light-on-surface-variant';
};

export const CommitteeDashboard: React.FC = () => {
  const { user } = useAuth();
  const [proposals, setProposals] = useState<ProposalItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const mine = await dataService.getProposalsScoped({
          role: 'committee',
          clubId: user?.club_id,
          clubName: user?.club_name,
        });
        setProposals(mine);
      } catch (err) {
        console.error('Failed to load committee dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
    const unsub = dataService.subscribe(loadData, ['proposals']);
    return () => unsub();
  }, [user?.club_id, user?.club_name]);

  const inReview = proposals.filter((p) => ['Pending Review', 'Higher Authority'].includes(p.status));
  const needsWork = proposals.filter((p) => ['Revision Requested', 'Rejected', 'Draft'].includes(p.status));
  const published = proposals.filter((p) => p.status === 'Approved' || p.status === 'Approved & Published');

  return (
    <CommitteeLayout>
      <main className="flex-1 p-xl max-w-[1280px] w-full mx-auto flex flex-col gap-xl">
        <div className="flex flex-wrap items-end justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Committee Overview
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {user?.club_name || 'Your club'} · {proposals.length} proposal{proposals.length !== 1 ? 's' : ''} on record.
              Submissions go straight to the Lecturer Coordinator — no committee gate.
            </p>
          </div>
          <Link
            to="/committee/actions"
            className="inline-flex items-center justify-center gap-xs px-md py-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change no-underline"
          >
            <span className="font-label text-label-lg whitespace-nowrap">Track Club Proposals</span>
          </Link>
        </div>

        <section aria-label="Club proposal metrics" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg items-stretch">
          {[
            { label: 'In Review', value: inReview.length, tone: inReview.length > 0 ? 'text-on-info-container bg-info-container' : 'text-on-success-container bg-success-container', note: inReview.length > 0 ? 'With reviewers' : 'Queue clear' },
            { label: 'Needs Work', value: needsWork.length, tone: needsWork.length > 0 ? 'text-on-warning-container bg-warning-container' : 'text-on-success-container bg-success-container', note: needsWork.length > 0 ? 'Officer action' : 'All clear' },
            { label: 'Approved / Published', value: published.length, tone: 'text-on-success-container bg-success-container', note: 'Ready or live' },
            { label: 'Total Proposals', value: proposals.length, tone: 'text-light-on-surface-variant bg-light-surface-container', note: user?.club_name || '' },
          ].map((m) => (
            <div key={m.label} className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-lg flex flex-col justify-between gap-sm shadow-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">{m.label}</span>
              <div className="flex items-baseline justify-between gap-sm">
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">{m.value}</span>
                <span className={`font-label text-label-sm px-sm py-xs rounded-full whitespace-nowrap ${m.tone}`}>{m.note}</span>
              </div>
            </div>
          ))}
        </section>

        <section aria-label="Club proposals needing attention" className="flex flex-col gap-md">
          <div className="flex items-center justify-between gap-md">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Needing Officer Attention
            </h2>
            <Link to="/committee/actions" className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap no-underline">
              View All
            </Link>
          </div>

          {loading ? (
            <div className="p-xl text-center text-light-on-surface-variant font-body">Loading club proposals...</div>
          ) : needsWork.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-xl text-center flex flex-col items-center gap-sm">
              <span className="material-symbols-outlined text-[36px] text-success">check_circle</span>
              <span className="font-title text-title-md text-light-on-surface font-semibold">Nothing Needs Work</span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                No drafts, revision requests, or rejections on your club's record.
              </span>
            </div>
          ) : (
            needsWork.slice(0, 5).map((p) => (
              <article key={p.id} className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-lg flex flex-wrap items-center justify-between gap-md shadow-sm">
                <div className="flex flex-col gap-xs">
                  <div className="flex items-center gap-sm">
                    <span className={`inline-flex items-center gap-xs px-sm py-xs rounded-full whitespace-nowrap font-label text-label-sm ${statusStyle(p.status)}`}>
                      {p.status}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">{p.code} · Rev #{p.current_revision || 1}</span>
                  </div>
                  <h3 className="font-title text-title-lg text-light-on-surface font-semibold">{p.title}</h3>
                  {p.comment && (
                    <p className="font-body text-body-md text-light-on-surface-variant m-0">Reviewer note: {p.comment}</p>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      </main>
    </CommitteeLayout>
  );
};

export default CommitteeDashboard;
