export interface EditorialVisual {
  src: string;
  captionId: string;
  captionEn: string;
}

const VISUALS: Record<string, EditorialVisual> = {
  jakarta: {
    src: '/src/assets/images/editorial_hero_jakarta_1797006912486.jpg',
    captionId: 'Lanskap ibu kota dan denyut mobilitas urban menjelang senja.',
    captionEn: 'Metropolitan skyline and evening commuter corridors.',
  },
  global: {
    src: '/src/assets/images/editorial_global_summit_1797006913443.jpg',
    captionId: 'Ruang sidang diplomasi internasional dan perundingan lintas negara.',
    captionEn: 'International diplomatic assembly chamber and global policy forum.',
  },
  tech: {
    src: '/src/assets/images/editorial_tech_chips_1797006914571.jpg',
    captionId: 'Riset semikonduktor presisi dan infrastruktur komputasi modern.',
    captionEn: 'Precision semiconductor engineering and optical research.',
  },
  business: {
    src: '/src/assets/images/editorial_business_market_1797006913762.jpg',
    captionId: 'Aktivitas pelaku pasar di distrik finansial dan pusat perdagangan.',
    captionEn: 'Financial district atrium and institutional market activity.',
  },
  sports: {
    src: '/src/assets/images/editorial_sports_stadium_1797006915953.jpg',
    captionId: 'Lintasan stadion atletik di bawah sorot lampu kompetisi malam.',
    captionEn: 'Track and field stadium under evening floodlights.',
  },
};

export function getEditorialVisual(category: string, index = 0): EditorialVisual {
  const pool = [
    VISUALS.jakarta,
    VISUALS.business,
    VISUALS.tech,
    VISUALS.global,
    VISUALS.sports,
  ];

  switch (category) {
    case 'world':
      return index === 0 ? VISUALS.global : pool[(index + 3) % pool.length];
    case 'technology':
    case 'science':
      return index === 0 ? VISUALS.tech : pool[(index + 2) % pool.length];
    case 'business':
      return index === 0 ? VISUALS.business : pool[(index + 1) % pool.length];
    case 'sports':
      return index === 0 ? VISUALS.sports : pool[(index + 4) % pool.length];
    case 'nation':
    case 'headlines':
      return index === 0 ? VISUALS.jakarta : pool[index % pool.length];
    default:
      return pool[index % pool.length];
  }
}
