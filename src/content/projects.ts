export type ProjectStatus = 'completed' | 'ongoing' | 'prototype';

export type ProjectCategory =
  | 'AI & Machine Learning'
  | 'Software & Applications'
  | 'Engineering & Robotics'
  | 'Hackathons & Experiments';

export interface ProjectRecord {
  id: string;
  name: string;
  category: ProjectCategory;
  summary: string;
  problem: string;
  technologies: string[];
  status: ProjectStatus;
  featured: boolean;
  boxColor: string;
  accentColor: string;
  labelInk: string;
  github?: string;
  demo?: string;
  note: string;
}

export const projects: ProjectRecord[] = [
  {
    id: 'signal-desk',
    name: 'SIGNAL DESK',
    category: 'AI & Machine Learning',
    summary:
      'Solo submission at Promptwaves (prompting hackathon by jsym.labs) — ranked in the Top 20. Built through structured multi-step prompting, review, and testing.',
    problem: 'Promptwaves hackathon challenge submission built solo under competition constraints.',
    technologies: ['AI Prompting', 'TypeScript', 'UI/UX'],
    status: 'completed',
    featured: true,
    boxColor: '#283E48',
    accentColor: '#D6A34C',
    labelInk: '#F6F1E7',
    github: 'https://github.com/Srinjoy-uWu/signal-desk',
    note: 'AI-assisted build — planned, guideline-driven, reviewed, and tested by Srinjoy Das.',
  },
  {
    id: 'late-submission',
    name: 'LATE SUBMISSION',
    category: 'Hackathons & Experiments',
    summary:
      '2nd Place (Solo) in GameJam — awarded best game design. Built live from scratch during the competition in just 6 hours.',
    problem: 'Designing and shipping a playable game solo inside a strict 6-hour live GameJam window.',
    technologies: ['Game Design', 'GameJam', 'Solo'],
    status: 'completed',
    featured: true,
    boxColor: '#A44E36',
    accentColor: '#EAD9BC',
    labelInk: '#F6F1E7',
    github: 'https://github.com/Srinjoy-uWu/Late_Submission',
    note: 'Live 6-hour solo build — 2nd place overall with best game design.',
  },
  {
    id: 'dronemap-v2',
    name: 'DRONEMAP v2.0',
    category: 'Engineering & Robotics',
    summary:
      'Smart India Hackathon (SIH) team project focused on drone mapping and aerial visualization workflows.',
    problem: 'Building an accessible mapping and visualization pipeline for drone-based SIH scenarios.',
    technologies: ['SIH', 'Mapping', 'Automation'],
    status: 'completed',
    featured: true,
    boxColor: '#365B49',
    accentColor: '#D5B778',
    labelInk: '#F6F1E7',
    github: 'https://github.com/Srinjoy-uWu/DroneMap-v2.0',
    note: 'AI-assisted implementation — architected, reviewed, and tested by the team.',
  },
  {
    id: 'tickflow',
    name: 'TICKFLOW',
    category: 'Software & Applications',
    summary:
      'An open-source TickTick-inspired task and productivity alternative built out of curiosity.',
    problem: 'Creating a clean, lightweight open-source alternative for everyday task management.',
    technologies: ['Web App', 'Open Source', 'UI/UX'],
    status: 'completed',
    featured: true,
    boxColor: '#514334',
    accentColor: '#D5B778',
    labelInk: '#F6F1E7',
    github: 'https://github.com/Srinjoy-uWu/TickFlow',
    note: 'AI-assisted build — directed with strict guidelines, reviewed, and tested by Srinjoy Das.',
  },
  {
    id: 'larp-it-till-you-make-it',
    name: 'LARP IT TILL YOU MAKE IT',
    category: 'Hackathons & Experiments',
    summary:
      'Creative prompathon submission built iteratively with structured AI prompting and hands-on testing.',
    problem: 'Rapidly turning a playful hackathon concept into a cohesive interactive submission.',
    technologies: ['Prompathon', 'AI Prompting', 'Prototype'],
    status: 'completed',
    featured: false,
    boxColor: '#9E4935',
    accentColor: '#D5B778',
    labelInk: '#F6F1E7',
    github: 'https://github.com/Srinjoy-uWu/Larp-It-Till-You-Make-It',
    note: 'AI-assisted build — planned, reviewed, and tested by Srinjoy Das.',
  },
  {
    id: 'project-ignis',
    name: 'PROJECT IGNIS',
    category: 'Hackathons & Experiments',
    summary:
      '2nd Place (Silver) at Enyugma ’26 GameJam, IIIT Bhagalpur — my 1st GameJam (36 hours). Served as Technical Lead & Architect in Unity 6, building real-time thermal logic (blue → neon orange emission) and hand-placed level design.',
    problem: 'Shipping a polished, difficulty-balanced 3D game in 36 hours using an AI-first asset pipeline (Meshy 3D + AI cinematics).',
    technologies: ['Unity 6', 'C#', 'Thermal Logic', 'Gemini AI'],
    status: 'completed',
    featured: true,
    boxColor: '#283E48',
    accentColor: '#EAD9BC',
    labelInk: '#F6F1E7',
    github: 'https://github.com/Srinjoy-uWu/Project-IGNIS-',
    note: '2nd Place at Enyugma ’26 (IIIT Bhagalpur) — praised for originality, mechanics, difficulty balance, and polish.',
  },
  {
    id: 'gambling-project-cli',
    name: 'GAMBLING PROJECT CLI',
    category: 'Software & Applications',
    summary:
      'Beginner-level command-line JavaScript project built while learning core JS fundamentals.',
    problem: 'Practicing JavaScript control flow, state, and user input in the terminal.',
    technologies: ['JavaScript', 'Node.js', 'CLI'],
    status: 'completed',
    featured: false,
    boxColor: '#365B49',
    accentColor: '#EAD9BC',
    labelInk: '#F6F1E7',
    github: 'https://github.com/Srinjoy-uWu/Gambling-Project-CLI',
    note: 'Early learning project in vanilla JavaScript.',
  },
];
