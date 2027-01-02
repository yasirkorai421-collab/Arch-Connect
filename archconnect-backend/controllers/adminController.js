import { supabaseAdmin } from '../config/supabase.js';
import { mapProfile } from '../utils/map.js';

const fail = (res, code, message) => res.status(code).json({ success: false, message });

// GET /api/admin/pending-designers
export const getPendingDesigners = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('role', 'designer')
      .eq('approval_status', 'pending')
      .order('created_at', { ascending: true });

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

// PUT /api/admin/designers/:id/approve
export const approveDesigner = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .update({
        approval_status: 'approved',
        approved_by: req.user.id,
        approved_at: new Date().toISOString(),
        is_verified: true
      })
      .eq('id', req.params.id)
      .eq('role', 'designer')
      .select('*')
      .single();

    if (error || !data) return fail(res, 404, 'Pending designer not found');
    return res.status(200).json({ success: true, designer: mapProfile(data) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// PUT /api/admin/designers/:id/reject
export const rejectDesigner = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .update({
        approval_status: 'rejected',
        approved_by: req.user.id,
        approved_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .eq('role', 'designer')
      .select('*')
      .single();

    if (error || !data) return fail(res, 404, 'Designer not found');
    return res.status(200).json({ success: true, designer: mapProfile(data) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return fail(res, 400, error.message);
    return res.status(200).json({
      success: true,
      count: (data || []).length,
      users: (data || []).map(mapProfile)
    });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// PUT /api/admin/users/:id/role
export const setUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['client', 'designer', 'admin'].includes(role)) {
      return fail(res, 400, 'Role must be client, designer or admin');
    }

    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .update({
        role,
        approval_status: role === 'designer' ? 'pending' : 'approved'
      })
      .eq('id', req.params.id)
      .select('*')
      .single();

    if (error || !data) return fail(res, 404, 'User not found');
    return res.status(200).json({ success: true, user: mapProfile(data) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return fail(res, 400, 'Admins cannot delete their own account here');
    }

    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('id, email')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!profile) return fail(res, 404, 'User not found');

    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(req.params.id);
    if (authError) return fail(res, 400, authError.message);

    return res.status(200).json({ success: true, message: `User ${profile.email} deleted` });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/admin/stats
export const getAdminStats = async (req, res) => {
  try {
    const count = async (table, column, value) => {
      const { count: result } = await supabaseAdmin
        .from(table)
        .select('id', { count: 'exact', head: true })
        .eq(column, value);
      return result || 0;
    };

    const totals = async (table) => {
      const { count: result } = await supabaseAdmin
        .from(table)
        .select('id', { count: 'exact', head: true });
      return result || 0;
    };

    const [clients, approvedDesigners, pendingDesigners, admins, projectsTotal, projectsCompleted, openRequests, ratingsTotal] =
      await Promise.all([
        count('user_profiles', 'role', 'client'),
        count('user_profiles', 'approval_status', 'approved'),
        count('user_profiles', 'approval_status', 'pending'),
        count('user_profiles', 'role', 'admin'),
        totals('projects'),
        count('projects', 'status', 'completed'),
        count('requests', 'status', 'open'),
        totals('ratings')
      ]);

    return res.status(200).json({
      success: true,
      stats: {
        clients,
        approvedDesigners,
        pendingDesigners,
        admins,
        projectsTotal,
        projectsCompleted,
        openRequests,
        ratingsTotal
      }
    });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};
