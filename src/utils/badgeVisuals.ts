import { BadgeItem } from '../types';

export interface BadgeVisual {
  src: string;
  accentBar: string;
  tierLabel: string;
  materialLabel: string;
  fallbackIcon: string;
}

type BadgeIdentityInput = Pick<BadgeItem, 'name' | 'club' | 'type'> & {
  icon?: string;
};

/**
 * Resolve bespoke metallic/enamel medallion artwork and restrained card accent
 * for every student badge & co-curricular credential.
 */
export function getBadgeVisual(badge: BadgeIdentityInput): BadgeVisual {
  const name = (badge.name || '').toLowerCase();
  const club = (badge.club || '').toLowerCase();
  const icon = (badge.icon || '').toLowerCase();
  const key = `${name} ${club} ${icon}`;

  // Auto-minted verified QR check-in attendance shields
  if (name.includes('verified participant') || icon === 'verified') {
    return {
      src: '/badges/verified-participant.svg',
      accentBar: 'bg-[#D9232D]',
      tierLabel: 'Verified Attendance',
      materialLabel: 'LNBTI Crimson & Platinum Shield',
      fallbackIcon: 'verified',
    };
  }

  // Competitive honors, hackathons, finalists, winners
  if (
    key.includes('hackathon') ||
    key.includes('finalist') ||
    key.includes('winner') ||
    key.includes('champion') ||
    key.includes('trophy') ||
    key.includes('ctf') ||
    key.includes('emoji_events')
  ) {
    return {
      src: '/badges/hackathon-finalist.svg',
      accentBar: 'bg-[#D97706]',
      tierLabel: 'Competition Honor',
      materialLabel: 'Gold & Obsidian Enamel',
      fallbackIcon: 'emoji_events',
    };
  }

  // Athletics, sports council, inter-faculty competitions
  if (
    key.includes('sport') ||
    key.includes('athlet') ||
    key.includes('inter-faculty') ||
    key.includes('varsity') ||
    key.includes('fitness') ||
    key.includes('directions_run')
  ) {
    return {
      src: '/badges/athletic-honor.svg',
      accentBar: 'bg-[#D9232D]',
      tierLabel: 'Athletic Citation',
      materialLabel: 'Championship Gold & Crimson Ribbon',
      fallbackIcon: 'military_tech',
    };
  }

  // Community service, Leo, Rotaract, outreach & volunteering
  if (
    key.includes('leo') ||
    key.includes('rotaract') ||
    key.includes('service') ||
    key.includes('volunteer') ||
    key.includes('community') ||
    key.includes('welfare') ||
    key.includes('outreach')
  ) {
    return {
      src: '/badges/community-service.svg',
      accentBar: 'bg-[#BE185D]',
      tierLabel: 'Service Distinction',
      materialLabel: 'Rose Gold & Burgundy Rosette',
      fallbackIcon: 'volunteer_activism',
    };
  }

  // Cultural, drama, music, arts, debate, astronomy, research & academic honors
  if (
    key.includes('drama') ||
    key.includes('cultur') ||
    key.includes('theatre') ||
    key.includes('music') ||
    key.includes('art') ||
    key.includes('debate') ||
    key.includes('astro') ||
    key.includes('academic') ||
    key.includes('research') ||
    key.includes('scholar') ||
    key.includes('literar')
  ) {
    return {
      src: '/badges/cultural-academic.svg',
      accentBar: 'bg-[#7E22CE]',
      tierLabel: badge.type === 'Membership' ? 'Society Charter' : 'Cultural & Academic Honor',
      materialLabel: 'Royal Purple & Antique Gold',
      fallbackIcon: 'workspace_premium',
    };
  }

  // IEEE, computing, robotics, AI & engineering societies
  if (
    key.includes('ieee') ||
    key.includes('tech') ||
    key.includes('comput') ||
    key.includes('robot') ||
    key.includes('ai ') ||
    key.includes('cyber') ||
    key.includes('engineer') ||
    key.includes('developer') ||
    key.includes('code')
  ) {
    return {
      src: '/badges/tech-member.svg',
      accentBar: 'bg-[#1D4ED8]',
      tierLabel: badge.type === 'Membership' ? 'Society Charter' : 'Technical Credential',
      materialLabel: 'Brushed Silver & Cobalt Enamel',
      fallbackIcon: 'bolt',
    };
  }

  // Default fallback by badge type
  if (badge.type === 'Membership') {
    return {
      src: '/badges/tech-member.svg',
      accentBar: 'bg-[#1D4ED8]',
      tierLabel: 'Society Charter',
      materialLabel: 'Brushed Silver & Cobalt Enamel',
      fallbackIcon: 'workspace_premium',
    };
  }

  return {
    src: '/badges/verified-participant.svg',
    accentBar: 'bg-[#D9232D]',
    tierLabel: 'Verified Credential',
    materialLabel: 'LNBTI Crimson & Platinum Shield',
    fallbackIcon: 'verified',
  };
}
