export const SITE_BRAND = {
  name: 'Al-Qadir Sports Wears',
  shortName: 'Al-Qadir',
  domain: '',
  websiteUrl: '',
  logoLightUrl: '/assets/aistudio/alqadirlogo_4926067d.png',
  logoDarkUrl: '/assets/aistudio/alqadirlogo_4926067d.png',
  primaryEmail: '', // Pending new Al-Qadir Sports Wears email
  secondaryOrderEmail: '',
  orderEmails: [] as readonly string[],
  phoneDisplay: '03043192025',
  phoneHref: 'tel:+923043192025',
  whatsappDisplay: '03043192025',
  whatsappNumber: '923043192025',
  whatsappBaseUrl: 'https://wa.me/923043192025',
  facebookUrl: 'https://www.facebook.com/share/19nhWpBGfP/',
  instagramUrl:
    'https://www.instagram.com/alqadir_sports_wears?dmpr=dWNydzdxeW5udHlj&utm_source=ig_contact_invite',
  creditLabel: 'Powered by Howweb Digital Experts',
} as const;

export interface GlobalOffice {
  region: string;
  country: string;
  attn: string;
  address: string;
  phone: string | null;
  whatsapp?: string;
  email: string;
  hours: string;
}

export const RESTORED_GLOBAL_OFFICES: readonly GlobalOffice[] = [
  {
    region: 'Manufacturing Headquarters',
    country: 'Pakistan (Sialkot HQ)',
    attn: 'Factory & Export Division',
    address: 'Industrial Estate Area, Sialkot 51310, Punjab, Pakistan',
    phone: '03043192025',
    whatsapp: '03043192025',
    email: '',
    hours: 'Mon – Sat · 8:00 AM – 6:00 PM PKT',
  },
  {
    region: 'North America Office',
    country: 'United States (Virginia)',
    attn: 'US Sales & Client Support',
    address: 'Herndon, VA 20170, United States',
    phone: '03043192025',
    email: '',
    hours: 'Mon – Fri · 9:00 AM – 5:00 PM EST',
  },
  {
    region: 'Europe Coordination',
    country: 'France (Cepoy)',
    attn: 'EU Distribution Desk',
    address: 'Cepoy, 45120 Centre-Val de Loire, France',
    phone: null,
    email: '',
    hours: 'Mon – Fri · 9:00 AM – 5:00 PM CET',
  },
];

export const LEADERSHIP_TEAM = [
  {
    role: 'Chief Executive Officer',
    title: 'Production & Export Strategy',
    bio: 'Oversees direct-factory manufacturing standards, international partnerships, and private-label quality assurance.',
  },
  {
    role: 'Head of Manufacturing',
    title: 'Cut, Sew & Finishing Floor',
    bio: 'Directs pattern grading, fabric sourcing, embroidery calibration, and pre-dispatch inspection across every custom batch.',
  },
  {
    role: 'Global Client Director',
    title: 'USA, UK & EU Accounts',
    bio: 'Coordinates tech pack reviews, sample approvals, and door-to-door DHL Express logistics for wholesale brands.',
  },
] as const;

export function buildOrderMailtoUrl(subject: string, body: string): string {
  if (!SITE_BRAND.primaryEmail) return '';
  return `mailto:${SITE_BRAND.primaryEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppOrderUrl(text: string): string {
  return `${SITE_BRAND.whatsappBaseUrl}?text=${encodeURIComponent(text)}`;
}
