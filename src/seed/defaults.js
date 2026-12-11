export const defaultPoojas = [
  {
    slug: "ganesh-puja",
    name: "Ganesh Puja",
    nameHi: "गणेश पूजा",
    duration: "1–2 hrs",
    basePrice: 2100,
    description:
      "New beginnings, home blessing, and obstacle removal. Ideal before ventures, exams, or housewarming.",
    category: "Home",
    image:
      "https://images.unsplash.com/photo-1604608677756-6c9d0f1e2f0b?w=1200&q=80",
  },
  {
    slug: "satyanarayan-katha",
    name: "Satyanarayan Katha",
    nameHi: "सत्यनारायण कथा",
    duration: "2–3 hrs",
    basePrice: 3500,
    description:
      "A complete katha with offerings for gratitude, family well-being, and fulfilled vows.",
    category: "Family",
    image:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&q=80",
  },
  {
    slug: "griha-pravesh",
    name: "Griha Pravesh",
    nameHi: "गृह प्रवेश",
    duration: "2–4 hrs",
    basePrice: 5100,
    description:
      "Sacred entry into a new home with vastu shanti, havan, and welcoming rituals.",
    category: "Home",
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
  },
  {
    slug: "rudrabhishek",
    name: "Rudrabhishek",
    nameHi: "रुद्राभिषेक",
    duration: "1.5–2 hrs",
    basePrice: 4500,
    description:
      "Abhishek of Lord Shiva with milk, honey, and mantras for peace and strength.",
    category: "Temple",
    image:
      "https://images.unsplash.com/photo-1545389336-cf090694435e?w=1200&q=80",
  },
  {
    slug: "navagraha-shanti",
    name: "Navagraha Shanti",
    nameHi: "नवग्रह शांति",
    duration: "2–3 hrs",
    basePrice: 6100,
    description:
      "Planetary peace rituals to balance doshas and invite harmony in life events.",
    category: "Astrology",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80",
  },
  {
    slug: "wedding-rituals",
    name: "Wedding Rituals",
    nameHi: "विवाह संस्कार",
    duration: "Half / full day",
    basePrice: 15000,
    description:
      "Complete vivah vidhi — from ganesh sthapan to saptapadi, tailored to your tradition.",
    category: "Wedding",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&q=80",
  },
  {
    slug: "lakshmi-puja",
    name: "Lakshmi Puja",
    nameHi: "लक्ष्मी पूजा",
    duration: "1–2 hrs",
    basePrice: 2500,
    description:
      "Prosperity puja for Diwali, shop openings, or business milestones.",
    category: "Business",
    image:
      "https://images.unsplash.com/photo-1604608677756-6c9d0f1e2f0b?w=1200&q=80",
  },
  {
    slug: "mundan-sanskar",
    name: "Mundan Sanskar",
    nameHi: "मुंडन संस्कार",
    duration: "1–1.5 hrs",
    basePrice: 1800,
    description:
      "Traditional first hair-cutting ceremony with mantras and blessings for the child.",
    category: "Family",
    image:
      "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=1200&q=80",
  },
];

export const defaultPandits = [
  {
    name: "Pandit Ramesh Sharma",
    city: "Varanasi",
    languages: ["Hindi", "Sanskrit"],
    experienceYears: 18,
    rating: 4.9,
    reviewCount: 214,
    priceFrom: 2100,
    specialties: ["Ganesh Puja", "Satyanarayan Katha", "Griha Pravesh"],
    bio: "Traditional Kashi-trained priest with calm, clear guidance for home and family rituals.",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&q=80",
    available: true,
  },
  {
    name: "Pandit Anil Joshi",
    city: "Pune",
    languages: ["Hindi", "Marathi", "English"],
    experienceYears: 12,
    rating: 4.8,
    reviewCount: 156,
    priceFrom: 2500,
    specialties: ["Wedding Rituals", "Griha Pravesh", "Lakshmi Puja"],
    bio: "Known for warm family ceremonies and bilingual explanations during the vidhi.",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800&q=80",
    available: true,
  },
  {
    name: "Pandit Suresh Tripathi",
    city: "Lucknow",
    languages: ["Hindi", "Sanskrit"],
    experienceYears: 22,
    rating: 4.95,
    reviewCount: 301,
    priceFrom: 3500,
    specialties: ["Rudrabhishek", "Navagraha Shanti", "Satyanarayan Katha"],
    bio: "Specialist in shanti and abhishek rituals with precise mantra recitation.",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80",
    available: true,
  },
  {
    name: "Pandit Devi Prasad",
    city: "Jaipur",
    languages: ["Hindi", "Rajasthani"],
    experienceYears: 15,
    rating: 4.7,
    reviewCount: 98,
    priceFrom: 2000,
    specialties: ["Ganesh Puja", "Mundan Sanskar", "Lakshmi Puja"],
    bio: "Family priest style — patient with elders and children, local customs respected.",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&q=80",
    available: false,
  },
  {
    name: "Pandit Mohan Pandey",
    city: "Delhi",
    languages: ["Hindi", "English", "Sanskrit"],
    experienceYears: 10,
    rating: 4.6,
    reviewCount: 87,
    priceFrom: 2800,
    specialties: ["Wedding Rituals", "Navagraha Shanti", "Griha Pravesh"],
    bio: "Urban ceremonies with clear timelines — ideal for NRI families and busy schedules.",
    image:
      "https://images.unsplash.com/photo-1463453091185-61582044d556?w=800&q=80",
    available: true,
  },
  {
    name: "Pandit Harish Dwivedi",
    city: "Ahmedabad",
    languages: ["Hindi", "Gujarati"],
    experienceYears: 14,
    rating: 4.85,
    reviewCount: 132,
    priceFrom: 2300,
    specialties: ["Satyanarayan Katha", "Lakshmi Puja", "Ganesh Puja"],
    bio: "Gujarati and North Indian vidhi both offered; samagri guidance included.",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    available: true,
  },
];
