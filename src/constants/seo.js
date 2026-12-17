export const pages = {
  '/': {
    title: 'Magda Pelka — Creative Engineer & Frontend Developer',
    description:
      'Magda Pelka is a creative engineer in San Diego building web and mobile interfaces with React, TypeScript, and Tamagui. Explore her work and case studies.',
    image: '/images/ride-sd.png',
    imageAlt: 'RIDE SD, a ride analysis interface designed and built by Magda Pelka',
  },
  '/work/ride-sd': {
    title: 'RIDE SD — Ride Analysis Case Study | Magda Pelka',
    description:
      'How Magda Pelka designed and built RIDE SD: an interactive ride analysis prototype connecting GPS routes, speed profiles, and corner details.',
    image: '/images/ride-sd.png',
    imageAlt: 'RIDE SD showing a route map, corner details, and speed profile',
  },
  '/work/fluent': {
    title: 'Fluent — Conversation Practice Case Study | Magda Pelka',
    description:
      'How Magda Pelka designed and built Fluent: a conversation practice prototype with voice interaction, reusable interface components, and clear feedback.',
    image: '/images/fluent-brief.png',
    imageAlt: 'Fluent conversation preparation screen',
  },
};

export function getPageMetadata(pathname) {
  return pages[pathname.replace(/\/$/, '') || '/'] ?? pages['/'];
}
