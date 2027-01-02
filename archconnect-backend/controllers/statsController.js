import { supabaseAdmin } from '../config/supabase.js';

// GET /api/stats — real platform numbers for the homepage hero
export const getPublicStats = async (req, res) => {
  try {
    const countWhere = async (table, column, value) => {
      const { count } = await supabaseAdmin
        .from(table)
        .select('id', { count: 'exact', head: true })
        .eq(column, value);
      return count || 0;
    };

    const countAll = async (table) => {
      const { count } = await supabaseAdmin
        .from(table)
        .select('id', { count: 'exact', head: true });
      return count || 0;
    };

    const [designers, projectsCompleted, projectsTotal, openRequests, ratingsCount] =
      await Promise.all([
        countWhere('user_profiles', 'role', 'designer'),
        countWhere('projects', 'status', 'completed'),
        countAll('projects'),
        countWhere('requests', 'status', 'open'),
        countAll('ratings')
      ]);

    let averageRating = 0;
    if (ratingsCount > 0) {
      const { data } = await supabaseAdmin
        .from('ratings')
        .select('rating');
      const sum = (data || []).reduce((acc, row) => acc + (row.rating || 0), 0);
      averageRating = Math.round((sum / ratingsCount) * 10) / 10;
    }

    return res.status(200).json({
      success: true,
      stats: {
        designers,
        projectsCompleted,
        projectsTotal,
        openRequests,
        averageRating,
        ratingsCount
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
