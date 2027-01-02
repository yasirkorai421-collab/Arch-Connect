import { supabaseAdmin } from '../config/supabase.js';

// Verifies the Supabase access token sent by the frontend and loads the profile row
export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !authData?.user) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    const authUser = authData.user;

    const { data: profile } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    req.user = profile
      ? { ...profile, id: profile.id }
      : {
          id: authUser.id,
          name: authUser.user_metadata?.name || 'User',
          email: authUser.email,
          role: authUser.user_metadata?.role || 'client'
        };

    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error in authentication' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized for this route`
      });
    }
    next();
  };
};
