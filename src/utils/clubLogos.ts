export interface ClubBrandVisual {
  logoSrc: string | null;
  bannerGradient: string;
  ringColor: string;
  fallbackGradient: string;
  initials: string;
}

interface ClubIdentityInput {
  id?: string;
  name?: string;
  category?: string;
  logo_url?: string;
}

function deriveInitials(name?: string): string {
  const words = (name || 'Club')
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !['of', 'the', 'and', 'university', 'club'].includes(w.toLowerCase()));
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (name || 'CL').slice(0, 2).toUpperCase();
}

/**
 * Resolve bespoke club logo emblem and coordinated card highlight gradient
 * for every LNBTI club (plus graceful monogram fallback for newly chartered clubs).
 */
export function getClubBrand(club: ClubIdentityInput): ClubBrandVisual {
  const key = `${club.id || ''} ${club.name || ''}`.toLowerCase();
  const cat = (club.category || '').toLowerCase();
  const initials = deriveInitials(club.name);

  if (club.logo_url) {
    return {
      logoSrc: club.logo_url,
      bannerGradient: 'from-rose-500/15 via-purple-500/10 to-transparent',
      ringColor: 'ring-light-primary/25',
      fallbackGradient: 'from-rose-600 to-purple-700',
      initials,
    };
  }

  if (key.includes('sport') || key.includes('athlet')) {
    return {
      logoSrc: '/club-logos/sports.svg',
      bannerGradient: 'from-red-500/15 via-amber-500/10 to-transparent',
      ringColor: 'ring-red-500/25',
      fallbackGradient: 'from-red-600 to-rose-700',
      initials,
    };
  }

  if (key.includes('ieee') || key.includes('computing') || key.includes('tech')) {
    return {
      logoSrc: '/club-logos/ieee.svg',
      bannerGradient: 'from-sky-500/15 via-blue-600/10 to-transparent',
      ringColor: 'ring-blue-500/25',
      fallbackGradient: 'from-sky-600 to-blue-800',
      initials,
    };
  }

  if (key.includes('robot') || key.includes('ai') || key.includes('drone')) {
    return {
      logoSrc: '/club-logos/robotics.svg',
      bannerGradient: 'from-violet-500/15 via-indigo-500/10 to-transparent',
      ringColor: 'ring-violet-500/25',
      fallbackGradient: 'from-violet-600 to-indigo-800',
      initials,
    };
  }

  if (key.includes('rotaract') || key.includes('community') || key.includes('leo') || key.includes('welfare')) {
    return {
      logoSrc: '/club-logos/rotaract.svg',
      bannerGradient: 'from-pink-500/15 via-amber-400/10 to-transparent',
      ringColor: 'ring-pink-500/25',
      fallbackGradient: 'from-pink-600 to-rose-800',
      initials,
    };
  }

  if (key.includes('drama') || key.includes('theatre') || key.includes('music') || key.includes('art')) {
    return {
      logoSrc: '/club-logos/drama.svg',
      bannerGradient: 'from-purple-500/15 via-amber-400/10 to-transparent',
      ringColor: 'ring-purple-500/25',
      fallbackGradient: 'from-purple-600 to-fuchsia-800',
      initials,
    };
  }

  if (key.includes('astro') || key.includes('space') || key.includes('science')) {
    return {
      logoSrc: '/club-logos/astronomy.svg',
      bannerGradient: 'from-indigo-500/15 via-sky-500/10 to-transparent',
      ringColor: 'ring-indigo-500/25',
      fallbackGradient: 'from-indigo-700 to-slate-900',
      initials,
    };
  }

  // Category-based theme fallback for custom clubs created by Admin
  if (cat.includes('sport')) {
    return {
      logoSrc: '/club-logos/sports.svg',
      bannerGradient: 'from-red-500/15 via-amber-500/10 to-transparent',
      ringColor: 'ring-red-500/25',
      fallbackGradient: 'from-red-600 to-rose-700',
      initials,
    };
  }
  if (cat.includes('tech')) {
    return {
      logoSrc: '/club-logos/ieee.svg',
      bannerGradient: 'from-sky-500/15 via-blue-600/10 to-transparent',
      ringColor: 'ring-blue-500/25',
      fallbackGradient: 'from-sky-600 to-blue-800',
      initials,
    };
  }
  if (cat.includes('cultur')) {
    return {
      logoSrc: '/club-logos/drama.svg',
      bannerGradient: 'from-purple-500/15 via-amber-400/10 to-transparent',
      ringColor: 'ring-purple-500/25',
      fallbackGradient: 'from-purple-600 to-fuchsia-800',
      initials,
    };
  }
  if (cat.includes('communit')) {
    return {
      logoSrc: '/club-logos/rotaract.svg',
      bannerGradient: 'from-pink-500/15 via-amber-400/10 to-transparent',
      ringColor: 'ring-pink-500/25',
      fallbackGradient: 'from-pink-600 to-rose-800',
      initials,
    };
  }

  return {
    logoSrc: null,
    bannerGradient: 'from-indigo-500/15 via-purple-500/10 to-transparent',
    ringColor: 'ring-indigo-500/25',
    fallbackGradient: 'from-indigo-600 to-purple-700',
    initials,
  };
}
