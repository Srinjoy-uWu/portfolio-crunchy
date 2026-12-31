export type DistrictId =
  | 'main-street'
  | 'bazaar'
  | 'adda'
  | 'shilpa'
  | 'bhagalpur-para'
  | 'shantiniketan-para'
  | 'riverfront'
  | 'station';

export interface StreetHotspot {
  id: string;
  districtId: DistrictId;
  label: string;
  subtitle: string;
  detail: string;
  tag: string;
  spriteSrc: string;
  width: number;
  height: number;
  leftPct: number;
  bottomPct: number;
  widthPct: number;
  zIndex: number;
  depth: number;
  pinX: number;
  pinY: number;
  worldX: number;
  worldY: number;
  worldWidth: number;
  worldZ: number;
  accentHex: string;
  interiorRooms: { id: string; title: string; role: string; description: string }[];
}

export interface WorldNpc {
  id: string;
  name: string;
  role: string;
  color: string;
  accent: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  speedSec: number;
  line: string;
}

export const WORLD_W = 2640;
export const WORLD_H = 1520;
export const WALL_PAD = 120;

export const allCityLandmarks: StreetHotspot[] = [
  {
    id: 'hs-bari',
    districtId: 'shantiniketan-para',
    label: 'Life',
    subtitle: 'Personal Journey & Interests',
    detail: 'Background, school years, hobbies, and selected memories.',
    tag: 'LIFE',
    spriteSrc: '/assets/worlds/bari.png',
    width: 925,
    height: 692,
    leftPct: 0,
    bottomPct: 0,
    widthPct: 0,
    zIndex: 1,
    depth: 0.7,
    pinX: 50,
    pinY: 50,
    worldX: 290,
    worldY: 265,
    worldWidth: 460,
    worldZ: 10,
    accentHex: '#9E4935',
    interiorRooms: [
      { id: 'home', title: 'Roots & Background', role: 'Life', description: 'Short introduction and verified personal story.' },
      { id: 'school', title: 'School Years', role: 'Classes 1–12', description: 'Four stages ready for verified details and memories.' },
      { id: 'hobbies', title: 'Hobbies & Interests', role: 'Beyond Work', description: 'Sports, gaming, and creative interests.' },
      { id: 'memories', title: 'Selected Moments', role: 'Gallery', description: 'Approved photos and personal milestones.' },
    ],
  },
  {
    id: 'hs-college',
    districtId: 'bhagalpur-para',
    label: 'Campus',
    subtitle: 'IIIT Bhagalpur, Bihar, India',
    detail: 'Engineering coursework, practical workshops, labs, and technical learning.',
    tag: 'EDUCATION',
    spriteSrc: '/assets/worlds/college.png',
    width: 894,
    height: 708,
    leftPct: 0,
    bottomPct: 0,
    widthPct: 0,
    zIndex: 2,
    depth: 0.8,
    pinX: 50,
    pinY: 50,
    worldX: 1185,
    worldY: 220,
    worldWidth: 470,
    worldZ: 11,
    accentHex: '#A44E36',
    interiorRooms: [
      { id: 'gate', title: 'IIIT Bhagalpur', role: 'Current Institute', description: 'Current engineering education and academic focus.' },
      { id: 'workshop', title: 'Workshop', role: 'Engineering', description: 'Mechanical & Automation interests and practical builds.' },
      { id: 'lab', title: 'Computer Lab', role: 'Software & AI', description: 'C++, DSA, Python, ML, DL, and AI engineering study.' },
      { id: 'library', title: 'Library', role: 'Learning', description: 'Subjects and resources currently being explored.' },
    ],
  },
  {
    id: 'hs-bazaar',
    districtId: 'bazaar',
    label: 'Projects',
    subtitle: 'Selected Builds & Experiments',
    detail: 'Browse projects and open any item inside the interactive 3D tablet preview.',
    tag: 'PROJECTS',
    spriteSrc: '/assets/worlds/bazaar.png',
    width: 818,
    height: 829,
    leftPct: 16,
    bottomPct: 33,
    widthPct: 38,
    zIndex: 2,
    depth: 0.75,
    pinX: 48,
    pinY: 56,
    worldX: 725,
    worldY: 365,
    worldWidth: 495,
    worldZ: 14,
    accentHex: '#B65C3D',
    interiorRooms: [
      { id: 'aisle-ai', title: 'AI & ML', role: 'Category', description: 'Machine learning and intelligent tool experiments.' },
      { id: 'aisle-sw', title: 'Software', role: 'Category', description: 'Web apps, interfaces, and interactive tools.' },
      { id: 'aisle-eng', title: 'Engineering', role: 'Category', description: 'Mechanical, robotics, and automation work.' },
      { id: 'aisle-hack', title: 'Hackathons', role: 'Category', description: 'Rapid prototypes and experiments.' },
    ],
  },
  {
    id: 'hs-shilpa',
    districtId: 'shilpa',
    label: 'Creative',
    subtitle: 'Design & Visual Work',
    detail: 'Graphic design, posters, photography, edits, and visual experiments.',
    tag: 'CREATIVE',
    spriteSrc: '/assets/worlds/shilpa.png',
    width: 733,
    height: 877,
    leftPct: 60,
    bottomPct: 30,
    widthPct: 30,
    zIndex: 3,
    depth: 0.9,
    pinX: 58,
    pinY: 48,
    worldX: 1645,
    worldY: 295,
    worldWidth: 435,
    worldZ: 15,
    accentHex: '#365B49',
    interiorRooms: [
      { id: 'posters', title: 'Posters & Graphics', role: 'Design', description: 'Layouts, typography posters, and editorial pieces.' },
      { id: 'photo', title: 'Photography', role: 'Visuals', description: 'Curated photographs and edits once supplied.' },
      { id: 'experiments', title: 'Visual Studies', role: 'Lab', description: 'Packaging, shaders, and surface explorations.' },
    ],
  },
  {
    id: 'hs-adda',
    districtId: 'adda',
    label: 'Contact',
    subtitle: 'About, Updates & Social Links',
    detail: 'Quick introduction, updates, GitHub, LinkedIn, and email.',
    tag: 'CONTACT',
    spriteSrc: '/assets/worlds/adda.png',
    width: 783,
    height: 867,
    leftPct: 58,
    bottomPct: 8,
    widthPct: 22,
    zIndex: 4,
    depth: 1.25,
    pinX: 46,
    pinY: 62,
    worldX: 1290,
    worldY: 700,
    worldWidth: 350,
    worldZ: 19,
    accentHex: '#D6A34C',
    interiorRooms: [
      { id: 'about', title: 'About', role: 'Intro', description: 'Short personal note and current interests.' },
      { id: 'updates', title: 'Updates', role: 'Notes', description: 'Latest verified milestones and announcements.' },
      { id: 'links', title: 'Social Profiles', role: 'Links', description: 'Verified GitHub, LinkedIn, and email.' },
    ],
  },
  {
    id: 'hs-tram',
    districtId: 'station',
    label: 'Career',
    subtitle: 'Resume, Skills & Direction',
    detail: 'Technical skills, experience, resume, and professional path.',
    tag: 'CAREER',
    spriteSrc: '/assets/worlds/tram.png',
    width: 648,
    height: 636,
    leftPct: 7,
    bottomPct: 6,
    widthPct: 29,
    zIndex: 5,
    depth: 1.45,
    pinX: 52,
    pinY: 56,
    worldX: 410,
    worldY: 795,
    worldWidth: 425,
    worldZ: 22,
    accentHex: '#D6A34C',
    interiorRooms: [
      { id: 'skills', title: 'Skills & Stack', role: 'Capabilities', description: 'Languages, tools, and topics currently being learned.' },
      { id: 'resume', title: 'Resume', role: 'CV', description: 'View or download the latest approved resume PDF.' },
    ],
  },
  {
    id: 'hs-ghat',
    districtId: 'riverfront',
    label: 'Aspirations',
    subtitle: 'Future Plans & Goals',
    detail: 'Long-term direction across engineering, investing, ventures, and life.',
    tag: 'ASPIRATIONS',
    spriteSrc: '/assets/worlds/ghat.png',
    width: 893,
    height: 902,
    leftPct: 0,
    bottomPct: 0,
    widthPct: 0,
    zIndex: 6,
    depth: 1.35,
    pinX: 50,
    pinY: 50,
    worldX: 1825,
    worldY: 685,
    worldWidth: 500,
    worldZ: 21,
    accentHex: '#283E48',
    interiorRooms: [
      { id: 'goals', title: 'Future Direction', role: 'Goals (Not Milestones)', description: 'AI engineering growth, financial independence, future ventures, restaurant dream, and mountain home.' },
    ],
  },
];

export const mainStreetHotspots: StreetHotspot[] = allCityLandmarks.filter(
  (l) => l.widthPct > 0
);

export const worldNpcs: WorldNpc[] = [
  {
    id: 'npc-student',
    name: 'Visitor',
    role: 'Campus Route',
    color: '#283E48',
    accent: '#D5B778',
    startX: 980,
    startY: 500,
    endX: 1410,
    endY: 500,
    speedSec: 11,
    line: 'Head north for Campus — IIIT Bhagalpur, Bihar, India.',
  },
  {
    id: 'npc-shopper',
    name: 'Explorer',
    role: 'Projects',
    color: '#A44E36',
    accent: '#EAD9BC',
    startX: 480,
    startY: 625,
    endX: 930,
    endY: 625,
    speedSec: 13,
    line: 'Open Projects to inspect builds on the interactive 3D tablet.',
  },
  {
    id: 'npc-tea',
    name: 'Passerby',
    role: 'Contact & Aspirations',
    color: '#365B49',
    accent: '#D6A34C',
    startX: 1180,
    startY: 880,
    endX: 1580,
    endY: 830,
    speedSec: 14,
    line: 'Tap 1, 2, or 3 to switch between Day, Dusk, and Night lighting.',
  },
];
