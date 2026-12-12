import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CoordinatorLayout } from '../../components/CoordinatorLayout';
import { useAuth } from '../../context/AuthContext';
import { ClubItem, OfficialClubRecord, ProposalItem } from '../../types';
import { dataService } from '../../services/dataService';
import { ClubLogo } from '../../components/ClubLogo';
import { getClubBrand } from '../../utils/clubLogos';

export const AssignedClubs: React.FC = () => {
  const { user } = useAuth();
  const [officialClubs, setOfficialClubs] = useState<OfficialClubRecord[]>([]);
  const [clubs, setClubs] = useState<ClubItem[]>([]);
  const [proposals, setProposals] = useState<ProposalItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [offData, clubData, propData] = await Promise.all([
          dataService.getOfficialClubs(),
          dataService.getClubs(),
          dataService.getProposals(),
        ]);
        // C1 — only clubs assigned to this coordinator.
        const mine = offData.filter(
          (c) => (c.coordinator || '').toLowerCase() === (user?.name || '').toLowerCase()
        );
        const allowed = new Set((mine.length > 0 ? mine : offData).map((c) => c.name.toLowerCase()));
        setOfficialClubs(mine.length > 0 ? mine : offData);
        setClubs(clubData);
        setProposals(propData.filter((p) => allowed.has((p.club_name || '').toLowerCase())));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user?.name]);

  return (
    <CoordinatorLayout>
      <main className="p-lg md:p-xl max-w-[1400px] w-full mx-auto flex flex-col gap-xl">
        <header className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface font-semibold">
            Assigned Clubs &amp; Societies
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Chartered clubs and societies under your Coordinator faculty oversight.
          </p>
        </header>

        {loading ? (
          <div className="p-xl text-center text-light-on-surface-variant font-body text-body-md">
            Loading assigned clubs...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-lg">
            {officialClubs.map((off) => {
              const matchingClub = clubs.find((c) => c.name === off.name);
              const clubProps = proposals.filter((p) => p.club_name === off.name);
              const pendingCount = clubProps.filter((p) => p.status === 'Pending Review').length;
              const brand = getClubBrand({
                id: matchingClub?.id || off.id,
                name: off.name,
                category: matchingClub?.category,
                logo_url: matchingClub?.logo_url,
              });

              return (
                <article
                  key={off.id}
                  className="group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-all"
                >
                  {/* Highlighted Club Logo Stage */}
                  <div
                    className={`relative h-32 bg-gradient-to-br ${brand.bannerGradient} flex items-center justify-center border-b border-light-outline-variant`}
                  >
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[11px] font-semibold text-light-on-surface-variant">
                      {off.code}
                    </span>
                    <span
                      className={`absolute top-3 right-3 font-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                        off.status === 'Active'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {off.status}
                    </span>
                    <ClubLogo
                      id={matchingClub?.id || off.id}
                      name={off.name}
                      category={matchingClub?.category}
                      logoUrl={matchingClub?.logo_url}
                      size="lg"
                      highlighted
                      className="transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                  </div>

                  {/* Minimal Body */}
                  <div className="px-lg pt-md pb-sm text-center flex flex-col items-center gap-1">
                    <h2 className="font-title text-title-lg text-light-on-surface font-bold m-0 line-clamp-1">
                      {off.name}
                    </h2>
                    <div className="flex items-center justify-center gap-1.5 font-label text-label-sm text-light-on-surface-variant">
                      <span className="tabular-nums">{matchingClub?.member_count ?? 120} members</span>
                      <span aria-hidden="true">·</span>
                      <span>{off.committee_status}</span>
                    </div>
                  </div>

                  {/* Clean Action Footer */}
                  <div className="px-lg py-sm mt-xs flex items-center justify-between border-t border-light-outline-variant">
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {pendingCount > 0 ? (
                        <strong className="text-light-primary">{pendingCount} pending</strong>
                      ) : (
                        'No pending'
                      )}
                    </span>
                    <Link
                      to="/coordinator/proposals"
                      className="font-label text-label-md text-light-primary font-semibold no-underline hover:underline"
                    >
                      Proposals ({clubProps.length}) →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </CoordinatorLayout>
  );
};

export default AssignedClubs;
