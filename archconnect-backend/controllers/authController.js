import { supabase, supabaseAdmin } from '../config/supabase.js';
import { mapProfile } from '../utils/map.js';

const fail = (res, code, message) => res.status(code).json({ success: false, message });

const getProfileById = async (id) => {
  const { data } = await supabaseAdmin
    .from('user_profiles')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  return data || null;
};

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password, role = 'client' } = req.body;

    if (!name || !email || !password) {
      return fail(res, 400, 'Name, email and password are required');
    }

    if (!['client', 'designer'].includes(role)) {
      return fail(res, 400, 'Choose a client or designer account');
    }

    // Create the auth user directly confirmed so login works immediately in dev
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, role }
    });

    if (error || !created?.user) {
      const message = error?.message?.includes('already')
        ? 'An account with this email already exists.'
        : error?.message || 'Registration failed';
      return fail(res, 400, message);
    }

    // The SQL trigger normally creates the profile; ensure it exists anyway
    let profile = await getProfileById(created.user.id);
    if (!profile) {
      await supabaseAdmin.from('user_profiles').insert({
        id: created.user.id,
        name,
        email,
        role,
        approval_status: role === 'designer' ? 'pending' : 'approved'
      });
      profile = await getProfileById(created.user.id);
    } else {
      await supabaseAdmin
        .from('user_profiles')
        .update({
          name,
          email,
          role,
          approval_status: role === 'designer' ? 'pending' : 'approved'
        })
        .eq('id', created.user.id);
      profile = await getProfileById(created.user.id);
    }

    return res.status(201).json({ success: true, user: mapProfile(profile) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return fail(res, 400, 'Please provide an email and password');
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data?.user) {
      return fail(res, 401, 'Invalid credentials');
    }

    const profile = await getProfileById(data.user.id);
    return res.status(200).json({
      success: true,
      token: data.session?.access_token,
      user: mapProfile(profile)
    });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  return res.status(200).json({ success: true, user: req.user });
};

// PUT /api/auth/profile
export const updateProfile = async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'avatar', 'bio', 'skills', 'experience', 'education', 'hourly_rate', 'availability'];
    const update = {};
    Object.entries(req.body || {}).forEach(([key, value]) => {
      if (allowed.includes(key) && value !== undefined) update[key] = value;
    });
    if (Object.keys(update).length === 0) {
      return fail(res, 400, 'No valid profile fields provided');
    }

    const { error } = await supabaseAdmin
      .from('user_profiles')
      .update(update)
      .eq('id', req.user.id);

    if (error) return fail(res, 400, error.message);

    const profile = await getProfileById(req.user.id);
    return res.status(200).json({ success: true, user: mapProfile(profile) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// POST /api/auth/logout
export const logout = async (req, res) => {
  return res.status(200).json({ success: true, message: 'Logged out' });
};
