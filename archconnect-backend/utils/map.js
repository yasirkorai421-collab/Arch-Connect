import { supabaseAdmin } from '../config/supabase.js';

// Row -> API object mappers. Each mapper keeps both snake_case DB fields and
// camelCase / Mongo-style aliases so existing frontend pages keep working.

export const mapProfile = (p) =>
  p
    ? {
        ...p,
        id: p.id,
        _id: p.id,
        name: p.name,
        email: p.email,
        role: p.role,
        avatar: p.avatar,
        bio: p.bio,
        skills: p.skills || [],
        experience: p.experience,
        education: p.education,
        hourlyRate: p.hourly_rate,
        availability: p.availability,
        rating: { average: p.rating_average || 0, count: p.rating_count || 0 },
        completedProjects: p.completed_projects || 0,
        isVerified: p.is_verified || false,
        approvalStatus: p.approval_status || (p.role === 'designer' ? 'pending' : 'approved'),
        approvedAt: p.approved_at,
        createdAt: p.created_at
      }
    : null;

export const mapRequest = (r) =>
  r
    ? {
        ...r,
        id: r.id,
        _id: r.id,
        budget: { min: r.budget_min, max: r.budget_max },
        clientId: r.client_id,
        client: r.client_id,
        selectedDesigner: r.selected_designer_id,
        selectedDesignerId: r.selected_designer_id,
        projectId: r.project_id,
        createdAt: r.created_at
      }
    : null;

export const mapProject = (p) =>
  p
    ? {
        ...p,
        id: p.id,
        _id: p.id,
        budget: { agreed: p.budget_agreed, paid: p.budget_paid },
        client: p.client_id,
        clientId: p.client_id,
        clientProfile: p.client_profile || null,
        designer: p.designer_id,
        designerId: p.designer_id,
        designerProfile: p.designer_profile || null,
        requestId: p.request_id,
        feedback: {
          clientRating: p.client_rating,
          clientReview: p.client_review,
          designerRating: p.designer_rating,
          designerReview: p.designer_review
        },
        completedAt: p.completed_at,
        createdAt: p.created_at
      }
    : null;

export const mapProposal = (p) =>
  p
    ? {
        ...p,
        id: p.id,
        _id: p.id,
        designer: p.designer_profile || p.designer_id,
        proposedBudget: p.proposed_budget,
        proposedDeadline: p.proposed_deadline,
        createdAt: p.created_at
      }
    : null;

export const mapMessage = (m) =>
  m
    ? {
        id: m.id,
        _id: m.id,
        text: m.content,
        sender: m.sender_id,
        senderName: m.sender_name || 'User',
        senderAvatar: m.sender_avatar || null,
        timestamp: m.created_at,
        isRead: m.is_read
      }
    : null;

export const mapRating = (r) =>
  r
    ? {
        ...r,
        id: r.id,
        _id: r.id,
        ratedBy: r.rated_by_profile || r.rated_by,
        ratedUser: r.rated_user,
        project: r.project_id,
        categories: {
          communication: r.communication,
          quality: r.quality,
          professionalism: r.professionalism,
          timeliness: r.timeliness
        },
        createdAt: r.created_at
      }
    : null;

// Fetch profiles for a list of ids and return an id -> profile map
export const fetchProfiles = async (ids) => {
  const unique = [...new Set((ids || []).filter(Boolean))];
  if (unique.length === 0) return {};
  const { data } = await supabaseAdmin
    .from('user_profiles')
    .select('id, name, email, role, avatar')
    .in('id', unique);
  const map = {};
  (data || []).forEach((p) => {
    map[p.id] = mapProfile(p);
  });
  return map;
};

export const fetchProjectsByIds = async (ids) => {
  const unique = [...new Set((ids || []).filter(Boolean))];
  if (unique.length === 0) return {};
  const { data } = await supabaseAdmin
    .from('projects')
    .select('id, title')
    .in('id', unique);
  const map = {};
  (data || []).forEach((p) => {
    map[p.id] = p;
  });
  return map;
};
