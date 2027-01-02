import { supabaseAdmin } from '../config/supabase.js';
import { mapMessage, fetchProfiles } from '../utils/map.js';

const fail = (res, code, message) => res.status(code).json({ success: false, message });

const getProject = async (id) => {
  const { data } = await supabaseAdmin
    .from('projects')
    .select('id, client_id, designer_id')
    .eq('id', id)
    .maybeSingle();
  return data || null;
};

const isMember = (project, userId) =>
  project && (project.client_id === userId || project.designer_id === userId);

// GET /api/chat/:projectId
export const getMessages = async (req, res) => {
  try {
    const project = await getProject(req.params.projectId);
    if (!project) return fail(res, 404, 'Project not found');
    if (!isMember(project, req.user.id)) return fail(res, 403, 'Not authorized for this chat');

    const { data, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('project_id', req.params.projectId)
      .order('created_at', { ascending: true })
      .limit(200);

    if (error) return fail(res, 400, error.message);

    const profiles = await fetchProfiles((data || []).map((m) => m.sender_id));
    const messages = (data || []).map((m) => ({
      ...mapMessage(m),
      senderName: profiles[m.sender_id]?.name || 'User',
      senderAvatar: profiles[m.sender_id]?.avatar || null
    }));

    return res.status(200).json({ success: true, count: messages.length, messages });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// POST /api/chat/:projectId
export const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !String(text).trim()) return fail(res, 400, 'Message text is required');

    const project = await getProject(req.params.projectId);
    if (!project) return fail(res, 404, 'Project not found');
    if (!isMember(project, req.user.id)) return fail(res, 403, 'Not authorized for this chat');

    const { data, error } = await supabaseAdmin
      .from('messages')
      .insert({
        project_id: project.id,
        sender_id: req.user.id,
        content: String(text).trim(),
        type: 'text'
      })
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);

    return res.status(201).json({
      success: true,
      message: {
        ...mapMessage(data),
        senderName: req.user.name || 'User',
        senderAvatar: req.user.avatar || null
      }
    });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// PUT /api/chat/:projectId/read
export const markAsRead = async (req, res) => {
  try {
    const ids = Array.isArray(req.body?.messageIds) ? req.body.messageIds : [];
    if (ids.length === 0) return res.status(200).json({ success: true, message: 'Nothing to mark' });

    const { error } = await supabaseAdmin
      .from('messages')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .in('id', ids)
      .neq('sender_id', req.user.id);

    if (error) return fail(res, 400, error.message);
    return res.status(200).json({ success: true, message: 'Messages marked as read' });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/chat/unread
export const getUnreadCount = async (req, res) => {
  try {
    const { data: projects } = await supabaseAdmin
      .from('projects')
      .select('id')
      .or(`client_id.eq.${req.user.id},designer_id.eq.${req.user.id}`);

    const ids = (projects || []).map((p) => p.id);
    if (ids.length === 0) {
      return res.status(200).json({ success: true, unreadCount: 0 });
    }

    const { count, error } = await supabaseAdmin
      .from('messages')
      .select('id', { count: 'exact', head: true })
      .in('project_id', ids)
      .neq('sender_id', req.user.id)
      .eq('is_read', false);

    if (error) return fail(res, 400, error.message);
    return res.status(200).json({ success: true, unreadCount: count || 0 });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};
