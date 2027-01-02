import { supabaseAdmin } from '../config/supabase.js';
import { mapRequest, mapProposal, fetchProfiles } from '../utils/map.js';

const fail = (res, code, message) => res.status(code).json({ success: false, message });

const serializeRequirements = (requirements) => {
  if (Array.isArray(requirements)) return requirements.map(String);
  if (typeof requirements === 'string') {
    return requirements.split('\n').map((s) => s.trim()).filter(Boolean);
  }
  return null;
};

// POST /api/requests
export const createRequest = async (req, res) => {
  try {
    const { title, description, category, deadline, location, requirements } = req.body;
    const budget = req.body.budget || {};
    const budgetMin = budget.min ?? req.body.budgetMin ?? req.body.budget_min;
    const budgetMax = budget.max ?? req.body.budgetMax ?? req.body.budget_max;

    if (!title || !description || !category || !budgetMin || !budgetMax || !deadline || !location) {
      return fail(res, 400, 'Missing required request fields');
    }

    const { data, error } = await supabaseAdmin
      .from('requests')
      .insert({
        title,
        description,
        category,
        budget_min: Number(budgetMin),
        budget_max: Number(budgetMax),
        deadline,
        location,
        requirements: serializeRequirements(requirements),
        status: 'open',
        client_id: req.user.id
      })
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);
    return res.status(201).json({ success: true, request: mapRequest(data) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/requests
export const getRequests = async (req, res) => {
  try {
    const { category, status, search, mine } = req.query;

    let query = supabaseAdmin.from('requests').select('*');
    if (category) query = query.eq('category', category);
    if (status) query = query.eq('status', status);
    if (mine === 'true') query = query.eq('client_id', req.user?.id);
    if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) return fail(res, 400, error.message);

    const profiles = await fetchProfiles((data || []).map((r) => r.client_id));

    const requests = (data || []).map((r) => {
      const mapped = mapRequest(r);
      mapped.clientProfile = profiles[r.client_id] || null;
      mapped.client = profiles[r.client_id] || r.client_id;
      return mapped;
    });

    return res.status(200).json({ success: true, count: requests.length, requests });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/requests/:id
export const getRequest = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('requests')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error || !data) return fail(res, 404, 'Request not found');

    const { data: proposals } = await supabaseAdmin
      .from('proposals')
      .select('*')
      .eq('request_id', req.params.id)
      .order('created_at', { ascending: false });

    const profiles = await fetchProfiles([
      data.client_id,
      ...(proposals || []).map((p) => p.designer_id)
    ]);

    const mapped = mapRequest(data);
    mapped.clientProfile = profiles[data.client_id] || null;
    mapped.client = profiles[data.client_id] || data.client_id;
    mapped.proposals = (proposals || []).map((p) => {
      const proposal = mapProposal(p);
      proposal.designerProfile = profiles[p.designer_id] || null;
      proposal.designer = profiles[p.designer_id] || p.designer_id;
      return proposal;
    });

    return res.status(200).json({ success: true, request: mapped });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// PUT /api/requests/:id
export const updateRequest = async (req, res) => {
  try {
    const { data: existing } = await supabaseAdmin
      .from('requests')
      .select('client_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!existing) return fail(res, 404, 'Request not found');
    if (existing.client_id !== req.user.id) return fail(res, 403, 'Not authorized to update this request');

    const allowed = ['title', 'description', 'category', 'status', 'deadline', 'location'];
    const update = {};
    Object.entries(req.body || {}).forEach(([key, value]) => {
      if (allowed.includes(key) && value !== undefined) update[key] = value;
    });
    if (req.body.budget) {
      update.budget_min = Number(req.body.budget.min ?? req.body.budget_min);
      update.budget_max = Number(req.body.budget.max ?? req.body.budget_max);
    }
    if (req.body.requirements !== undefined) {
      update.requirements = Array.isArray(req.body.requirements)
        ? req.body.requirements.map(String)
        : String(req.body.requirements).split('\n').map((s) => s.trim()).filter(Boolean);
    }

    const { data, error } = await supabaseAdmin
      .from('requests')
      .update(update)
      .eq('id', req.params.id)
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);
    return res.status(200).json({ success: true, request: mapRequest(data) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// DELETE /api/requests/:id
export const deleteRequest = async (req, res) => {
  try {
    const { data: existing } = await supabaseAdmin
      .from('requests')
      .select('client_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!existing) return fail(res, 404, 'Request not found');
    if (existing.client_id !== req.user.id) return fail(res, 403, 'Not authorized to delete this request');

    const { error } = await supabaseAdmin.from('requests').delete().eq('id', req.params.id);
    if (error) return fail(res, 400, error.message);

    return res.status(200).json({ success: true, message: 'Request deleted successfully' });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};
