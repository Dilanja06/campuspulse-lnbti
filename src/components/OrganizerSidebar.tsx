import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';
import { WorkspaceSidebarShell, SidebarNavItem } from './WorkspaceSidebarShell';

export const OrganizerSidebar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [pendingProposalsCount, setPendingProposalsCount] = useState(0);
  const [pendingRegistrationsCount, setPendingRegistrationsCount] = useState(0);
  const [pendingRefundsCount, setPendingRefundsCount] = useState(0);
  const [pendingMembersCount, setPendingMembersCount] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchCounts = async () => {
      try {
        const [proposals, registrations, refunds, members] = await Promise.all([
          dataService.getProposals(),
          dataService.getRegistrations(),
          dataService.getRefundRequests(),
          dataService.getClubMembers(user?.club_id || 'club-sports'),
        ]);
        if (!active) return;
        const actionableProposals = proposals.filter(
          (p) =>
            p.status === 'Revision Requested' ||
            p.status === 'Approved' ||
            p.status === 'Higher Authority' ||
            p.status === 'In Review' ||
            p.status === 'Committee Review' ||
            p.status === 'Pending Review'
        ).length;
        setPendingProposalsCount(actionableProposals);

        setPendingRegistrationsCount(registrations.filter((r) => r.status === 'pending').length);
        setPendingRefundsCount(
          refunds.filter((r) => r.status === 'Requested' || r.status === 'Under Review').length
        );
        setPendingMembersCount(members.filter((m) => m.status === 'Pending').length);
      } catch (err) {
        console.warn('Sidebar counts error:', err);
      }
    };
    fetchCounts();
    const unsub = dataService.subscribe(fetchCounts, ['proposals', 'registrations', 'finance', 'clubs']);
    return () => {
      active = false;
      unsub();
    };
  }, [location.pathname, user?.club_id]);

  const navItems: SidebarNavItem[] = [
    { label: 'Dashboard', to: '/organizer', icon: 'dashboard', exact: true },
    { label: 'Proposals', to: '/organizer/proposals', icon: 'description', badge: pendingProposalsCount || undefined },
    { label: 'Events', to: '/organizer/events', icon: 'event' },
    { label: 'Registrations', to: '/organizer/registrations', icon: 'how_to_reg', badge: pendingRegistrationsCount || undefined },
    { label: 'QR Attendance', to: '/organizer/attendance', icon: 'qr_code_scanner' },
    { label: 'Refunds & Finance', to: '/organizer/refunds', icon: 'payments', badge: pendingRefundsCount || undefined },
    { label: 'Club & Members', to: '/organizer/members', icon: 'groups', badge: pendingMembersCount || undefined },
  ];

  return (
    <WorkspaceSidebarShell
      workspaceLabel={user?.club_name || 'Club Organizer'}
      ariaLabel="Organizer navigation sidebar"
      navAriaLabel="Club organizer workspace"
      navItems={navItems}
      footerTitle="Authorized Organizer"
      footerCode={user?.student_id || user?.email || 'Officer ID'}
    />
  );
};

export default OrganizerSidebar;
