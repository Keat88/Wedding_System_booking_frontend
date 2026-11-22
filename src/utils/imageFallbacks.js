const PHOTO = (id, width = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`

export const FALLBACK_IMAGES = {
  hero: PHOTO('photo-1519741497674-611481863552', 1920),
  about: PHOTO('photo-1511285560929-80b456fea0bc'),
  services: PHOTO('photo-1519225421980-715cb0215aed'),
  packages: [
    PHOTO('photo-1465495976277-4387d4b0e4a6'),
    PHOTO('photo-1523438885200-e635ba2c371e'),
    PHOTO('photo-1537633552985-df8429e8048b'),
    PHOTO('photo-1583939003579-730e3918a45a'),
  ],
  venues: [
    PHOTO('photo-1519167758481-83f550bb49b3'),
    PHOTO('photo-1464366400600-7168b8af9bc3'),
    PHOTO('photo-1507504031003-b417219a0fde'),
    PHOTO('photo-1511795409834-ef04bbd61622'),
  ],
  gallery: [
    PHOTO('photo-1519741497674-611481863552'),
    PHOTO('photo-1520854221256-17451cc331bf'),
    PHOTO('photo-1532712938310-34cb3982ef74'),
    PHOTO('photo-1522673607200-164d1b6ce486'),
    PHOTO('photo-1519225421980-715cb0215aed'),
    PHOTO('photo-1465495976277-4387d4b0e4a6'),
    PHOTO('photo-1523438885200-e635ba2c371e'),
    PHOTO('photo-1591604466107-ec97de577aff'),
    PHOTO('photo-1511285560929-80b456fea0bc'),
  ],
  couple: PHOTO('photo-1529636798458-92182e662485'),
  cta: PHOTO('photo-1545232979-8bf68ee61f0c', 1600),
}

export function imageOrFallback(value, fallback) {
  return value && typeof value === 'string' && value.trim() ? value : fallback
}

export function firstImage(value, fallback) {
  if (Array.isArray(value)) return imageOrFallback(value[0], fallback)
  return imageOrFallback(value, fallback)
}
