import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';
import { ClubItem, ClubMemberItem } from '../types';
import { ClubLogo } from '../components/ClubLogo';
import { getClubBrand } from '../utils/clubLogos';

export const MyMemberships: React.FC = () => {
  const { user } = useAuth();
  const [clubs, setClubs] = useState<ClubItem[]>([]);
  const [applications, setApplications] = useState<ClubMemberItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [clubList, appList] = await Promise.all([
          dataService.getClubs(),
          dataService.getStudentClubMemberships(user?.email),
        ]);
        setClubs(clubList);
        setApplications(appList);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.email]);

  const activeOrPendingClubs = clubs.filter((c) => c.status !== 'Not Joined');

  return (
    <AppLayout>
      <main className="p-lg md:p-xl max-w-[1300px] w-full mx-auto flex flex-col gap-xl">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface font-semibold m-0">
              My Club Memberships
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant m-0">
              Track active society memberships, pending applications, and followed organizations.
            </p>
          </div>
          <Link
            to="/clubs"
            className="px-md py-sm rounded bg-light-primary text-light-on-primary font-label text-label-md font-semibold no-underline w-fit"
          >
            Explore All Clubs
          </Link>
        </header>

        {loading ? (
          <div className="p-xl text-center text-light-on-surface-variant">Loading your memberships...</div>
        ) : (
          <div className="flex flex-col gap-xl">
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-lg">
              {activeOrPendingClubs.map((club) => {
                const brand = getClubBrand(club);
                return (
                  <Link
                    key={club.id}
                    to={`/clubs/${club.id}`}
                    className="group bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md no-underline transition-all"
                  >
                    <div
                      className={`relative h-32 bg-gradient-to-br ${brand.bannerGradient} flex items-center justify-center border-b border-light-outline-variant`}
                    >
                      <span
                        className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full font-label text-[11px] font-semibold ${
                          club.status === 'Active Member'
                            ? 'bg-success-container text-on-success-container'
                            : club.status === 'Application Sent'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-info-container text-on-info-container'
                        }`}
                      >
                        {club.status}
                      </span>
                      <ClubLogo
                        id={club.id}
                        name={club.name}
                        category={club.category}
                        logoUrl={club.logo_url}
                        size="lg"
                        highlighted
                        className="transition-transform duration-300 ease-out group-hover:scale-105"
                      />
                    </div>
                    <div className="p-md text-center flex flex-col items-center gap-1">
                      <h2 className="font-title text-title-md text-light-on-surface group-hover:text-light-primary font-bold m-0 line-clamp-1 transition-colors">
                        {club.name}
                      </h2>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {club.category} · {club.member_count} members
                      </span>
                    </div>
                  </Link>
                );
              })}
            </section>

            {applications.length > 0 && (
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
                <div className="px-lg py-md border-b border-light-outline-variant bg-light-surface-container-low">
                  <h2 className="font-headline text-headline-sm font-semibold m-0">
                    Submitted Membership Roster Entries
                  </h2>
                </div>
                <div className="divide-y divide-light-outline-variant">
                  {applications.map((app) => {
                    const matchedClub = clubs.find((c) => c.id === app.club_id);
                    const clubName = matchedClub?.name || app.club_id;
                    return (
                      <div key={app.id} className="p-md flex items-center justify-between gap-md">
                        <div className="flex items-center gap-sm min-w-0">
                          <ClubLogo
                            id={app.club_id}
                            name={clubName}
                            category={matchedClub?.category}
                            logoUrl={matchedClub?.logo_url}
                            size="sm"
                            highlighted={false}
                          />
                          <div className="min-w-0">
                            <span className="font-title text-title-md font-semibold block truncate">{clubName}</span>
                            <span className="block font-label text-label-sm text-light-on-surface-variant">
                              {app.role} · {app.requested_date || 'Recently'}
                            </span>
                          </div>
                        </div>
                        <span className="px-sm py-0.5 rounded-full bg-light-surface-container-low font-label text-label-sm shrink-0">
                          {app.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </AppLayout>
  );
};

export default MyMemberships;
