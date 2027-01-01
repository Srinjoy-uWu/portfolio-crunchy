export type DistrictId =
  | 'overview'
  | 'life'
  | 'campus'
  | 'projects'
  | 'creative'
  | 'contact'
  | 'career'
  | 'aspirations';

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

export interface StreetFiller {
  id: string;
  kind: 'building' | 'tree';
  label: string;
  subtitle?: string;
  spriteSrc: string;
  width: number;
  height: number;
  worldX: number;
  worldY: number;
  worldWidth: number;
  worldZ: number;
  flip?: boolean;
  lantern?: boolean;
}

export interface WorldNpc {
  id: string;
  name: string;
  role: string;
  tintFilter: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  speedSec: number;
  line: string;
}

// Exact 16:9 ratio matching public/assets/worlds/street-base.jpg.
export const WORLD_W = 4000;
export const WORLD_H = 2250;

export const LAMP_POINTS: { id: string; x: number; y: number }[] = [
  { id: 'lamp-1', x: 157, y: 1070 },
  { id: 'lamp-2', x: 502, y: 1216 },
  { id: 'lamp-3', x: 989, y: 1456 },
  { id: 'lamp-4', x: 1827, y: 1583 },
  { id: 'lamp-5', x: 2744, y: 2138 },
  { id: 'lamp-6', x: 2678, y: 1172 },
  { id: 'lamp-7', x: 3081, y: 985 },
  { id: 'lamp-8', x: 3435, y: 1914 },
  { id: 'lamp-9', x: 2438, y: 1784 },
  { id: 'lamp-10', x: 2921, y: 1505 },
  { id: 'lamp-11', x: 3532, y: 1224 },
];

export const allCityLandmarks: StreetHotspot[] = [
  {
    id: 'hs-life',
    districtId: 'life',
    label: 'Life',
    subtitle: 'Birbhum, West Bengal & Journey',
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
    worldX: 105,
    worldY: 610,
    worldWidth: 460,
    worldZ: 12,
    accentHex: '#9E4935',
    interiorRooms: [
      { id: 'home', title: 'Roots & Background', role: 'Birbhum, West Bengal', description: 'Short introduction and verified personal story.' },
      { id: 'school', title: 'School Years', role: 'Classes 1–12', description: 'Academic milestones and school memories.' },
      { id: 'hobbies', title: 'Hobbies & Interests', role: 'Beyond Work', description: 'Sports, gaming, and creative interests.' },
    ],
  },
  {
    id: 'hs-library',
    districtId: 'campus',
    label: 'Vikramshila Central Library',
    subtitle: 'IIIT Bhagalpur, Bihar, India',
    detail: 'Opens Campus — coursework, workshops, labs, and engineering learning.',
    tag: 'CAMPUS',
    spriteSrc: '/assets/worlds/library.png',
    width: 860,
    height: 844,
    leftPct: 0,
    bottomPct: 0,
    widthPct: 0,
    zIndex: 2,
    depth: 0.8,
    pinX: 50,
    pinY: 62,
    worldX: 1590,
    worldY: 201,
    worldWidth: 455,
    worldZ: 11,
    accentHex: '#283E48',
    interiorRooms: [
      { id: 'library', title: 'Vikramshila Central Library', role: 'Campus Hub', description: 'Books, papers, and technical foundations currently being explored.' },
      { id: 'academic', title: 'Academic Block', role: 'IIIT Bhagalpur', description: 'B.Tech Mechatronics, Robotics & Automation coursework.' },
      { id: 'workshop', title: 'Mechanical Workshop', role: 'Hardware & Builds', description: 'Hands-on fabrication, drones, IoT, and prototyping labs.' },
      { id: 'lab', title: 'Computing Lab', role: 'Software & AI', description: 'C++, DSA, Python, ML, DL, and AI engineering study.' },
    ],
  },
  {
    id: 'hs-projects',
    districtId: 'projects',
    label: 'Projects',
    subtitle: 'Selected Builds & Experiments',
    detail: 'Browse projects and open any item inside the interactive 3D tablet preview.',
    tag: 'PROJECTS',
    spriteSrc: '/assets/worlds/bazaar.png',
    width: 818,
    height: 829,
    leftPct: 15,
    bottomPct: 29,
    widthPct: 39,
    zIndex: 2,
    depth: 0.75,
    pinX: 48,
    pinY: 56,
    worldX: 869,
    worldY: 762,
    worldWidth: 520,
    worldZ: 17,
    accentHex: '#B65C3D',
    interiorRooms: [
      { id: 'aisle-ai', title: 'AI & ML', role: 'Category', description: 'Machine learning and intelligent tool experiments.' },
      { id: 'aisle-sw', title: 'Software', role: 'Category', description: 'Web apps, interfaces, and interactive tools.' },
      { id: 'aisle-eng', title: 'Engineering', role: 'Category', description: 'Mechanical, robotics, and automation work.' },
      { id: 'aisle-hack', title: 'Hackathons', role: 'Category', description: 'Rapid prototypes and game jam builds.' },
    ],
  },
  {
    id: 'hs-creative',
    districtId: 'creative',
    label: 'Creative',
    subtitle: 'Design & Visual Work',
    detail: 'Graphic design, posters, photography, edits, and visual experiments.',
    tag: 'CREATIVE',
    spriteSrc: '/assets/worlds/shilpa.png',
    width: 733,
    height: 877,
    leftPct: 56,
    bottomPct: 51,
    widthPct: 29,
    zIndex: 2,
    depth: 0.9,
    pinX: 58,
    pinY: 48,
    worldX: 1731,
    worldY: 787,
    worldWidth: 445,
    worldZ: 16,
    accentHex: '#365B49',
    interiorRooms: [
      { id: 'posters', title: 'Posters & Graphics', role: 'Design', description: 'Layouts, typography posters, and editorial pieces.' },
      { id: 'experiments', title: 'Visual Studies', role: 'Lab', description: 'Packaging, shaders, and surface explorations.' },
    ],
  },
  {
    id: 'hs-contact',
    districtId: 'contact',
    label: 'Contact',
    subtitle: 'About, Updates & Social Links',
    detail: 'Quick introduction, updates, GitHub, LinkedIn, and email.',
    tag: 'CONTACT',
    spriteSrc: '/assets/worlds/adda.png',
    width: 783,
    height: 867,
    leftPct: 68,
    bottomPct: 10,
    widthPct: 25,
    zIndex: 4,
    depth: 1.25,
    pinX: 46,
    pinY: 62,
    worldX: 2972,
    worldY: 340,
    worldWidth: 380,
    worldZ: 24,
    accentHex: '#D6A34C',
    interiorRooms: [
      { id: 'about', title: 'About', role: 'Intro', description: 'Short personal note and current interests.' },
      { id: 'links', title: 'Social Profiles', role: 'Links', description: 'Verified GitHub, LinkedIn, and email.' },
    ],
  },
  {
    id: 'hs-career',
    districtId: 'career',
    label: 'Career',
    subtitle: 'Resume, Skills & Direction',
    detail: 'Technical skills, experience, resume, and professional path.',
    tag: 'CAREER',
    spriteSrc: '/assets/worlds/tram.png',
    width: 648,
    height: 636,
    leftPct: 4,
    bottomPct: 3,
    widthPct: 31,
    zIndex: 5,
    depth: 1.45,
    pinX: 52,
    pinY: 56,
    worldX: 457,
    worldY: 1356,
    worldWidth: 470,
    worldZ: 26,
    accentHex: '#D6A34C',
    interiorRooms: [
      { id: 'skills', title: 'Skills & Stack', role: 'Capabilities', description: 'Languages, tools, and topics currently being learned.' },
      { id: 'resume', title: 'Resume', role: 'CV', description: 'View or download the latest approved resume PDF.' },
    ],
  },
  {
    id: 'hs-aspirations',
    districtId: 'aspirations',
    label: 'Plans & Goals',
    subtitle: 'Plans and Goals',
    detail: 'Long-term plans and goals — kept blank for now.',
    tag: 'PLANS & GOALS',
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
    worldX: 2382,
    worldY: 1408,
    worldWidth: 495,
    worldZ: 23,
    accentHex: '#283E48',
    interiorRooms: [
      { id: 'goals', title: 'Plans and Goals', role: 'Future Direction', description: 'Kept blank for now.' },
    ],
  },
];

export const streetFillers: StreetFiller[] = [
  {
    id: 'campus-workshop',
    kind: 'building',
    label: 'Mechanical Workshop',
    subtitle: 'IIIT Bhagalpur',
    spriteSrc: '/assets/worlds/workshop.png',
    width: 780,
    height: 708,
    worldX: 731,
    worldY: 378,
    worldWidth: 430,
    worldZ: 10,
    lantern: true,
  },
  {
    id: 'campus-academic',
    kind: 'building',
    label: 'Academic Block',
    subtitle: 'IIIT Bhagalpur',
    spriteSrc: '/assets/worlds/academic.png',
    width: 860,
    height: 670,
    worldX: 1394,
    worldY: 609,
    worldWidth: 480,
    worldZ: 10,
    lantern: true,
  },
  {
    id: 'campus-admin',
    kind: 'building',
    label: 'Administrative Building',
    subtitle: 'IIIT Bhagalpur',
    spriteSrc: '/assets/worlds/admin-block.png',
    width: 815,
    height: 714,
    worldX: 2043,
    worldY: 305,
    worldWidth: 430,
    worldZ: 11,
    flip: true,
    lantern: true,
  },
  {
    id: 'campus-kbh',
    kind: 'building',
    label: 'KBH Hostel',
    subtitle: 'IIIT Bhagalpur',
    spriteSrc: '/assets/worlds/hostel.png',
    width: 580,
    height: 760,
    worldX: 2453,
    worldY: 342,
    worldWidth: 330,
    worldZ: 9,
    lantern: true,
  },
  {
    id: 'campus-kgh',
    kind: 'building',
    label: 'KGH Girls Hostel',
    subtitle: 'IIIT Bhagalpur',
    spriteSrc: '/assets/worlds/girls-hostel.png',
    width: 695,
    height: 780,
    worldX: 1186,
    worldY: 160,
    worldWidth: 360,
    worldZ: 9,
    lantern: true,
  },
  {
    id: 'heritage-station',
    kind: 'building',
    label: 'Railway Station',
    subtitle: 'Heritage Terminus',
    spriteSrc: '/assets/worlds/station.png',
    width: 900,
    height: 878,
    worldX: 2862,
    worldY: 1175,
    worldWidth: 520,
    worldZ: 28,
    flip: true,
    lantern: true,
  },
  {
    id: 'chai-tapri-1',
    kind: 'building',
    label: 'Chai ki Tapri',
    subtitle: 'Roadside Tea Stall',
    spriteSrc: '/assets/worlds/adda.png',
    width: 783,
    height: 867,
    worldX: 2622,
    worldY: 769,
    worldWidth: 175,
    worldZ: 17,
    lantern: true,
  },
  {
    id: 'row-house-1',
    kind: 'building',
    label: 'Courtyard Residence',
    spriteSrc: '/assets/worlds/row-house.png',
    width: 449,
    height: 640,
    worldX: 480,
    worldY: 690,
    worldWidth: 270,
    worldZ: 14,
  },
  {
    id: 'row-house-2',
    kind: 'building',
    label: 'Terracotta House',
    spriteSrc: '/assets/worlds/row-house.png',
    width: 449,
    height: 640,
    worldX: 2303,
    worldY: 702,
    worldWidth: 265,
    worldZ: 25,
    flip: true,
  },
  {
    id: 'row-house-3',
    kind: 'building',
    label: 'Veranda Residence',
    spriteSrc: '/assets/worlds/row-house.png',
    width: 449,
    height: 640,
    worldX: 1427,
    worldY: 1120,
    worldWidth: 255,
    worldZ: 26,
  },
  {
    id: 'tree-1',
    kind: 'tree',
    label: 'Banyan Tree',
    spriteSrc: '/assets/worlds/tree.png',
    width: 482,
    height: 520,
    worldX: 1277,
    worldY: 1139,
    worldWidth: 205,
    worldZ: 15,
  },
  {
    id: 'tree-2',
    kind: 'tree',
    label: 'Courtyard Tree',
    spriteSrc: '/assets/worlds/tree.png',
    width: 482,
    height: 520,
    worldX: 717,
    worldY: 871,
    worldWidth: 195,
    worldZ: 18,
  },
  {
    id: 'tree-3',
    kind: 'tree',
    label: 'Campus Shade Tree',
    spriteSrc: '/assets/worlds/tree.png',
    width: 482,
    height: 520,
    worldX: 2142,
    worldY: 917,
    worldWidth: 190,
    worldZ: 16,
  },
  {
    id: 'tree-4',
    kind: 'tree',
    label: 'Avenue Tree',
    spriteSrc: '/assets/worlds/tree.png',
    width: 482,
    height: 520,
    worldX: 2792,
    worldY: 631,
    worldWidth: 195,
    worldZ: 24,
  },
];

export const mainStreetHotspots: StreetHotspot[] = allCityLandmarks.filter(
  (l) => l.widthPct > 0
);

export const worldNpcs: WorldNpc[] = [
  {
    id: 'npc-nw-1',
    name: 'Visitor',
    role: 'West Footpath',
    tintFilter: 'hue-rotate(155deg) saturate(0.84)',
    startX: 280,
    startY: 985,
    endX: 1180,
    endY: 1390,
    speedSec: 18,
    line: 'Follow the tracks west for Career, or step up toward Projects.',
  },
  {
    id: 'npc-nw-2',
    name: 'Scholar',
    role: 'West Footpath',
    tintFilter: 'hue-rotate(-24deg) saturate(0.92)',
    startX: 620,
    startY: 1140,
    endX: 1320,
    endY: 1455,
    speedSec: 21,
    line: 'Morning breeze always feels nicest by the alpana corner.',
  },
  {
    id: 'npc-ne-1',
    name: 'Student',
    role: 'Campus Footpath',
    tintFilter: 'none',
    startX: 1680,
    startY: 1410,
    endX: 3020,
    endY: 805,
    speedSec: 22,
    line: 'Head north inside the courtyard for Vikramshila Central Library & Academic Block.',
  },
  {
    id: 'npc-ne-2',
    name: 'Hosteler',
    role: 'Campus Footpath',
    tintFilter: 'hue-rotate(85deg) saturate(0.75)',
    startX: 2380,
    startY: 1095,
    endX: 3560,
    endY: 565,
    speedSec: 24,
    line: 'Walking back from the Mechanical Workshop to KBH Hostel.',
  },
  {
    id: 'npc-ne-3',
    name: 'Reader',
    role: 'Campus Footpath',
    tintFilter: 'hue-rotate(200deg) saturate(0.7)',
    startX: 1940,
    startY: 1295,
    endX: 2880,
    endY: 870,
    speedSec: 26,
    line: 'Check out the Vikramshila Central Library to open the Campus view.',
  },
  {
    id: 'npc-east-1',
    name: 'Passerby',
    role: 'Avenue Footpath',
    tintFilter: 'hue-rotate(36deg) saturate(0.9)',
    startX: 2360,
    startY: 1500,
    endX: 3340,
    endY: 1060,
    speedSec: 20,
    line: 'Contact, Plans & Goals, and the Railway Station sit along the east island.',
  },
  {
    id: 'npc-east-2',
    name: 'Commuter',
    role: 'Station Approach',
    tintFilter: 'hue-rotate(120deg) saturate(0.72)',
    startX: 2740,
    startY: 1330,
    endX: 3680,
    endY: 905,
    speedSec: 19,
    line: 'Grab a cup from the Chai ki Tapri on your way across!',
  },
  {
    id: 'npc-courtyard',
    name: 'Explorer',
    role: 'Courtyard Walk',
    tintFilter: 'hue-rotate(-55deg) saturate(0.85)',
    startX: 1060,
    startY: 1320,
    endX: 1780,
    endY: 1350,
    speedSec: 17,
    line: 'Press 1, 2, or 3 anytime to shift between Day, Dusk, and Night.',
  },
];
