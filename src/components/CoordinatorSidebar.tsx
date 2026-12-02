import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';
import { WorkspaceSidebarShell, SidebarNavItem } from './WorkspaceSidebarShell';

export const CoordinatorSidebar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [pendingReviewCount, setPendingReviewCount] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchCounts = async () => {
      try {
        const proposals = await dataService.getProposals();
        if (!active) return;
        const pending = proposals.filter(
          (p) =>
            p.status === 'Pending Review' ||
            (p.stage === 2 &&
              p.status !== 'Revision Requested' &&
              p.status !== 'Rejected' &&
              p.status !== 'Higher Authority' &&
              p.status !== 'Endorsed' &&
              p.status !== 'Approved' &&
              p.status !== 'Approved & Published')
        ).length;
        setPendingReviewCount(pending);
      } catch (err) {
        console.warn('CoordinatorSidebar count error:', err);
      }
    };
    fetchCounts();
    const unsub = dataService.subscribe(fetchCounts, ['proposals', 'admin']);
    return () => {
      active = false;
      unsub();
    };
  }, [location.pathname]);

  const navItems: SidebarNavItem[] = [
    { label: 'Dashboard', to: '/coordinator', icon: 'dashboard', exact: true },
    { label: 'Review Queue', to: '/coordinator/proposals', icon: 'rate_review', badge: pendingReviewCount },
    { label: 'Assigned Clubs', to: '/coordinator/clubs', icon: 'diversity_3' },
  ];

  return (
    <WorkspaceSidebarShell
      workspaceLabel="Lecturer Coordinator"
      ariaLabel="Coordinator navigation sidebar"
      navAriaLabel="Lecturer coordinator workspace"
      navItems={navItems}
      footerTitle="Assigned Coordinator"
      footerCode={user?.staff_id || 'STAFF/ENG/0042'}
    />
  );
};

export default CoordinatorSidebar;
