// Seed script: creates a real admin, clients, designers (approved + one pending),
// portfolio items, requests, proposals, projects, chat messages and ratings.
// Idempotent — safe to run repeatedly. Run with: npm run seed
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const URL = process.env.SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_KEY;

const missing = (v) => !v || v.startsWith('your_supabase') || v.includes('_here');
if (missing(URL) || missing(ANON) || missing(SERVICE)) {
  console.error('❌ Supabase keys missing/placeholder in .env. Fill SUPABASE_SERVICE_KEY and retry.');
  process.exit(1);
}

const admin = createClient(URL, SERVICE);

// ---------------------------------------------------------------- helpers
const ensureAuthUser = async ({ email, password, name, role }) => {
  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, role }
  });
  if (!error && created?.user) return created.user.id;

  // Already exists — find the existing id by email
  let page = 1;
  let existingId = null;
  for (;;) {
    const { data: list } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    const match = (list?.users || []).find((u) => u.email === email);
    if (match) { existingId = match.id; break; }
    if (!list?.users || list.users.length < 200) break;
    page += 1;
  }
  if (!existingId) {
    console.error(`Failed to ensure auth user ${email}:`, error?.message);
    process.exit(1);
  }
  return existingId;
};

const upsertProfile = async (row) => {
  const { error } = await admin.from('user_profiles').upsert(row, { onConflict: 'id' });
  if (error) {
    console.error(`Profile upsert failed for ${row.email}:`, error.message);
    process.exit(1);
  }
};

const clearSeedRows = async (table, column, ids) => {
  if (!ids.length) return;
  const { error } = await admin.from(table).delete().in(column, ids);
  if (error) console.warn(`Cleanup ${table}: ${error.message}`);
};

const avatar = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1dbf73&color=fff`;

// ---------------------------------------------------------------- people
const people = [
  {
    email: 'admin@archconnect.com',
    password: 'Admin@12345',
    name: 'ArchConnect Admin',
    role: 'admin',
    profile: { approval_status: 'approved', phone: '+92 300 1234567' }
  },
  {
    email: 'sara.khan@example.com',
    password: 'Client@123',
    name: 'Sara Khan',
    role: 'client',
    profile: { approval_status: 'approved', phone: '+92 321 4455661', location: 'Lahore' }
  },
  {
    email: 'bilal.ahmed@example.com',
    password: 'Client@123',
    name: 'Bilal Ahmed',
    role: 'client',
    profile: { approval_status: 'approved', phone: '+92 333 7788992', location: 'Karachi' }
  },
  {
    email: 'ayesha.malik@example.com',
    password: 'Designer@123',
    name: 'Ayesha Malik',
    role: 'designer',
    profile: {
      approval_status: 'approved',
      bio: 'Residential architect with 6 years of experience designing energy-efficient homes across Punjab. Specialises in modern vernacular layouts and 3D walkthroughs.',
      skills: ['Residential Design', 'AutoCAD', 'SketchUp', '3D Rendering', 'Sustainable Design'],
      experience: '6 years — Lead Architect at FormWorks Studio, Lahore',
      education: 'B.Arch, National College of Arts (2019)',
      hourly_rate: 45,
      availability: 'available',
      completed_projects: 14,
      rating_average: 4.8,
      rating_count: 12
    }
  },
  {
    email: 'hamza.raza@example.com',
    password: 'Designer@123',
    name: 'Hamza Raza',
    role: 'designer',
    profile: {
      approval_status: 'approved',
      bio: 'Commercial and retail space designer. Delivers permit-ready drawings and detailed BOQs for offices, cafes and showrooms.',
      skills: ['Commercial Design', 'Revit', 'Interior Design', 'Construction Documents'],
      experience: '8 years — Senior Designer at Metro Consultants, Karachi',
      education: 'B.Arch, NED University (2017)',
      hourly_rate: 55,
      availability: 'busy',
      completed_projects: 21,
      rating_average: 4.6,
      rating_count: 18
    }
  },
  {
    email: 'zainab.qureshi@example.com',
    password: 'Designer@123',
    name: 'Zainab Qureshi',
    role: 'designer',
    profile: {
      approval_status: 'approved',
      bio: 'Landscape architect focused on courtyard gardens, rooftop greens and native planting plans for Pakistani climates.',
      skills: ['Landscape Design', 'Lumion', 'Site Planning', 'Irrigation Planning'],
      experience: '4 years — Landscape Consultant, Islamabad',
      education: 'M.Landscape Arch, UET Lahore (2021)',
      hourly_rate: 38,
      availability: 'available',
      completed_projects: 9,
      rating_average: 4.9,
      rating_count: 7
    }
  },
  {
    email: 'usman.tariq@example.com',
    password: 'Designer@123',
    name: 'Usman Tariq',
    role: 'designer',
    profile: {
      approval_status: 'approved',
      bio: 'Interior designer turning apartments and offices into functional, light-filled spaces. Strong at mood boards and furniture detailing.',
      skills: ['Interior Design', '3ds Max', 'Material Selection', 'Space Planning'],
      experience: '5 years — Founder, Studio Nine Interiors',
      education: 'B.Des, Indus Valley School (2020)',
      hourly_rate: 40,
      availability: 'available',
      completed_projects: 11,
      rating_average: 4.5,
      rating_count: 10
    }
  },
  {
    email: 'fatima.noor@example.com',
    password: 'Designer@123',
    name: 'Fatima Noor',
    role: 'designer',
    profile: {
      approval_status: 'pending',
      bio: 'Recent architecture graduate applying as a junior designer. Portfolio includes two university competition entries.',
      skills: ['AutoCAD', 'Rhino', 'Presentation Boards'],
      experience: 'Internship — 6 months at Arcadia Associates',
      education: 'B.Arch, University of Peshawar (2026)',
      hourly_rate: 20,
      availability: 'available',
      completed_projects: 0,
      rating_average: 0,
      rating_count: 0
    }
  }
];

const portfolioFor = (designerEmails) => ([
  {
    owner: 'ayesha.malik@example.com',
    title: 'Gulberg Courtyard Residence',
    description: '4,200 sq ft family home organised around a shaded central courtyard.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=90',
    project_url: 'https://www.archdaily.com/'
  },
  {
    owner: 'ayesha.malik@example.com',
    title: 'Model Town Renovation',
    description: 'Full interior and façade renovation of a 1980s villa.',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=90',
    project_url: 'https://www.archdaily.com/'
  },
  {
    owner: 'hamza.raza@example.com',
    title: 'Clifton Café Fit-out',
    description: 'Seaside café with an open kitchen and 90-seat dining floor.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=90',
    project_url: 'https://www.archdaily.com/'
  },
  {
    owner: 'zainab.qureshi@example.com',
    title: 'F-11 Rooftop Garden',
    description: 'Irrigated rooftop landscape with native shrubs and seating decks.',
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=90',
    project_url: 'https://www.archdaily.com/'
  },
  {
    owner: 'usman.tariq@example.com',
    title: 'DHA Studio Apartment',
    description: 'Compact 650 sq ft apartment with modular storage and warm finishes.',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=90',
    project_url: 'https://www.archdaily.com/'
  },
  {
    owner: 'fatima.noor@example.com',
    title: 'Competition: Hillside Community Centre',
    description: 'University competition entry — stepped community hall on a sloped site.',
    image: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=800&q=90',
    project_url: 'https://www.archdaily.com/'
  }
].filter((item) => designerEmails.includes(item.owner)));

// ---------------------------------------------------------------- run
const run = async () => {
  console.log('Seeding ArchConnect users...');

  const idsByEmail = {};
  for (const person of people) {
    const id = await ensureAuthUser(person);
    idsByEmail[person.email] = id;
    await upsertProfile({
      id,
      name: person.name,
      email: person.email,
      role: person.role,
      avatar: avatar(person.name),
      is_verified: person.role === 'designer' && person.profile.approval_status === 'approved',
      ...person.profile
    });
    console.log(`  ✔ ${person.role.padEnd(8)} ${person.email}`);
  }

  const adminId = idsByEmail['admin@archconnect.com'];
  const sara = idsByEmail['sara.khan@example.com'];
  const bilal = idsByEmail['bilal.ahmed@example.com'];
  const ayesha = idsByEmail['ayesha.malik@example.com'];
  const hamza = idsByEmail['hamza.raza@example.com'];
  const zainab = idsByEmail['zainab.qureshi@example.com'];
  const usman = idsByEmail['usman.tariq@example.com'];
  const fatima = idsByEmail['fatima.noor@example.com'];

  // Portfolio (replace previous seed rows only)
  const designerIds = [ayesha, hamza, zainab, usman, fatima];
  await clearSeedRows('portfolio', 'user_id', designerIds);
  const portfolioRows = portfolioFor(people.map((p) => p.email)).map((item) => ({
    user_id: idsByEmail[item.owner],
    title: item.title,
    description: item.description,
    image: item.image,
    project_url: item.project_url
  }));
  const { error: portfolioError } = await admin.from('portfolio').insert(portfolioRows);
  if (portfolioError) console.warn('Portfolio seed skipped:', portfolioError.message);

  // Requests (one per client)
  await clearSeedRows('requests', 'client_id', [sara, bilal]);
  const requestSeeds = [
    {
      title: 'Modern 10-marla house design in DHA Lahore',
      description: 'Need complete architectural drawings for a 10-marla double-storey residence: 5 bedrooms, 2 lounges, servant quarter, and a front elevation rendering.',
      category: 'residential',
      budget_min: 150000,
      budget_max: 250000,
      deadline: new Date(Date.now() + 30 * 864e5).toISOString(),
      location: 'DHA Phase 6, Lahore',
      requirements: ['3D elevation rendering', 'Full working drawings', 'Structure coordination'],
      status: 'open',
      client_id: sara
    },
    {
      title: 'Café interior fit-out in Karachi Clifton',
      description: 'Interior design for a 1,800 sq ft café: seating layout, counter design, lighting plan and material board. Permit drawings required.',
      category: 'interior',
      budget_min: 200000,
      budget_max: 320000,
      deadline: new Date(Date.now() + 45 * 864e5).toISOString(),
      location: 'Clifton Block 4, Karachi',
      requirements: ['Seating for 60', 'Lighting layout', 'BOQ preparation'],
      status: 'open',
      client_id: bilal
    }
  ];
  const { data: requestRows, error: requestError } = await admin
    .from('requests')
    .insert(requestSeeds)
    .select('id, client_id');
  if (requestError) console.warn('Request seed skipped:', requestError.message);

  // Projects: 3 completed (drives real stats) + 1 active, tied to client Sara / designers
  await clearSeedRows('messages', 'project_id', []);
  const projectSeeds = [
    { designer: ayesha, title: 'Cantt Family Residence', status: 'completed', budget: 210000, designerRating: 5, clientRating: 5, daysAgo: 90,
      reviewD: 'Ayesha delivered full working drawings ahead of schedule.',
      reviewC: 'Clear brief and prompt feedback throughout.' },
    { designer: hamza, title: 'Gulberg Office Fit-out', status: 'completed', budget: 300000, designerRating: 5, clientRating: 4, daysAgo: 60,
      reviewD: 'Hamza coordinated contractors and permits seamlessly.',
      reviewC: 'Smooth collaboration; minor delays in BOQ revisions.' },
    { designer: zainab, title: 'Bahria Rooftop Landscape', status: 'completed', budget: 120000, designerRating: 4, clientRating: 5, daysAgo: 30,
      reviewD: 'Zainab\'s planting plan transformed the rooftop.',
      reviewC: 'Great communication and detailed drawings.' },
    { designer: usman, title: 'DHA Studio Apartment Interior', status: 'active', budget: 140000, designerRating: null, clientRating: null, daysAgo: 7,
      reviewD: null, reviewC: null }
  ];

  const projectIds = (await admin.from('projects').select('id')).data?.map((p) => p.id) || [];
  await clearSeedRows('ratings', 'project_id', projectIds);
  await clearSeedRows('project_milestones', 'project_id', projectIds);
  await clearSeedRows('project_files', 'project_id', projectIds);
  await clearSeedRows('messages', 'project_id', projectIds);
  await clearSeedRows('projects', 'id', projectIds);

  const { data: projectRows, error: projectError } = await admin.from('projects').insert(
    projectSeeds.map((p) => ({
      title: p.title,
      description: `${p.title} — delivered through ArchConnect.`,
      client_id: p.designer === usman ? bilal : sara,
      designer_id: p.designer,
      budget_agreed: p.budget,
      budget_paid: p.status === 'completed' ? p.budget : 0,
      status: p.status,
      client_rating: p.clientRating,
      client_review: p.reviewC,
      designer_rating: p.designerRating,
      designer_review: p.reviewD,
      deadline: new Date(Date.now() + 60 * 864e5).toISOString(),
      completed_at: p.status === 'completed' ? new Date(Date.now() - p.daysAgo * 864e5).toISOString() : null,
      created_at: new Date(Date.now() - (p.daysAgo + 10) * 864e5).toISOString()
    }))
  ).select('id, client_id, designer_id, status');
  if (projectError) {
    console.warn('Project seed skipped:', projectError.message);
  }

  if (projectRows?.length) {
    // Ratings for completed projects (unique per project per rater)
    const ratingRows = [];
    projectRows.filter((p) => p.status === 'completed').forEach((p) => {
      ratingRows.push(
        { project_id: p.id, rated_by: p.client_id, rated_user: p.designer_id, rating: 5,
          review: 'Excellent designer — would hire again on ArchConnect.', communication: 5, quality: 5, professionalism: 5, timeliness: 5 },
        { project_id: p.id, rated_by: p.designer_id, rated_user: p.client_id, rating: 5,
          review: 'Clear requirements and reliable payments.', communication: 5, quality: 4, professionalism: 5, timeliness: 5 }
      );
    });
    const { error: ratingError } = await admin.from('ratings').insert(ratingRows);
    if (ratingError) console.warn('Rating seed skipped:', ratingError.message);

    // Milestones for the active project
    const active = projectRows.find((p) => p.status === 'active');
    if (active) {
      await admin.from('project_milestones').insert([
        { project_id: active.id, title: 'Concept & mood board', description: 'Two concept directions with material palette.', due_date: new Date(Date.now() + 7 * 864e5).toISOString(), status: 'completed', payment: 40000 },
        { project_id: active.id, title: 'Detailed layout', description: 'Final furniture plan and electrical layout.', due_date: new Date(Date.now() + 21 * 864e5).toISOString(), status: 'in-progress', payment: 60000 },
        { project_id: active.id, title: '3D views & handover', description: 'Four rendered views plus drawing set handover.', due_date: new Date(Date.now() + 45 * 864e5).toISOString(), status: 'pending', payment: 40000 }
      ]);

      // Conversation for the active project
      await admin.from('messages').insert([
        { project_id: active.id, sender_id: active.client_id, content: 'Hi! Sharing the apartment floor plan reference — the layout near the entrance is the priority.', created_at: new Date(Date.now() - 3 * 864e5).toISOString() },
        { project_id: active.id, sender_id: active.designer_id, content: 'Received it, thanks! I will have the first concept board ready before the milestone date.', created_at: new Date(Date.now() - 2 * 864e5).toISOString() },
        { project_id: active.id, sender_id: active.client_id, content: 'Perfect. Please keep the storage wall as discussed.', created_at: new Date(Date.now() - 1 * 864e5).toISOString() }
      ]);
    }
  }

  // Mark the pending designer so the admin approval flow has something to action
  await admin.from('user_profiles').update({ approval_status: 'pending' }).eq('id', fatima);

  console.log('\n✅ Seed complete. Accounts:');
  console.log('   admin    admin@archconnect.com       / Admin@12345');
  console.log('   client   sara.khan@example.com      / Client@123');
  console.log('   client   bilal.ahmed@example.com    / Client@123');
  console.log('   designer ayesha.malik@example.com   / Designer@123 (approved)');
  console.log('   designer hamza.raza@example.com     / Designer@123 (approved)');
  console.log('   designer zainab.qureshi@example.com / Designer@123 (approved)');
  console.log('   designer usman.tariq@example.com   / Designer@123 (approved)');
  console.log('   designer fatima.noor@example.com   / Designer@123 (PENDING admin approval)');
  process.exit(0);
};

run().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});
