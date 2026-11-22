import i18n from "../i18n";
export function createPackages() {
  return [
    {
      id: 1,
      name: i18n.t("mock.package.intimate.name"),
      slug: "the-intimate-vow",
      category: i18n.t("mock.package.intimate.category"),
      tagline: i18n.t("mock.package.intimate.tagline"),
      description: i18n.t("mock.package.intimate.description"),
      price: 285000,
      duration: i18n.t("mock.duration.hours6"),
      capacity: i18n.t("mock.capacity.upTo60"),
      includes: [
        i18n.t("mock.package.intimate.includes.coordinator"),
        i18n.t("mock.package.intimate.includes.styling"),
        i18n.t("mock.package.intimate.includes.photography"),
        i18n.t("mock.package.intimate.includes.ceremony"),
        i18n.t("mock.package.intimate.includes.invitations"),
      ],
      image:
        "https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&w=1200&q=80",
      images: [],
      featured: true,
      active: true,
      rating: 4.9,
    },
    {
      id: 2,
      name: i18n.t("mock.package.garden.name"),
      slug: "the-garden-soiree",
      category: i18n.t("mock.package.garden.category"),
      tagline: i18n.t("mock.package.garden.tagline"),
      description: i18n.t("mock.package.garden.description"),
      price: 495000,
      duration: i18n.t("mock.duration.hours9"),
      capacity: i18n.t("mock.capacity.upTo150"),
      includes: [
        i18n.t("mock.package.garden.includes.planning"),
        i18n.t("mock.package.garden.includes.ceremony"),
        i18n.t("mock.package.garden.includes.photoVideo"),
        i18n.t("mock.package.garden.includes.duo"),
        i18n.t("mock.package.garden.includes.menuTasting"),
        i18n.t("mock.package.garden.includes.favours"),
      ],
      image:
        "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1200&q=80",
      images: [],
      featured: true,
      active: true,
      rating: 4.8,
    },
    {
      id: 3,
      name: i18n.t("mock.package.grand.name"),
      slug: "the-grand-affair",
      category: i18n.t("mock.package.grand.category"),
      tagline: i18n.t("mock.package.grand.tagline"),
      description: i18n.t("mock.package.grand.description"),
      price: 895000,
      duration: i18n.t("mock.duration.hours12"),
      capacity: i18n.t("mock.capacity.upTo300"),
      includes: [
        i18n.t("mock.package.grand.includes.design"),
        i18n.t("mock.package.grand.includes.styling"),
        i18n.t("mock.package.grand.includes.media"),
        i18n.t("mock.package.grand.includes.band"),
        i18n.t("mock.package.grand.includes.stylist"),
        i18n.t("mock.package.grand.includes.guests"),
      ],
      image:
        "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=80",
      images: [],
      featured: true,
      active: true,
      rating: 5,
    },
    {
      id: 4,
      name: i18n.t("mock.package.heritage.name"),
      slug: "the-heritage-ceremony",
      category: i18n.t("mock.package.heritage.category"),
      tagline: i18n.t("mock.package.heritage.tagline"),
      description: i18n.t("mock.package.heritage.description"),
      price: 375000,
      duration: i18n.t("mock.duration.hours8"),
      capacity: i18n.t("mock.capacity.upTo200"),
      includes: [
        i18n.t("mock.package.heritage.includes.coordination"),
        i18n.t("mock.package.heritage.includes.decor"),
        i18n.t("mock.package.heritage.includes.photography"),
        i18n.t("mock.package.heritage.includes.entertainment"),
        i18n.t("mock.package.heritage.includes.seating"),
      ],
      image:
        "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1200&q=80",
      images: [],
      featured: false,
      active: true,
      rating: 4.7,
    },
    {
      id: 5,
      name: i18n.t("mock.package.destination.name"),
      slug: "the-destination-escape",
      category: i18n.t("mock.package.destination.category"),
      tagline: i18n.t("mock.package.destination.tagline"),
      description: i18n.t("mock.package.destination.description"),
      price: 1250000,
      duration: i18n.t("mock.duration.days3"),
      capacity: i18n.t("mock.capacity.upTo120"),
      includes: [
        i18n.t("mock.package.destination.includes.planning"),
        i18n.t("mock.package.destination.includes.travel"),
        i18n.t("mock.package.destination.includes.events"),
        i18n.t("mock.package.destination.includes.photography"),
        i18n.t("mock.package.destination.includes.team"),
      ],
      image:
        "https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1200&q=80",
      images: [],
      featured: false,
      active: true,
      rating: 4.9,
    },
  ];
}

export function createVenues() {
  return [
    {
      id: 1,
      name: i18n.t("mock.venue.grandBallroom.name"),
      location: i18n.t("mock.venue.grandBallroom.location"),
      type: i18n.t("mock.venue.grandBallroom.type"),
      capacity: 350,
      price: 185000,
      description: i18n.t("mock.venue.grandBallroom.description"),
      image:
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
      images: [],
      amenities: [
        i18n.t("mock.amenity.airConditioning"),
        i18n.t("mock.amenity.bridalSuite"),
        i18n.t("mock.amenity.cateringKitchen"),
        i18n.t("mock.amenity.stageDanceFloor"),
        i18n.t("mock.amenity.parking"),
      ],
      featured: true,
      active: true,
    },
    {
      id: 2,
      name: i18n.t("mock.venue.gardenOfRoses.name"),
      location: i18n.t("mock.venue.gardenOfRoses.location"),
      type: i18n.t("mock.venue.gardenOfRoses.type"),
      capacity: 180,
      description: i18n.t("mock.venue.gardenOfRoses.description"),
      image:
        "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
      images: [],
      amenities: [
        i18n.t("mock.amenity.gardenCeremonySpace"),
        i18n.t("mock.amenity.marquee"),
        i18n.t("mock.amenity.bridalSuite"),
        i18n.t("mock.amenity.photographySpots"),
        i18n.t("mock.amenity.parking"),
      ],
      featured: true,
      active: true,
    },
    {
      id: 3,
      name: i18n.t("mock.venue.oceanTerrace.name"),
      location: i18n.t("mock.venue.oceanTerrace.location"),
      type: i18n.t("mock.venue.oceanTerrace.type"),
      capacity: 140,
      price: 145000,
      description: i18n.t("mock.venue.oceanTerrace.description"),
      image:
        "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1200&q=80",
      images: [],
      amenities: [
        i18n.t("mock.amenity.oceanView"),
        i18n.t("mock.amenity.openAirTerrace"),
        i18n.t("mock.amenity.cateringKitchen"),
        i18n.t("mock.amenity.bar"),
        i18n.t("mock.amenity.accommodation"),
      ],
      featured: true,
      active: true,
    },
    {
      id: 4,
      name: i18n.t("mock.venue.heritageCourtyard.name"),
      location: i18n.t("mock.venue.heritageCourtyard.location"),
      type: i18n.t("mock.venue.heritageCourtyard.type"),
      capacity: 220,
      price: 120000,
      description: i18n.t("mock.venue.heritageCourtyard.description"),
      image:
        "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80",
      images: [],
      amenities: [
        i18n.t("mock.amenity.courtyard"),
        i18n.t("mock.amenity.heritageInteriors"),
        i18n.t("mock.amenity.bridalSuite"),
        i18n.t("mock.amenity.parking"),
        i18n.t("mock.amenity.cateringKitchen"),
      ],
      featured: false,
      active: true,
    },
  ];
}

export function createServices() {
  return [
    {
      id: 1,
      name: i18n.t("mock.service.photography.name"),
      category: i18n.t("mock.service.photography.category"),
      description: i18n.t("mock.service.photography.description"),
      price: 85000,
      priceUnit: i18n.t("mock.priceUnit.perEvent"),
      image:
        "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
      icon: "Camera",
      active: true,
    },
    {
      id: 2,
      name: i18n.t("mock.service.floralDecor.name"),
      category: i18n.t("mock.service.floralDecor.category"),
      description: i18n.t("mock.service.floralDecor.description"),
      price: 120000,
      priceUnit: i18n.t("mock.priceUnit.perEvent"),
      image:
        "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
      icon: "Flower2",
      active: true,
    },
    {
      id: 3,
      name: i18n.t("mock.service.liveEntertainment.name"),
      category: i18n.t("mock.service.liveEntertainment.category"),
      description: i18n.t("mock.service.liveEntertainment.description"),
      price: 95000,
      priceUnit: i18n.t("mock.priceUnit.perEvent"),
      image:
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
      icon: "Music2",
      active: true,
    },
    {
      id: 4,
      name: i18n.t("mock.service.bridalStyling.name"),
      category: i18n.t("mock.service.bridalStyling.category"),
      description: i18n.t("mock.service.bridalStyling.description"),
      price: 45000,
      priceUnit: i18n.t("mock.priceUnit.perPerson"),
      image:
        "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=900&q=80",
      icon: "Sparkles",
      active: true,
    },
    {
      id: 5,
      name: i18n.t("mock.service.cateringMenu.name"),
      category: i18n.t("mock.service.cateringMenu.category"),
      description: i18n.t("mock.service.cateringMenu.description"),
      price: 3500,
      priceUnit: i18n.t("mock.priceUnit.perGuest"),
      image:
        "https://images.unsplash.com/photo-1465495976277-4387d4b0e4a6?auto=format&fit=crop&w=900&q=80",
      icon: "UtensilsCrossed",
      active: true,
    },
    {
      id: 6,
      name: i18n.t("mock.service.videography.name"),
      category: i18n.t("mock.service.videography.category"),
      description: i18n.t("mock.service.videography.description"),
      price: 110000,
      priceUnit: i18n.t("mock.priceUnit.perEvent"),
      image:
        "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=80",
      icon: "Clapperboard",
      active: true,
    },
  ];
}

export function createTestimonials() {
  return [
    {
      id: 1,
      customerName: i18n.t("mock.testimonial.anjaliRohan.name"),
      eventDate: "2025-12-14",
      rating: 5,
      comment: i18n.t("mock.testimonial.anjaliRohan.comment"),
      image:
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=300&q=80",
      approved: true,
      active: true,
    },
    {
      id: 2,
      customerName: i18n.t("mock.testimonial.mihiriNuwan.name"),
      eventDate: "2025-11-08",
      rating: 5,
      comment: i18n.t("mock.testimonial.mihiriNuwan.comment"),
      image:
        "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=300&q=80",
      approved: true,
      active: true,
    },
    {
      id: 3,
      customerName: i18n.t("mock.testimonial.shanikaDilshan.name"),
      eventDate: "2025-09-21",
      rating: 5,
      comment: i18n.t("mock.testimonial.shanikaDilshan.comment"),
      image:
        "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=300&q=80",
      approved: true,
      active: true,
    },
    {
      id: 4,
      customerName: i18n.t("mock.testimonial.kavindiAsitha.name"),
      eventDate: "2025-08-02",
      rating: 4,
      comment: i18n.t("mock.testimonial.kavindiAsitha.comment"),
      image:
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=300&q=80",
      approved: true,
      active: true,
    },
  ];
}

const galleryIds = [
  "photo-1519741497674-611481863552",
  "photo-1520854221256-17451cc331bf",
  "photo-1532712938310-34cb3982ef74",
  "photo-1522673607200-164d1b6ce486",
  "photo-1519225421980-715cb0215aed",
  "photo-1465495976277-4387d4b0e4a6",
  "photo-1523438885200-e635ba2c371e",
  "photo-1591604466107-ec97de577aff",
  "photo-1511285560929-80b456fea0bc",
  "photo-1583939003579-730e3918a45a",
  "photo-1509927083803-4bd519298ac4",
  "photo-1511795409834-ef04bbd61622",
];

const galleryTitleKeys = [
  "quietFirstLook",
  "underTheArches",
  "goldenHour",
  "receptionTable",
];
const galleryCategoryKeys = ["ceremony", "reception", "portraits", "details"];

export function createGallery() {
  return galleryIds.map((id, index) => ({
    id: index + 1,
    title: i18n.t(`mock.gallery.title.${galleryTitleKeys[index % 4]}`),
    category: i18n.t(`mock.gallery.category.${galleryCategoryKeys[index % 4]}`),
    image: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`,
    active: true,
  }));
}

export function createUsers() {
  return [
    {
      id: 1,
      name: i18n.t("mock.user.ameliaDirector"),
      email: "admin@everafter.lk",
      password: "admin123",
      role: "ADMIN",
      status: "ACTIVE",
      lastLogin: "2026-11-20T09:12:00",
    },
    {
      id: 2,
      name: i18n.t("mock.user.danielStaff"),
      email: "staff@everafter.lk",
      password: "staff123",
      role: "STAFF",
      status: "ACTIVE",
      lastLogin: "2026-11-19T14:30:00",
    },
    {
      id: 3,
      name: i18n.t("mock.user.nethmiPerera"),
      email: "customer@everafter.lk",
      password: "customer123",
      role: "CUSTOMER",
      status: "ACTIVE",
      lastLogin: "2026-11-18T11:05:00",
    },
    {
      id: 4,
      name: i18n.t("mock.user.kavindiSilva"),
      email: "kavindi@example.com",
      password: "customer123",
      role: "CUSTOMER",
      status: "ACTIVE",
      lastLogin: "2026-11-10T16:45:00",
    },
    {
      id: 5,
      name: i18n.t("mock.user.ruwanJayawardena"),
      email: "ruwan@example.com",
      password: "customer123",
      role: "CUSTOMER",
      status: "ACTIVE",
      lastLogin: "2026-10-28T08:20:00",
    },
  ];
}

export function createBookings() {
  return [
    {
      id: 1,
      reference: "EA-2026-001",
      customerId: 3,
      customerName: i18n.t("mock.user.nethmiPerera"),
      email: "customer@everafter.lk",
      phone: "+94 77 123 4567",
      packageId: 2,
      packageName: i18n.t("mock.package.garden.name"),
      venueId: 2,
      venueName: i18n.t("mock.venue.gardenOfRoses.name"),
      serviceIds: [1, 2],
      services: [
        i18n.t("mock.service.photography.name"),
        i18n.t("mock.service.floralDecor.name"),
      ],
      date: "2026-12-18",
      time: "16:00",
      brideName: i18n.t("mock.user.nethmiPerera"),
      groomName: i18n.t("mock.person.kasunFernando"),
      guestCount: 140,
      notes: i18n.t("mock.bookingNote.ivoryRose"),
      status: "CONFIRMED",
      totalPrice: 705000,
      depositRequired: 250000,
      depositPaid: 250000,
      paymentStatus: "PARTIAL",
      createdAt: "2026-10-02T10:24:00",
    },
    {
      id: 2,
      reference: "EA-2026-002",
      customerId: 4,
      customerName: i18n.t("mock.user.kavindiSilva"),
      email: "kavindi@example.com",
      phone: "+94 77 987 6543",
      packageId: 3,
      packageName: i18n.t("mock.package.grand.name"),
      venueId: 1,
      venueName: i18n.t("mock.venue.grandBallroom.name"),
      serviceIds: [3, 6],
      services: [
        i18n.t("mock.service.liveEntertainment.name"),
        i18n.t("mock.service.videography.name"),
      ],
      date: "2027-01-24",
      time: "17:30",
      brideName: i18n.t("mock.user.kavindiSilva"),
      groomName: i18n.t("mock.person.asithaPerera"),
      guestCount: 280,
      notes: i18n.t("mock.bookingNote.traditionalReception"),
      status: "PENDING",
      totalPrice: 1196000,
      depositRequired: 400000,
      depositPaid: 0,
      paymentStatus: "PENDING",
      createdAt: "2026-11-12T15:48:00",
    },
    {
      id: 3,
      reference: "EA-2026-003",
      customerId: 5,
      customerName: i18n.t("mock.user.ruwanJayawardena"),
      email: "ruwan@example.com",
      phone: "+94 76 555 1234",
      packageId: 1,
      packageName: i18n.t("mock.package.intimate.name"),
      venueId: 3,
      venueName: i18n.t("mock.venue.oceanTerrace.name"),
      serviceIds: [4],
      services: [i18n.t("mock.service.bridalStyling.name")],
      date: "2026-11-29",
      time: "15:00",
      brideName: i18n.t("mock.person.dilaniWickramasinghe"),
      groomName: i18n.t("mock.user.ruwanJayawardena"),
      guestCount: 55,
      notes: i18n.t("mock.bookingNote.sunsetDinner"),
      status: "CONFIRMED",
      totalPrice: 419000,
      depositRequired: 150000,
      depositPaid: 150000,
      paymentStatus: "PARTIAL",
      createdAt: "2026-09-18T09:10:00",
    },
    {
      id: 4,
      reference: "EA-2026-004",
      customerId: 3,
      customerName: i18n.t("mock.user.nethmiPerera"),
      email: "customer@everafter.lk",
      phone: "+94 77 123 4567",
      packageId: 4,
      packageName: i18n.t("mock.package.heritage.name"),
      venueId: 4,
      venueName: i18n.t("mock.venue.heritageCourtyard.name"),
      serviceIds: [],
      services: [],
      date: "2026-08-16",
      time: "10:00",
      brideName: i18n.t("mock.user.nethmiPerera"),
      groomName: i18n.t("mock.person.kasunFernando"),
      guestCount: 180,
      notes: "",
      status: "COMPLETED",
      totalPrice: 495000,
      depositRequired: 175000,
      depositPaid: 495000,
      paymentStatus: "PAID",
      createdAt: "2026-05-04T12:00:00",
    },
    {
      id: 5,
      reference: "EA-2026-005",
      customerId: 4,
      customerName: i18n.t("mock.user.kavindiSilva"),
      email: "kavindi@example.com",
      phone: "+94 77 987 6543",
      packageId: 5,
      packageName: i18n.t("mock.package.destination.name"),
      venueId: 3,
      venueName: i18n.t("mock.venue.oceanTerrace.name"),
      serviceIds: [1],
      services: [i18n.t("mock.service.photography.name")],
      date: "2027-03-12",
      time: "14:00",
      brideName: i18n.t("mock.user.kavindiSilva"),
      groomName: i18n.t("mock.person.asithaPerera"),
      guestCount: 90,
      notes: i18n.t("mock.bookingNote.destinationWeekend"),
      status: "PENDING",
      totalPrice: 1370000,
      depositRequired: 500000,
      depositPaid: 0,
      paymentStatus: "PENDING",
      createdAt: "2026-11-20T17:35:00",
    },
  ];
}

export function createPayments() {
  return [
    {
      id: 1,
      bookingId: 1,
      reference: "PAY-1001",
      amount: 250000,
      method: "BANK_TRANSFER",
      type: "DEPOSIT",
      status: "VERIFIED",
      submittedAt: "2026-10-05T10:00:00",
      verifiedAt: "2026-10-06T09:30:00",
    },
    {
      id: 2,
      bookingId: 3,
      reference: "PAY-1002",
      amount: 150000,
      method: "CARD",
      type: "DEPOSIT",
      status: "VERIFIED",
      submittedAt: "2026-09-20T11:20:00",
      verifiedAt: "2026-09-20T11:45:00",
    },
    {
      id: 3,
      bookingId: 4,
      reference: "PAY-1003",
      amount: 495000,
      method: "BANK_TRANSFER",
      type: "FULL",
      status: "VERIFIED",
      submittedAt: "2026-07-01T08:00:00",
      verifiedAt: "2026-07-02T10:00:00",
    },
    {
      id: 4,
      bookingId: 2,
      reference: "PAY-1004",
      amount: 200000,
      method: "BANK_TRANSFER",
      type: "DEPOSIT",
      status: "PENDING_VERIFICATION",
      submittedAt: "2026-11-21T13:10:00",
      verifiedAt: null,
    },
  ];
}

export function createCustomers() {
  const users = createUsers();
  const bookings = createBookings();
  return users
    .filter((user) => user.role === "CUSTOMER")
    .map((user, index) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: index === 0 ? "+94 77 123 4567" : "+94 77 000 0000",
      status: "ACTIVE",
      joinedAt: "2026-05-01T00:00:00",
      bookings: bookings.filter((booking) => booking.customerId === user.id)
        .length,
      totalSpent: bookings
        .filter((booking) => booking.customerId === user.id)
        .reduce((sum, booking) => sum + booking.depositPaid, 0),
    }));
}

export function createVendors() {
  return [
    {
      id: 1,
      name: i18n.t("mock.vendor.bloomBranch.name"),
      category: i18n.t("mock.vendor.category.florist"),
      contactPerson: i18n.t("mock.vendor.bloomBranch.contact"),
      email: "hello@bloombranch.lk",
      phone: "+94 11 222 3344",
      status: "ACTIVE",
      rating: 4.9,
    },
    {
      id: 2,
      name: i18n.t("mock.vendor.stringQuartet.name"),
      category: i18n.t("mock.service.liveEntertainment.category"),
      contactPerson: i18n.t("mock.vendor.stringQuartet.contact"),
      email: "bookings@stringquartet.lk",
      phone: "+94 77 445 6677",
      status: "ACTIVE",
      rating: 4.8,
    },
    {
      id: 3,
      name: i18n.t("mock.vendor.lensLight.name"),
      category: i18n.t("mock.service.photography.category"),
      contactPerson: i18n.t("mock.vendor.lensLight.contact"),
      email: "studio@lenslight.lk",
      phone: "+94 76 889 0011",
      status: "ACTIVE",
      rating: 5,
    },
    {
      id: 4,
      name: i18n.t("mock.vendor.savourCatering.name"),
      category: i18n.t("mock.service.cateringMenu.category"),
      contactPerson: i18n.t("mock.vendor.savourCatering.contact"),
      email: "info@savour.lk",
      phone: "+94 11 334 5566",
      status: "INACTIVE",
      rating: 4.6,
    },
  ];
}

export function createSchedules() {
  return [
    {
      id: 1,
      bookingId: 1,
      title: i18n.t("mock.schedule.finalDesignConsultation"),
      date: "2026-11-28",
      time: "11:00",
      location: i18n.t("mock.schedule.location.studio"),
      status: "SCHEDULED",
      notes: i18n.t("mock.schedule.note.floralPalette"),
    },
    {
      id: 2,
      bookingId: 1,
      title: i18n.t("mock.schedule.menuTasting"),
      date: "2026-12-05",
      time: "18:00",
      location: i18n.t("mock.schedule.location.gardenOfRoses"),
      status: "SCHEDULED",
      notes: "",
    },
    {
      id: 3,
      bookingId: 1,
      title: i18n.t("mock.schedule.rehearsal"),
      date: "2026-12-17",
      time: "16:00",
      location: i18n.t("mock.schedule.location.gardenOfRoses"),
      status: "SCHEDULED",
      notes: i18n.t("mock.schedule.note.ceremonyRunthrough"),
    },
    {
      id: 4,
      bookingId: 2,
      title: i18n.t("mock.schedule.initialConsultation"),
      date: "2026-11-25",
      time: "10:30",
      location: i18n.t("mock.schedule.location.studio"),
      status: "SCHEDULED",
      notes: "",
    },
  ];
}

export function createChecklist() {
  return [
    {
      id: 1,
      title: i18n.t("mock.checklist.confirmDateVenue"),
      category: i18n.t("mock.checklist.category.planning"),
      dueDate: "2026-10-01",
      completed: true,
    },
    {
      id: 2,
      title: i18n.t("mock.checklist.payDeposit"),
      category: i18n.t("mock.checklist.category.payments"),
      dueDate: "2026-10-10",
      completed: true,
    },
    {
      id: 3,
      title: i18n.t("mock.checklist.finaliseGuestList"),
      category: i18n.t("mock.checklist.category.planning"),
      dueDate: "2026-11-15",
      completed: true,
    },
    {
      id: 4,
      title: i18n.t("mock.checklist.chooseFloralPalette"),
      category: i18n.t("mock.checklist.category.design"),
      dueDate: "2026-11-30",
      completed: false,
    },
    {
      id: 5,
      title: i18n.t("mock.checklist.sendInvitations"),
      category: i18n.t("mock.checklist.category.planning"),
      dueDate: "2026-12-01",
      completed: false,
    },
    {
      id: 6,
      title: i18n.t("mock.checklist.menuTasting"),
      category: i18n.t("mock.checklist.category.design"),
      dueDate: "2026-12-05",
      completed: false,
    },
    {
      id: 7,
      title: i18n.t("mock.checklist.confirmFinalCount"),
      category: i18n.t("mock.checklist.category.planning"),
      dueDate: "2026-12-10",
      completed: false,
    },
    {
      id: 8,
      title: i18n.t("mock.checklist.settleBalance"),
      category: i18n.t("mock.checklist.category.payments"),
      dueDate: "2026-12-15",
      completed: false,
    },
  ];
}

export function createNotifications() {
  return [
    {
      id: 1,
      title: i18n.t("mock.notification.bookingConfirmed.title"),
      message: i18n.t("mock.notification.bookingConfirmed.message"),
      type: "SUCCESS",
      read: false,
      createdAt: "2026-11-20T09:00:00",
    },
    {
      id: 2,
      title: i18n.t("mock.notification.upcomingConsultation.title"),
      message: i18n.t("mock.notification.upcomingConsultation.message"),
      type: "INFO",
      read: false,
      createdAt: "2026-11-19T14:20:00",
    },
    {
      id: 3,
      title: i18n.t("mock.notification.paymentReceived.title"),
      message: i18n.t("mock.notification.paymentReceived.message"),
      type: "PAYMENT",
      read: true,
      createdAt: "2026-10-06T10:00:00",
    },
    {
      id: 4,
      title: i18n.t("mock.notification.checklistReminder.title"),
      message: i18n.t("mock.notification.checklistReminder.message"),
      type: "REMINDER",
      read: true,
      createdAt: "2026-11-15T08:00:00",
    },
  ];
}

export function createSystemSettings() {
  return {
    studioName: i18n.t("mock.settings.studioName"),
    contactEmail: "hello@everafter.lk",
    contactPhone: "+94 11 234 5678",
    address: i18n.t("mock.settings.address"),
    currency: "LKR",
    depositPercentage: 35,
    cancellationDays: 14,
    businessHours: i18n.t("mock.settings.businessHours"),
    aboutText: i18n.t("mock.settings.aboutText"),
  };
}

export function createDb() {
  return {
    packages: createPackages(),
    venues: createVenues(),
    services: createServices(),
    testimonials: createTestimonials(),
    gallery: createGallery(),
    users: createUsers(),
    bookings: createBookings(),
    payments: createPayments(),
    customers: createCustomers(),
    vendors: createVendors(),
    schedules: createSchedules(),
    checklist: createChecklist(),
    notifications: createNotifications(),
    settings: createSystemSettings(),
    contacts: [],
  };
}

export const packages = [];
export const venues = [];
export const services = [];
export const testimonials = [];
export const gallery = [];
export const users = [];
export const bookings = [];
export const payments = [];
export const customers = [];
export const vendors = [];
export const schedules = [];
export const checklist = [];
export const notifications = [];
export const systemSettings = {};

export const db = {
  packages,
  venues,
  services,
  testimonials,
  gallery,
  users,
  bookings,
  payments,
  customers,
  vendors,
  schedules,
  checklist,
  notifications,
  settings: systemSettings,
  contacts: [],
};

let hydratedLanguage = null;

export function getDb() {
  const language = i18n.language;
  if (language === hydratedLanguage) return db;
  const fresh = createDb();
  Object.entries(fresh).forEach(([key, value]) => {
    const current = db[key];
    if (Array.isArray(value)) {
      if (Array.isArray(current)) current.splice(0, current.length, ...value);
      else db[key] = value;
    } else if (value && typeof value === "object") {
      if (current && typeof current === "object" && !Array.isArray(current)) {
        Object.keys(current).forEach((item) => delete current[item]);
        Object.assign(current, value);
      } else {
        db[key] = value;
      }
    } else {
      db[key] = value;
    }
  });
  hydratedLanguage = language;
  return db;
}

export default getDb;
