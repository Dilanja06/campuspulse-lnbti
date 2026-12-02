import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';
import { WorkspaceSidebarShell, SidebarNavItem } from './WorkspaceSidebarShell';

export const AuthoritySidebar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState<number>(0);

  useEffect(() => {
    let active = true;
    const fetchCount = async () => {
      const proposals = await dataService.getProposals();
      if (!active) return;
      const count = proposals.filter(
        (p) =>
          p.status === 'Higher Authority' ||
          (p.stage === 3 &&
            p.status !== 'Revision Requested' &&
            p.status !== 'Rejected' &&
            p.status !== 'Approved' &&
            p.status !== 'Approved & Published')
      ).length;
      setPendingCount(count);
    };
    fetchCount();
    const unsub = dataService.subscribe(fetchCount, ['proposals']);
    return () => {
      active = false;
      unsub();
    };
  }, [location.pathname]);

  const navItems: SidebarNavItem[] = [
    { label: 'Dashboard', to: '/authority', icon: 'dashboard', exact: true },
    { label: 'Approval Stages', to: '/authority/stages', icon: 'verified_user', badge: pendingCount },
    { label: 'Decision History', to: '/authority/history', icon: 'history' },
  ];

  return (
    <WorkspaceSidebarShell
      workspaceLabel="University Authority"
      ariaLabel="Higher university authority workspace"
      navAriaLabel="Higher university authority workspace"
      navItems={navItems}
      footerTitle="Higher University Authority"
      footerCode={user?.staff_id || 'AUTH/DSA/001'}
    />
  );
};

export default AuthoritySidebar;
