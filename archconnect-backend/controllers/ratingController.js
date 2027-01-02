import { supabaseAdmin } from '../config/supabase.js';
import { mapRating, fetchProfiles, fetchProjectsByIds } from '../utils/map.js';

const fail = (res, code, message) => res.status(code).json({ success: false, message });

// POST /api/ratings/projects/:projectId
export const submitProjectRating = async (req, res) => {
  try {
    const { rating, review, categories } = req.body;
    const score = Number(rating);

    if (!score || score < 1 || score > 5) {
      return fail(res, 400, 'Rating must be between 1 and 5');
    }

    const { data: project } = await supabaseAdmin
      .from('projects')
      .select('id, client_id, designer_id')
      .eq('id', req.params.projectId)
      .maybeSingle();

    if (!project) return fail(res, 404, 'Project not found');

    const isClient = project.client_id === req.user.id;
    const isDesigner = project.designer_id === req.user.id;
    if (!isClient && !isDesigner) return fail(res, 403, 'Not authorized to rate this project');

    const ratedUser = isClient ? project.designer_id : project.client_id;

    const { data: existing } = await supabaseAdmin
      .from('ratings')
      .select('id')
      .eq('project_id', project.id)
      .eq('rated_by', req.user.id)
      .maybeSingle();

    if (existing) return fail(res, 400, 'You have already rated this project');

    const { data: inserted, error } = await supabaseAdmin
      .from('ratings')
      .insert({
        project_id: project.id,
        rated_by: req.user.id,
        rated_user: ratedUser,
        rating: score,
        review: review || null,
        communication: categories?.communication || null,
        quality: categories?.quality || null,
        professionalism: categories?.professionalism || null,
        timeliness: categories?.timeliness || null
      })
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);

    // Recompute the rated user's aggregates
    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('id, rating_average, rating_count')
      .eq('id', ratedUser)
      .maybeSingle();

    if (profile) {
      const count = (profile.rating_count || 0) + 1;
      const average = ((profile.rating_average || 0) * (profile.rating_count || 0) + score) / count;
      await supabaseAdmin
        .from('user_profiles')
        .update({ rating_average: Math.round(average * 100) / 100, rating_count: count })
        .eq('id', ratedUser);
    }

    // Store feedback snapshot on the project row
    const feedbackUpdate = isClient
      ? { client_rating: score, client_review: review || null }
      : { designer_rating: score, designer_review: review || null };
    await supabaseAdmin.from('projects').update(feedbackUpdate).eq('id', project.id);

    return res.status(201).json({ success: true, rating: mapRating(inserted) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/ratings/user/:userId
export const getUserRatings = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('ratings')
      .select('*')
      .eq('rated_user', req.params.userId)
      .order('created_at', { ascending: false });

    if (error) return fail(res, 400, error.message);

    const profiles = await fetchProfiles((data || []).map((r) => r.rated_by));
    const projects = await fetchProjectsByIds((data || []).map((r) => r.project_id));

    const ratings = (data || []).map((r) => ({
      ...mapRating(r),
      ratedByProfile: profiles[r.rated_by] || null,
      projectTitle: projects[r.project_id]?.title || null
    }));

    const categoryAverages = { communication: 0, quality: 0, professionalism: 0, timeliness: 0 };
    let counted = 0;
    (data || []).forEach((r) => {
      if (r.communication != null) {
        categoryAverages.communication += r.communication;
        categoryAverages.quality += r.quality || 0;
        categoryAverages.professionalism += r.professionalism || 0;
        categoryAverages.timeliness += r.timeliness || 0;
        counted += 1;
      }
    });
    if (counted > 0) {
      Object.keys(categoryAverages).forEach((key) => {
        categoryAverages[key] = Math.round((categoryAverages[key] / counted) * 10) / 10;
      });
    }

    return res.status(200).json({
      success: true,
      count: ratings.length,
      ratings,
      categoryAverages,
      average: (data || []).reduce((sum, r) => sum + (r.rating || 0), 0) / (data?.length || 1 || 1),
      ratingsCount: (data || []).length
    });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/ratings/user/:userId/average
export const getAverageRating = async (req, res) => {
  try {
    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('rating_average, rating_count')
      .eq('id', req.params.userId)
      .maybeSingle();

    return res.status(200).json({
      success: true,
      average: profile?.rating_average || 0,
      count: profile?.rating_count || 0
    });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};
