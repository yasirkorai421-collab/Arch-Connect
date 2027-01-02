import { supabaseAdmin } from '../config/supabase.js';
import { mapProject, mapProfile, mapProposal, fetchProfiles } from '../utils/map.js';

const fail = (res, code, message) => res.status(code).json({ success: false, message });

const getProjectRow = async (id) => {
  const { data } = await supabaseAdmin.from('projects').select('*').eq('id', id).maybeSingle();
  return data || null;
};

const isMember = (project, userId) =>
  project && (project.client_id === userId || project.designer_id === userId);

const attachDetails = async (project) => {
  const profiles = await fetchProfiles([project.client_id, project.designer_id]);
  const [{ data: milestones }, { data: files }] = await Promise.all([
    supabaseAdmin.from('project_milestones').select('*').eq('project_id', project.id).order('created_at'),
    supabaseAdmin.from('project_files').select('*').eq('project_id', project.id).order('created_at')
  ]);
  return {
    ...mapProject(project),
    clientProfile: profiles[project.client_id] || null,
    designerProfile: profiles[project.designer_id] || null,
    milestones: milestones || [],
    files: files || []
  };
};

// GET /api/projects
export const getProjects = async (req, res) => {
  try {
    const { status } = req.query;
    const uid = req.user.id;

    let query = supabaseAdmin
      .from('projects')
      .select('*')
      .or(`client_id.eq.${uid},designer_id.eq.${uid}`);
    if (status) query = query.eq('status', status);

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) return fail(res, 400, error.message);

    const profiles = await fetchProfiles(
      (data || []).flatMap((p) => [p.client_id, p.designer_id])
    );

    const projects = (data || []).map((p) => ({
      ...mapProject(p),
      clientProfile: profiles[p.client_id] || null,
      designerProfile: profiles[p.designer_id] || null
    }));

    return res.status(200).json({ success: true, count: projects.length, projects });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/projects/:id
export const getProject = async (req, res) => {
  try {
    const project = await getProjectRow(req.params.id);
    if (!project) return fail(res, 404, 'Project not found');
    if (!isMember(project, req.user.id)) return fail(res, 403, 'Not authorized to view this project');

    return res.status(200).json({ success: true, project: await attachDetails(project) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// POST /api/projects/proposal/:requestId
export const submitProposal = async (req, res) => {
  try {
    const { message, proposedBudget, proposedDeadline } = req.body;

    const { data: request } = await supabaseAdmin
      .from('requests')
      .select('id, status, client_id')
      .eq('id', req.params.requestId)
      .maybeSingle();

    if (!request) return fail(res, 404, 'Request not found');
    if (request.status !== 'open') return fail(res, 400, 'This request is no longer open');
    if (request.client_id === req.user.id) return fail(res, 400, 'You cannot propose on your own request');

    if (req.user.role === 'designer' && req.user.approval_status !== 'approved') {
      return fail(res, 403, 'Your designer account is awaiting admin approval.');
    }

    const { data: existing } = await supabaseAdmin
      .from('proposals')
      .select('id')
      .eq('request_id', req.params.requestId)
      .eq('designer_id', req.user.id)
      .maybeSingle();

    if (existing) return fail(res, 400, 'You already submitted a proposal for this request');

    const { data, error } = await supabaseAdmin
      .from('proposals')
      .insert({
        request_id: req.params.requestId,
        designer_id: req.user.id,
        message: message || null,
        proposed_budget: Number(proposedBudget) || null,
        proposed_deadline: proposedDeadline || null,
        status: 'pending'
      })
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);
    return res.status(201).json({ success: true, proposal: mapProposal(data) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// GET /api/projects/proposals/:requestId
export const getProposals = async (req, res) => {
  try {
    const { data: request } = await supabaseAdmin
      .from('requests')
      .select('id, client_id')
      .eq('id', req.params.requestId)
      .maybeSingle();

    if (!request) return fail(res, 404, 'Request not found');
    if (request.client_id !== req.user.id) {
      return fail(res, 403, 'Only the request owner can view proposals');
    }

    const { data, error } = await supabaseAdmin
      .from('proposals')
      .select('*')
      .eq('request_id', req.params.requestId)
      .order('created_at', { ascending: false });

    if (error) return fail(res, 400, error.message);

    const profiles = await fetchProfiles((data || []).map((p) => p.designer_id));
    const proposals = (data || []).map((p) => ({
      ...mapProposal(p),
      designerProfile: profiles[p.designer_id] || null,
      designer: profiles[p.designer_id] || p.designer_id
    }));

    return res.status(200).json({ success: true, count: proposals.length, proposals });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// POST /api/projects/hire/:proposalId
export const hireDesigner = async (req, res) => {
  try {
    const { data: proposal, error: propError } = await supabaseAdmin
      .from('proposals')
      .select('*')
      .eq('id', req.params.proposalId)
      .maybeSingle();

    if (propError || !proposal) return fail(res, 404, 'Proposal not found');

    const { data: request } = await supabaseAdmin
      .from('requests')
      .select('*')
      .eq('id', proposal.request_id)
      .maybeSingle();

    if (!request) return fail(res, 404, 'Request not found');
    if (request.client_id !== req.user.id) return fail(res, 403, 'Only the request owner can hire');

    const { data: project, error: projectError } = await supabaseAdmin
      .from('projects')
      .insert({
        title: request.title,
        description: request.description,
        client_id: request.client_id,
        designer_id: proposal.designer_id,
        request_id: request.id,
        budget_agreed: proposal.proposed_budget,
        deadline: proposal.proposed_deadline || request.deadline,
        status: 'active'
      })
      .select('*')
      .single();

    if (projectError || !project) return fail(res, 400, projectError?.message || 'Failed to create project');

    await Promise.all([
      supabaseAdmin.from('requests')
        .update({
          status: 'in-progress',
          selected_designer_id: proposal.designer_id,
          project_id: project.id
        })
        .eq('id', request.id),
      supabaseAdmin.from('proposals').update({ status: 'accepted' }).eq('id', proposal.id)
    ]);

    return res.status(201).json({
      success: true,
      project: await attachDetails(project),
      request: request.id
    });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// POST /api/projects/:id/files
export const uploadFiles = async (req, res) => {
  try {
    const project = await getProjectRow(req.params.id);
    if (!project) return fail(res, 404, 'Project not found');
    if (!isMember(project, req.user.id)) return fail(res, 403, 'Not authorized for this project');

    let name = req.body?.name || null;
    let url = req.body?.url || null;

    // multipart upload (req.file from multer) -> Supabase Storage
    if (req.file) {
      name = req.file.originalname;
      const path = `${project.id}/${Date.now()}-${name.replace(/[^\w.-]/g, '_')}`;
      const { error: uploadError } = await supabaseAdmin.storage
        .from('project-files')
        .upload(path, req.file.buffer, { contentType: req.file.mimetype, upsert: false });

      if (uploadError) {
        return fail(res, 400, `File upload failed: ${uploadError.message}. Create the 'project-files' bucket in Supabase Storage.`);
      }
      const { data: publicUrl } = supabaseAdmin.storage.from('project-files').getPublicUrl(path);
      url = publicUrl?.publicUrl;
    }

    if (!name) return fail(res, 400, 'File name is required');

    const { data, error } = await supabaseAdmin
      .from('project_files')
      .insert({ project_id: project.id, name, url, uploaded_by: req.user.id })
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);
    return res.status(201).json({ success: true, files: [data], file: data });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// POST /api/projects/:id/revision
export const requestRevision = async (req, res) => {
  try {
    const project = await getProjectRow(req.params.id);
    if (!project) return fail(res, 404, 'Project not found');
    if (project.client_id !== req.user.id) return fail(res, 403, 'Only the client can request revisions');

    const { message, notes } = req.body || {};
    const { data, error } = await supabaseAdmin
      .from('project_milestones')
      .insert({
        project_id: project.id,
        title: 'Revision requested',
        description: message || notes || 'Client requested a revision',
        status: 'pending'
      })
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);
    return res.status(201).json({ success: true, milestone: data });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// PUT /api/projects/:id/complete
export const completeProject = async (req, res) => {
  try {
    const project = await getProjectRow(req.params.id);
    if (!project) return fail(res, 404, 'Project not found');
    if (project.client_id !== req.user.id) return fail(res, 403, 'Only the client can complete the project');

    const { data, error } = await supabaseAdmin
      .from('projects')
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', project.id)
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);

    const { data: designer } = await supabaseAdmin
      .from('user_profiles')
      .select('id, completed_projects')
      .eq('id', project.designer_id)
      .maybeSingle();

    if (designer) {
      await supabaseAdmin
        .from('user_profiles')
        .update({ completed_projects: (designer.completed_projects || 0) + 1 })
        .eq('id', designer.id);
    }

    await supabaseAdmin.from('requests').update({ status: 'completed' }).eq('id', project.request_id || '');

    return res.status(200).json({ success: true, project: await attachDetails(data) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// POST /api/projects/:id/milestones
export const addMilestone = async (req, res) => {
  try {
    const project = await getProjectRow(req.params.id);
    if (!project) return fail(res, 404, 'Project not found');
    if (!isMember(project, req.user.id)) return fail(res, 403, 'Not authorized for this project');

    const { title, description, dueDate, payment } = req.body || {};
    const { data, error } = await supabaseAdmin
      .from('project_milestones')
      .insert({
        project_id: project.id,
        title: title || 'Milestone',
        description: description || null,
        due_date: dueDate || null,
        payment: payment ? Number(payment) : null,
        status: 'pending'
      })
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);
    return res.status(201).json({ success: true, milestone: data });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// PUT /api/projects/:id/milestones/:milestoneId
export const updateMilestone = async (req, res) => {
  try {
    const project = await getProjectRow(req.params.id);
    if (!project) return fail(res, 404, 'Project not found');
    if (!isMember(project, req.user.id)) return fail(res, 403, 'Not authorized for this project');

    const allowed = ['title', 'description', 'status', 'due_date', 'payment'];
    const update = {};
    Object.entries(req.body || {}).forEach(([key, value]) => {
      if (allowed.includes(key) && value !== undefined) update[key] = value;
    });

    const { data, error } = await supabaseAdmin
      .from('project_milestones')
      .update(update)
      .eq('id', req.params.milestoneId)
      .eq('project_id', project.id)
      .select('*')
      .single();

    if (error || !data) return fail(res, 400, error?.message || 'Milestone not found');
    return res.status(200).json({ success: true, milestone: data });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};

// PUT /api/projects/:id
export const updateProject = async (req, res) => {
  try {
    const project = await getProjectRow(req.params.id);
    if (!project) return fail(res, 404, 'Project not found');
    if (!isMember(project, req.user.id)) return fail(res, 403, 'Not authorized for this project');

    const allowed = ['title', 'description', 'status', 'deadline'];
    const update = {};
    Object.entries(req.body || {}).forEach(([key, value]) => {
      if (allowed.includes(key) && value !== undefined) update[key] = value;
    });

    const { data, error } = await supabaseAdmin
      .from('projects')
      .update(update)
      .eq('id', project.id)
      .select('*')
      .single();

    if (error) return fail(res, 400, error.message);
    return res.status(200).json({ success: true, project: await attachDetails(data) });
  } catch (error) {
    return fail(res, 500, error.message);
  }
};
