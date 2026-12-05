import content from './content.json';
export const B = import.meta.env.BASE_URL.replace(/\/$/, '');
export const u = (p = '') => `${B}/${p}`.replace(/\/+/g, '/');
export const sectors = content.sectors;
export const capabilities = content.capabilities;
export const members = content.members;
export const company = {
  name: 'Zgemi Inc.',
  tagline: 'Building Beyond Buildings',
  email: 'info@zgemi.com',
  phone: '905 454 0111', phoneHref: '+19054540111',
  fax: '905 454 0121',
  tollFree: '1 844 649 4364', tollFreeHref: '+18446494364', vanity: '1-844-GO4ZGEMI',
  hours: 'Mon – Fri, 8:00 am – 5:00 pm',
  social: [
    { name: 'LinkedIn', href: 'https://ca.linkedin.com/company/zgemi-inc-' },
    { name: 'Instagram', href: 'https://www.instagram.com/zgemi_inc/' },
    { name: 'Facebook', href: 'https://www.facebook.com/zgemibbb/' },
  ],
};
export const offices = [
  { city: 'Brampton', role: 'Head office', lines: ['100 Wilkinson Rd., Unit 18', 'Brampton, ON L6T 4Y9'], phone: '905 454 0111', email: 'info@zgemi.com', prov: 'ON', street: '100 Wilkinson Rd., Unit 18', locality: 'Brampton', postal: 'L6T 4Y9' },
  { city: 'Belleville', role: 'Satellite office', lines: ['902 Wallbridge Loyalist Rd.', 'Belleville, ON K8N 4Z5'], phone: '1 844 649 4364', email: 'info@zgemi.com' },
  { city: 'Ottawa', role: 'Office', lines: ['1001 Thomas Spratt Place', 'Ottawa, ON K1G 5L5'], phone: '613 730 0111', email: 'info@zgemi.com' },
  { city: 'Montréal', role: 'Office', lines: ['9005 Boulevard Henri-Bourassa E', 'Montréal, QC H1E 1P4'], phone: '514 494 2555', email: 'montrealoffice@zgemi.com' },
  { city: 'Edmonton', role: 'Office', lines: ['10640 122 St NW', 'Edmonton, AB T5N 1M8'] },
  { city: 'Vancouver', role: 'Office', lines: ['Unit 108 – 5497 Regent St.', 'Burnaby, BC V5C 6C8'], phone: '1 844 649 4364', email: 'info@zgemi.com' },
];
export const nav = [
  { label: 'Projects', href: 'projects/' },
  { label: 'Capabilities', href: 'capabilities/' },
  { label: 'About', href: 'about/' },
  { label: 'Locations', href: 'locations/' },
  { label: 'Careers', href: 'careers/' },
];
export const values = [
  { t: 'Experience', d: 'More than twenty years of progressive work means few site conditions we haven’t already solved.' },
  { t: 'Health & safety', d: 'Safety is the first line of every plan and the last check of every day, on every site.' },
  { t: 'Quality control', d: 'Coordination, diligence and respect for the drawings keep every finish to one standard.' },
  { t: 'Team spirit', d: 'We run like a family: open communication and respect, from the PM to the newest labourer.' },
  { t: 'Greener materials', d: 'Wherever the spec allows, we choose lower-impact materials and methods.' },
];
export const img = (n: string, w: 800 | 1600 = 1600) => u(`img/${n}-${w}.webp`);
export const srcset = (n: string) => `${img(n, 800)} 800w, ${img(n, 1600)} 1600w`;
