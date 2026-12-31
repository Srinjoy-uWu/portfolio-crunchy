export interface EducationEntry {
  id: string;
  institution: string;
  program: string;
  period: string;
  location: string;
  grade: string;
  status: 'Current' | 'Completed';
}

export interface ExperienceEntry {
  id: string;
  org: string;
  role: string;
  period: string;
  detail: string;
}

export interface CertificationEntry {
  id: string;
  title: string;
  issuer: string;
  meta: string;
}

export interface SkillGroup {
  id: string;
  label: string;
  tier: 'Learning';
  items: string[];
}

export interface SocialLinkItem {
  id: string;
  label: string;
  handle: string;
  url: string;
}

export const educationEntries: EducationEntry[] = [
  {
    id: 'iiit-bhagalpur',
    institution: 'Indian Institute of Information Technology Bhagalpur',
    program: 'B.Tech — Mechatronics, Robotics, and Automation Engineering',
    period: 'Aug 2025 – Sep 2029',
    location: 'Bhagalpur, Bihar, India',
    grade: '8 CGPA',
    status: 'Current',
  },
  {
    id: 'purv-international',
    institution: 'Purv International School',
    program: 'Class 12',
    period: 'May 2022 – Apr 2024',
    location: 'India',
    grade: '84.2%',
    status: 'Completed',
  },
  {
    id: 'st-teresas',
    institution: "St. Teresa's School",
    program: 'Class 10',
    period: 'Jun 2019 – Apr 2022',
    location: 'India',
    grade: '96%',
    status: 'Completed',
  },
];

export const experienceEntries: ExperienceEntry[] = [
  {
    id: 'pyc',
    org: 'PyC Coding Club, IIIT Bhagalpur',
    role: 'Lead (prev. Member Sep 2025 – Jun 2026)',
    period: 'Jul 2026 – Present',
    detail: 'Leading club activities, C/C++ coding community, algorithms, and design/social media efforts.',
  },
  {
    id: 'adhyaay',
    org: 'Adhyaay, IIIT Bhagalpur',
    role: 'Mentor (prev. Mentee)',
    period: 'Aug 2026 – Present',
    detail: 'Student mentoring and counseling for peers.',
  },
  {
    id: 'tedx',
    org: 'TEDxIIIT Bhagalpur',
    role: 'Team Member',
    period: 'Mar 2026 – Apr 2026',
    detail: 'Designed visual identity, speaker reveals, and standees for the inaugural TEDx event.',
  },
  {
    id: 'vector',
    org: 'VECTOR — The Game Development Club',
    role: 'Member',
    period: 'Feb 2026 – Jun 2026',
    detail: 'Unity and C# game development club member.',
  },
  {
    id: 'devc',
    org: 'DevC, IIIT Bhagalpur',
    role: 'Member',
    period: 'Sep 2025 – Jun 2026',
    detail: 'HTML5, CSS, and JavaScript web fundamentals.',
  },
];

export const certifications: CertificationEntry[] = [
  { id: 'ignis-enyugma', title: 'Enyugma ’26 GameJam — 2nd Place (Silver)', issuer: 'IIIT Bhagalpur · Project IGNIS (Team Lead, Unity 6)', meta: '36-hour build · 1st GameJam' },
  { id: 'late-sub', title: 'GameJam — 2nd Place (Solo)', issuer: 'Live 6-hour competition', meta: 'Best Game Design' },
  { id: 'promptwaves', title: 'Promptwaves — Top 20 (Solo)', issuer: 'jsym.labs', meta: 'Signal Desk submission' },
  { id: 'flytium', title: 'Drone & IoT Technology Workshop', issuer: 'Flytium Drones Pvt. Ltd. & MAE Dept, IIIT Bhagalpur', meta: '3–4 Apr · Assembly, IoT sensors & flying' },
  { id: 'annadata', title: 'Ideathon — Annadata (Farmer-to-Consumer)', issuer: 'AlgoZenith Chapter, IIIT Bhagalpur', meta: 'Team participation certificate' },
  { id: 'ordered-code', title: 'Ordered_Code — Ranked 16th', issuer: 'PyC Coding Club, IIIT Bhagalpur', meta: 'Certificate of Excellence · IIITBH/SW/TB/2026/61' },
  { id: 'unordered-code', title: 'Unordered_Code — Ranked 6th', issuer: 'PyC Coding Club, IIIT Bhagalpur', meta: 'First offline CP contest · IIITBH/SW/TB/2025/20' },
  { id: 'kaggle-py', title: 'Python Certification', issuer: 'Kaggle', meta: 'Issued Jun 2026' },
  { id: 'google-prompt', title: 'Google Prompting Essentials', issuer: 'Google', meta: 'Issued Jun 2026 · ID D4L069MJH71E' },
  { id: 'google-ai', title: 'Google AI Essentials Specialization', issuer: 'Google', meta: 'Issued May 2026 · ID EM55ECJVNWCI' },
  { id: 'cs50', title: "CS50's Introduction to Computer Science", issuer: 'edX', meta: 'C & Data Structures' },
];

export const spokenLanguages = [
  { language: 'Bengali', level: 'Native' },
  { language: 'Hindi', level: 'Fluent' },
  { language: 'English', level: 'Proficient' },
];

export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    label: 'Languages & CS',
    tier: 'Learning',
    items: ['C++', 'C', 'Python', 'JavaScript', 'Java', 'C#', 'Data Structures & Algorithms'],
  },
  {
    id: 'engineering',
    label: 'Engineering & Prompting',
    tier: 'Learning',
    items: ['SOLIDWORKS (CAD)', 'Multimodal Prompting', 'Prompt Patterns', 'Unity', 'HTML5 & CSS'],
  },
  {
    id: 'ai-ml',
    label: 'AI, ML & Robotics Path',
    tier: 'Learning',
    items: ['Machine Learning', 'Deep Learning', 'AI Engineering', 'ML for Robotics & Automation'],
  },
  {
    id: 'design',
    label: 'Design & Leadership',
    tier: 'Learning',
    items: ['Graphic Design', 'Canva', 'Online Content Creation', 'Mentoring & Student Counseling'],
  },
];

export const socialLinks: SocialLinkItem[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: 'github.com/Srinjoy-uWu',
    url: 'https://github.com/Srinjoy-uWu',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'linkedin.com/in/srinjoy-das-crunchy',
    url: 'https://www.linkedin.com/in/srinjoy-das-crunchy/',
  },
  {
    id: 'email',
    label: 'Email',
    handle: 'srinjoydas396@gmail.com',
    url: 'mailto:srinjoydas396@gmail.com',
  },
  {
    id: 'codolio',
    label: 'Codolio',
    handle: 'codolio.com/profile/Crunchy',
    url: 'https://codolio.com/profile/Crunchy',
  },
  {
    id: 'unstop',
    label: 'Unstop',
    handle: 'unstop.com/u/srinjdas47256',
    url: 'https://unstop.com/u/srinjdas47256',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@srinjoy_ig',
    url: 'https://www.instagram.com/srinjoy_ig/',
  },
];

export const freelanceLinks: SocialLinkItem[] = [
  {
    id: 'freelance-india',
    label: 'Freelance India Club',
    handle: 'freelanceindia.club/talent/srinjoy-das',
    url: 'https://www.freelanceindia.club/talent/srinjoy-das',
  },
  {
    id: 'freelancer',
    label: 'Freelancer',
    handle: 'freelancer.in/u/CrunchySrinjoy',
    url: 'https://www.freelancer.in/u/CrunchySrinjoy',
  },
];

export const aspirations = [
  'Progress from Machine Learning to Deep Learning and grow into an AI Engineer.',
  'Apply ML and intelligent automation directly inside robotics and mechatronics systems.',
  'Keep exploring emerging technologies and building practical tools quickly with structured AI assistance.',
];
