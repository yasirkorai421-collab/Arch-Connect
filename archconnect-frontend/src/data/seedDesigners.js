// Seed designer catalogue — mirrors the rows created by backend/scripts/seed.js.
// Used as a guaranteed-visible fallback whenever the API is unreachable or empty,
// so the marketplace never renders with no designers. Supabase data replaces it
// automatically once the backend returns rows.

const avatar = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1dbf73&color=fff`

export const seedDesigners = [
  {
    id: 'seed-ayesha-malik',
    name: 'Ayesha Malik',
    email: 'ayesha.malik@example.com',
    role: 'designer',
    specialization: 'Residential Architecture',
    avatar: avatar('Ayesha Malik'),
    bio: 'Residential architect with 6 years of experience designing energy-efficient homes across Punjab. Specialises in modern vernacular layouts and 3D walkthroughs.',
    skills: ['Residential Design', 'AutoCAD', 'SketchUp', '3D Rendering', 'Sustainable Design'],
    experience: '6 years — Lead Architect at FormWorks Studio, Lahore',
    education: 'B.Arch, National College of Arts (2019)',
    hourlyRate: 45,
    availability: 'available',
    rating: { average: 4.8, count: 12 },
    completedProjects: 14,
    approvalStatus: 'approved',
    portfolio: [
      {
        id: 'seed-portfolio-1',
        title: 'Gulberg Courtyard Residence',
        description: '4,200 sq ft family home organised around a shaded central courtyard with passive cooling.',
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=90',
        projectUrl: 'https://www.archdaily.com/'
      },
      {
        id: 'seed-portfolio-2',
        title: 'Model Town Renovation',
        description: 'Full interior and façade renovation of a 1980s villa, completed in 14 weeks.',
        image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=90',
        projectUrl: 'https://www.archdaily.com/'
      }
    ],
    reviews: [
      { clientName: 'Sara K.', rating: 5, comment: 'Delivered full working drawings ahead of schedule and handled revisions patiently.', date: '2026-11-18' },
      { clientName: 'Bilal A.', rating: 5, comment: 'Great 3D walkthroughs; the courtyard design solved our ventilation problem.', date: '2026-09-02' }
    ]
  },
  {
    id: 'seed-hamza-raza',
    name: 'Hamza Raza',
    email: 'hamza.raza@example.com',
    role: 'designer',
    specialization: 'Commercial & Retail Design',
    avatar: avatar('Hamza Raza'),
    bio: 'Commercial and retail space designer. Delivers permit-ready drawings and detailed BOQs for offices, cafes and showrooms.',
    skills: ['Commercial Design', 'Revit', 'Interior Design', 'Construction Documents'],
    experience: '8 years — Senior Designer at Metro Consultants, Karachi',
    education: 'B.Arch, NED University (2017)',
    hourlyRate: 55,
    availability: 'busy',
    rating: { average: 4.6, count: 18 },
    completedProjects: 21,
    approvalStatus: 'approved',
    portfolio: [
      {
        id: 'seed-portfolio-3',
        title: 'Clifton Café Fit-out',
        description: 'Seaside café with an open kitchen and a 90-seat dining floor overlooking the boulevard.',
        image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=90',
        projectUrl: 'https://www.archdaily.com/'
      }
    ],
    reviews: [
      { clientName: 'Sara K.', rating: 5, comment: 'Coordinated contractors and permits seamlessly from day one.', date: '2026-10-25' },
      { clientName: 'Bilal A.', rating: 4, comment: 'Excellent drawings; BOQ revisions took one extra round.', date: '2026-08-14' }
    ]
  },
  {
    id: 'seed-zainab-qureshi',
    name: 'Zainab Qureshi',
    email: 'zainab.qureshi@example.com',
    role: 'designer',
    specialization: 'Landscape Architecture',
    avatar: avatar('Zainab Qureshi'),
    bio: 'Landscape architect focused on courtyard gardens, rooftop greens and native planting plans for Pakistani climates.',
    skills: ['Landscape Design', 'Lumion', 'Site Planning', 'Irrigation Planning'],
    experience: '4 years — Landscape Consultant, Islamabad',
    education: 'M.Landscape Arch, UET Lahore (2021)',
    hourlyRate: 38,
    availability: 'available',
    rating: { average: 4.9, count: 7 },
    completedProjects: 9,
    approvalStatus: 'approved',
    portfolio: [
      {
        id: 'seed-portfolio-4',
        title: 'F-11 Rooftop Garden',
        description: 'Irrigated rooftop landscape with native shrubs, pergola shading and timber seating decks.',
        image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=90',
        projectUrl: 'https://www.archdaily.com/'
      }
    ],
    reviews: [
      { clientName: 'Sara K.', rating: 5, comment: 'Her planting plan transformed our rooftop into a usable room.', date: '2026-12-05' }
    ]
  },
  {
    id: 'seed-usman-tariq',
    name: 'Usman Tariq',
    email: 'usman.tariq@example.com',
    role: 'designer',
    specialization: 'Interior Design',
    avatar: avatar('Usman Tariq'),
    bio: 'Interior designer turning apartments and offices into functional, light-filled spaces. Strong at mood boards and furniture detailing.',
    skills: ['Interior Design', '3ds Max', 'Material Selection', 'Space Planning'],
    experience: '5 years — Founder, Studio Nine Interiors',
    education: 'B.Des, Indus Valley School (2020)',
    hourlyRate: 40,
    availability: 'available',
    rating: { average: 4.5, count: 10 },
    completedProjects: 11,
    approvalStatus: 'approved',
    portfolio: [
      {
        id: 'seed-portfolio-5',
        title: 'DHA Studio Apartment',
        description: 'Compact 650 sq ft apartment with modular storage, warm oak finishes and layered lighting.',
        image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=90',
        projectUrl: 'https://www.archdaily.com/'
      }
    ],
    reviews: [
      { clientName: 'Bilal A.', rating: 5, comment: 'Clear mood boards and the final space feels bigger than the plan suggests.', date: '2026-11-30' },
      { clientName: 'Sara K.', rating: 4, comment: 'Great detailing; one lighting plan revision was needed.', date: '2026-07-19' }
    ]
  },
  {
    id: 'seed-fatima-noor',
    name: 'Fatima Noor',
    email: 'fatima.noor@example.com',
    role: 'designer',
    specialization: 'Junior Architectural Designer',
    avatar: avatar('Fatima Noor'),
    bio: 'Recent architecture graduate with strong drafting skills. Portfolio includes two university competition entries and a six-month internship at Arcadia Associates.',
    skills: ['AutoCAD', 'Rhino', 'Presentation Boards'],
    experience: 'Internship — 6 months at Arcadia Associates',
    education: 'B.Arch, University of Peshawar (2026)',
    hourlyRate: 20,
    availability: 'available',
    rating: { average: 0, count: 0 },
    completedProjects: 0,
    approvalStatus: 'pending',
    portfolio: [
      {
        id: 'seed-portfolio-6',
        title: 'Competition: Hillside Community Centre',
        description: 'Stepped community hall on a sloped site — shortlisted university competition entry.',
        image: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=800&q=90',
        projectUrl: 'https://www.archdaily.com/'
      }
    ],
    reviews: []
  }
]

// Only approved designers appear in public listings (matches backend rule)
export const approvedSeedDesigners = seedDesigners.filter(
  (designer) => designer.approvalStatus === 'approved'
)

// Numbers mirroring the seeded database so the hero never shows fake counts:
// real approved designers: 4 (Fatima is pending), completed projects: 3,
// ratings: 6 rows averaging 5.0
export const seedStats = {
  designers: approvedSeedDesigners.length,
  projectsCompleted: 3,
  projectsTotal: 4,
  openRequests: 2,
  averageRating: 5,
  ratingsCount: 6
}

export default seedDesigners
