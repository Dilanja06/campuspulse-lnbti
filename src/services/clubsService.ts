import { supabase } from '../supabaseClient';
import { ClubItem, ClubMemberItem, BadgeItem, ClubPostItem } from '../types';
import { ensureSupabase, recordDbResult, emitChange, cachedRead } from './core';
import { adminService } from './adminService';

export const clubsService = {
  // --- CLUBS & MEMBERSHIPS ---
  async getClubs(): Promise<ClubItem[]> {
    if (!ensureSupabase('getClubs')) return [];
    return cachedRead('clubs:all', ['clubs'], async () => {
      try {
        const { data, error } = await supabase.from('clubs').select('*');
        if (recordDbResult(error, 'getClubs') && data) {
          return data as ClubItem[];
        }
      } catch (e) {
        recordDbResult(e, 'getClubs exception');
      }
      return [];
    });
  },

  async getClubById(id: string): Promise<ClubItem | null> {
    if (!ensureSupabase('getClubById')) return null;
    try {
      const { data, error } = await supabase.from('clubs').select('*').eq('id', id).maybeSingle();
      if (recordDbResult(error, 'getClubById') && data) {
        return data as ClubItem;
      }
    } catch (e) {
      recordDbResult(e, 'getClubById exception');
    }
    return null;
  },

  async joinClub(
    club: ClubItem,
    user: { id: string; name: string; email: string; studentId?: string; faculty?: string }
  ): Promise<boolean> {
    if (!ensureSupabase('joinClub')) return false;

    const memberReq: ClubMemberItem = {
      id: `mem-${Date.now()}`,
      student_id: user.studentId || 'UG/2024/NEW',
      name: user.name,
      email: user.email,
      faculty: user.faculty || 'Faculty of Computing',
      role: 'General Member',
      club_id: club.id,
      status: 'Pending',
      requested_date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };

    try {
      const { error } = await supabase
        .from('club_members')
        .insert([{ ...memberReq, user_id: user.id }]);
      const ok = recordDbResult(error, 'joinClub');
      if (ok) {
        await adminService.notifyRoles(
          ['organizer'],
          {
            title: `New Club Request: ${user.name}`,
            description: `Applied to join ${club.name} (${memberReq.student_id}).`,
            type: 'info',
            icon: 'group_add',
            link: '/organizer/members',
          },
          { clubId: club.id, clubName: club.name }
        );
        emitChange('clubs');
      }
      return ok;
    } catch (e) {
      recordDbResult(e, 'joinClub exception');
      return false;
    }
  },

  async updateClubContent(clubId: string, description: string): Promise<boolean> {
    if (!ensureSupabase('updateClubContent')) return false;
    try {
      const { error } = await supabase.from('clubs').update({ description }).eq('id', clubId);
      const ok = recordDbResult(error, 'updateClubContent');
      if (ok) emitChange('clubs');
      return ok;
    } catch (e) {
      recordDbResult(e, 'updateClubContent exception');
      return false;
    }
  },

  async getClubMembers(clubId: string = 'club-sports'): Promise<ClubMemberItem[]> {
    if (!ensureSupabase('getClubMembers')) return [];
    return cachedRead(`clubs:members:${clubId}`, ['clubs'], async () => {
      try {
        const { data, error } = await supabase
          .from('club_members')
          .select('*')
          .eq('club_id', clubId);
        if (recordDbResult(error, 'getClubMembers') && data) {
          return data as ClubMemberItem[];
        }
      } catch (e) {
        recordDbResult(e, 'getClubMembers exception');
      }
      return [];
    });
  },

  async getStudentClubMemberships(email?: string): Promise<ClubMemberItem[]> {
    if (!ensureSupabase('getStudentClubMemberships')) return [];
    try {
      const query = supabase.from('club_members').select('*');
      const { data, error } = email ? await query.eq('email', email) : await query;
      if (recordDbResult(error, 'getStudentClubMemberships') && data) {
        return data as ClubMemberItem[];
      }
    } catch (e) {
      recordDbResult(e, 'getStudentClubMemberships exception');
    }
    return [];
  },

  async approveClubMember(id: string): Promise<boolean> {
    if (!ensureSupabase('approveClubMember')) return false;
    const joinedDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    try {
      const { error } = await supabase
        .from('club_members')
        .update({ status: 'Active', joined_date: joinedDate })
        .eq('id', id);
      const ok = recordDbResult(error, 'approveClubMember');
      if (ok) emitChange('clubs');
      return ok;
    } catch (e) {
      recordDbResult(e, 'approveClubMember exception');
      return false;
    }
  },

  async declineClubMember(id: string): Promise<boolean> {
    if (!ensureSupabase('declineClubMember')) return false;
    try {
      const { error } = await supabase.from('club_members').delete().eq('id', id);
      const ok = recordDbResult(error, 'declineClubMember');
      if (ok) emitChange('clubs');
      return ok;
    } catch (e) {
      recordDbResult(e, 'declineClubMember exception');
      return false;
    }
  },

  // --- BADGES ---
  async getBadges(userId?: string): Promise<BadgeItem[]> {
    if (!ensureSupabase('getBadges')) return [];
    const list = await cachedRead<BadgeItem[]>('clubs:badges', ['clubs'], async () => {
      try {
        const { data, error } = await supabase.from('badges').select('*');
        if (recordDbResult(error, 'getBadges') && data) {
          return data as BadgeItem[];
        }
      } catch (e) {
        recordDbResult(e, 'getBadges exception');
      }
      return [];
    });
    if (userId) {
      return list.filter((b) => !b.user_id || b.user_id === userId);
    }
    return list;
  },

  async revokeBadge(id: string, reason: string): Promise<boolean> {
    if (!ensureSupabase('revokeBadge')) return false;
    try {
      const { data: target } = await supabase
        .from('badges')
        .select('code')
        .eq('id', id)
        .maybeSingle();
      const { error } = await supabase
        .from('badges')
        .update({ status: 'Revoked', revocation_reason: reason })
        .eq('id', id);
      const ok = recordDbResult(error, 'revokeBadge');
      if (ok) {
        await adminService.logAuditEvent(`Revoked Badge (${reason})`, target?.code || id);
        emitChange('clubs');
      }
      return ok;
    } catch (e) {
      recordDbResult(e, 'revokeBadge exception');
      return false;
    }
  },

  // --- CLUB POSTS & MODERATION ---
  async getClubPosts(includeHidden = false): Promise<ClubPostItem[]> {
    if (!ensureSupabase('getClubPosts')) return [];
    const list = await cachedRead<ClubPostItem[]>('clubs:posts', ['clubs'], async () => {
      try {
        const { data, error } = await supabase
          .from('club_posts')
          .select('*')
          .order('created_at', { ascending: false });
        if (recordDbResult(error, 'getClubPosts') && data) {
          return data as ClubPostItem[];
        }
      } catch (e) {
        recordDbResult(e, 'getClubPosts exception');
      }
      return [];
    });
    return includeHidden ? list : list.filter((p) => p.status === 'Published');
  },

  async createClubPost(post: Omit<ClubPostItem, 'id' | 'created_at' | 'status'>): Promise<ClubPostItem> {
    const item: ClubPostItem = {
      ...post,
      id: `post-${Date.now()}`,
      status: 'Published',
      created_at: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    if (ensureSupabase('createClubPost')) {
      try {
        const { error } = await supabase.from('club_posts').insert([item]);
        recordDbResult(error, 'createClubPost');
      } catch (e) {
        recordDbResult(e, 'createClubPost exception');
      }
    }
    emitChange('clubs');
    return item;
  },

  async moderateClubPost(
    id: string,
    status: 'Published' | 'Hidden by Moderator',
    reason?: string
  ): Promise<boolean> {
    if (!ensureSupabase('moderateClubPost')) return false;
    try {
      const { data: target } = await supabase
        .from('club_posts')
        .select('title')
        .eq('id', id)
        .maybeSingle();
      const { error } = await supabase
        .from('club_posts')
        .update({ status, moderation_reason: reason || null })
        .eq('id', id);
      const ok = recordDbResult(error, 'moderateClubPost');
      if (ok) {
        await adminService.logAuditEvent(`Content Moderation (${status}): ${target?.title || id}`, id);
        emitChange('clubs');
      }
      return ok;
    } catch (e) {
      recordDbResult(e, 'moderateClubPost exception');
      return false;
    }
  },
};
