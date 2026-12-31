export type TimeOfDay = 'daylight' | 'dusk' | 'night';

export type AppMode = 'entry' | 'world' | 'portfolio';

export interface ProfileContent {
  brandName: string;
  penName: string;
  ticketCode: string;
  editionLabel: string;
  tagline: string;
  locationLine: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  aboutBody: string;
  projectsAiNote: string;
  footerColophon: string;
  heroCaption: string;
  exploreCta: string;
  portfolioCta: string;
  stampTop: string;
  stampCenter: string;
  stampBottom: string;
  originNote: string;
}

export const profile: ProfileContent = {
  brandName: 'Srinjoy Das',
  penName: 'Crunchy',
  ticketCode: 'FOLIO NO. 2026-001',
  editionLabel: 'ARCHIVE & INTERACTIVE WORLD',
  tagline: 'B.Tech Sophomore in Mechatronics, Robotics & Automation — exploring ML, DL, and intelligent automation.',
  locationLine: 'IIIT Bhagalpur, Bihar, India',
  email: 'srinjoydas396@gmail.com',
  githubUrl: 'https://github.com/Srinjoy-uWu',
  linkedinUrl: 'https://www.linkedin.com/in/srinjoy-das-crunchy/',
  aboutBody:
    'I’m Srinjoy Das (Crunchy), a B.Tech sophomore at IIIT Bhagalpur studying Mechatronics, Robotics, and Automation Engineering. I’ve been learning ML, DL, and robotics concepts — they align directly with my coursework, so I’m excited to build more projects in those areas. I believe in making beautiful, scalable, usable, and unique projects that deliver real value.',
  projectsAiNote:
    'Some of my projects are AI-assisted — not blindly generated, but written with AI, planned and structured around strict guidelines, UI/UX-directed, reviewed, and tested by me. I believe thoughtful AI assistance is practical and necessary.',
  footerColophon:
    'This website was made with the help of AI — reviewed, directed, and designed by me with ❤️.',
  heroCaption: 'EXPLORE SECTIONS OR READ THE FOLIO',
  exploreCta: 'Explore World',
  portfolioCta: 'View Portfolio',
  stampTop: 'PERSONAL ARCHIVE',
  stampCenter: 'CRUNCHY',
  stampBottom: 'EST. 2026',
  originNote: 'IIIT Bhagalpur, Bihar, India',
};
