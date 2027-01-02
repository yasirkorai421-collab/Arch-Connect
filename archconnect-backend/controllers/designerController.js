import { supabaseAdmin } from '../config/supabase.js';
import { mapProfile, mapRating } from '../utils/map.js';

const fail = (res, code, message) => res.status(code).json({ success: false, message });

const parseMaybe = (value) => {
  try {
    return typeof value === 'string' ? JSON.parse(value) : value;
  } catch {
    return undefined;
  }
};

// GET /api/designers
export const getDesigners = async (req, res) => {
  try {
    const { search, skills, minRating, availability, sort } = req.query;

    let query = supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('role', 'designer')
      .eq('approval_status', 'approved');

    if (search) query = query.or(`name.ilike.%${search}%,bio.ilike.%${search}%`);
    if (availability) query = query.eq('availability', availability);
    if (minRating) query = query.gte('rating_average', parseFloat(minRating));
    if (skills) {
      const list = String(skills).split(',').map((s) => s.trim()).filter(Boolean);
      if (list.length) query = query.contains('skills', list);
    }

    if (sort === 'rating') query = query.order('rating_average', { ascending: false });
    else if (sort === 'projects') query = query.order('completed_projects', { ascending: false });
    else query = query.order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) return fail(res, 400, error.message);

    return res.status(200).json({
      success: true,
      count: (data || []).length,
      designers: (data || []).map(mapProfile)
    });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/designers/match
export const matchDesigners = async (req, res) => {
  try {
    const requestData = req.body || {};
    const wantedSkills = (requestData.skills || requestData.requirements || [])
      .map((s) => String(s).toLowerCase());

    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('role', 'designer')
      .eq('approval_status', 'approved')
      .neq('availability', 'unavailable')
      .order('rating_average', { ascending: false })
      .limit(20);

    if (error) return fail(res, 400, error.message);

    const scored = (data || [])
      .map((designer) => {
        const designerSkills = (designer.skills || []).map((s) => String(s).toLowerCase());
        const overlap = wantedSkills.filter((s) =>
          designerSkills.some((ds) => ds.includes(s) || s.includes(ds))
        ).length;
        return { designer: mapProfile(designer), matchScore: overlap };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 5);

    return res.status(200).json({ success: true, matches: scored });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/designers/:id
export const getDesigner = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', req.params.id)
      .eq('role', 'designer')
      .eq('approval_status', 'approved')
      .maybeSingle();

    if (error || !data) return fail(res, 404, 'Designer not found');

    const { data: portfolio } = await supabaseAdmin
      .from('portfolio')
      .select('*')
      .eq('user_id', req.params.id)
      .order('created_at', { ascending: false });

    const { data: ratings } = await supabaseAdmin
      .from('ratings')
      .select('*')
      .eq('rated_user', req.params.id)
      .order('created_at', { ascending: false });

    return res.status(200).json({
      success: true,
      designer: { ...mapProfile(data), portfolio: portfolio || [] },
      ratings: (ratings || []).map(mapRating)
    });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/designers/:id/portfolio
export const getPortfolio = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('portfolio')
      .select('*')
      .eq('user_id', req.params.id)
      .order('created_at', { ascending: false });

    if (error) return fail(res, 400, error.message);
    return res.status(200).json({ success: true, portfolio: data || [] });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// PUT /api/designers/profile
export const updateDesignerProfile = async (req, res) => {
  try {
    const allowed = ['bio', 'skills', 'experience', 'education', 'hourly_rate', 'availability', 'phone', 'avatar', 'name'];
    const body = { ...req.body, ...parseMaybe(req.body?.skills && typeof req.body.skills === 'string' ? { skills: parseMaybe(req.body.skills) } : {}) };
    const update = {};
    Object.entries(body).forEach(([key, value]) => {
      if (allowed.includes(key) && value !== undefined) update[key] = value;
    });

    if (Object.keys(update).length === 0) {
      return fail(res, 400, 'No valid designer profile fields provided');
    }

    const { error } = await supabaseAdmin
      .from('user_profiles')
      .update(update)
      .eq('id', req.user.id);

    if (error) return fail(res, 400, error.message);

    const { data } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', req.user.id)
      .maybeSingle();

    return res.status(200).json({ success: true, designer: mapProfile(data), user: mapProfile(data) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// POST /api/designers/portfolio
export const addPortfolioItem = async (req, res) => {
  try {
    const { title, description, image, projectUrl } = req.body;
    if (!title) return fail(res, 400, 'Portfolio item title is required');

    const { data, error } = await supabaseAdmin
      .from('portfolio')
      .insert({
        user_id: req.user.id,
        title,
        description: description || null,
        image: image || null,
        project_url: projectUrl || null
      })
      .select()
      .single();

    if (error) return fail(res, 400, error.message);
    return res.status(201).json({ success: true, item: data, portfolio: [data] });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// DELETE /api/designers/portfolio/:itemId
export const deletePortfolioItem = async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('portfolio')
      .delete()
      .eq('id', req.params.itemId)
      .eq('user_id', req.user.id);

    if (error) return fail(res, 400, error.message);
    return res.status(200).json({ success: true, message: 'Portfolio item deleted' });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};
