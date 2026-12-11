export interface JourneyChapterRoute {
  slug: string;
  chapterId: string;
  roman: string;
  title: string;
  subtitle: string;
  targetPageIndex: number;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

export const JOURNEY_CHAPTERS: JourneyChapterRoute[] = [
  {
    slug: "about-sombit",
    chapterId: "author",
    roman: "CHAPTER I",
    title: "The Author — Sombit Biswas",
    subtitle: "The Person Behind the Code",
    targetPageIndex: 3,
    seoTitle: "About Sombit Biswas — Full-Stack Developer & Educator | My Journey",
    seoDescription:
      "Learn about Sombit Biswas, Computer Science and Engineering graduate, Full-Stack Web Developer, Founder of ItzTec, and Programming Instructor.",
    keywords: [
      "Sombit Biswas",
      "About Sombit Biswas",
      "Full-Stack Web Developer",
      "Computer Science Engineer",
      "ItzTec",
    ],
  },
  {
    slug: "education-and-timeline",
    chapterId: "journey",
    roman: "CHAPTER II",
    title: "Education & Journey Timeline",
    subtitle: "A Path Through Knowledge and Creation",
    targetPageIndex: 5,
    seoTitle: "Education & Journey Timeline — Sombit Biswas | My Journey",
    seoDescription:
      "Explore Sombit Biswas's educational journey from Diploma studies and B.Tech in Computer Science & Engineering to full-stack web craft and teaching.",
    keywords: [
      "Sombit Biswas education",
      "B.Tech CSE",
      "software engineering journey",
      "full-stack learning timeline",
    ],
  },
  {
    slug: "work-experience",
    chapterId: "experience",
    roman: "CHAPTER III",
    title: "Work Experience",
    subtitle: "Chronicles of Professional Practice",
    targetPageIndex: 7,
    seoTitle: "Work Experience — ItzTec & Mentorship | Sombit Biswas",
    seoDescription:
      "Professional experience of Sombit Biswas across full-stack web development at ItzTec, client delivery, programming instruction, and applied ML systems.",
    keywords: [
      "Sombit Biswas experience",
      "ItzTec founder",
      "freelance web developer",
      "programming mentor",
    ],
  },
  {
    slug: "skills-and-craft",
    chapterId: "skills",
    roman: "CHAPTER IV",
    title: "Skills & Technical Craft",
    subtitle: "The Art of Development",
    targetPageIndex: 9,
    seoTitle: "Technical Skills — React, Next.js, PHP, Laravel, Python | Sombit Biswas",
    seoDescription:
      "Full-stack technical skills of Sombit Biswas: HTML5, CSS3, Tailwind, JavaScript, TypeScript, React, Next.js, PHP, Laravel, Python, FastAPI, MySQL, and MongoDB.",
    keywords: [
      "Next.js developer",
      "PHP Laravel developer",
      "Python FastAPI",
      "full-stack web skills",
      "Sombit Biswas skills",
    ],
  },
  {
    slug: "projects",
    chapterId: "projects",
    roman: "CHAPTER V",
    title: "Works and Creations — Projects",
    subtitle: "Things I Have Built",
    targetPageIndex: 11,
    seoTitle: "Projects & Works — GetTutor, Be A Coder, Ticket Intelligence | Sombit Biswas",
    seoDescription:
      "Featured projects built by Sombit Biswas: Customer Support Ticket Intelligence System (FastAPI/ML), GetTutor, Be A Coder, Mind-Care, and ItzTec client portals.",
    keywords: [
      "GetTutor",
      "Be A Coder",
      "Customer Support Ticket Intelligence",
      "Sombit Biswas projects",
      "ItzTec portfolio",
    ],
  },
  {
    slug: "services",
    chapterId: "services",
    roman: "CHAPTER VI",
    title: "Web Development & Consulting Services",
    subtitle: "What I Can Create",
    targetPageIndex: 16,
    seoTitle: "Web Development, Laravel & Coding Education Services | Sombit Biswas",
    seoDescription:
      "Custom website development, full-stack web applications, PHP & Laravel backends, website maintenance, technical consultation, and programming education.",
    keywords: [
      "website development services",
      "full-stack web applications",
      "PHP Laravel development",
      "technical consultation",
    ],
  },
  {
    slug: "teaching",
    chapterId: "teaching",
    roman: "CHAPTER VII",
    title: "The Art of Teaching",
    subtitle: "Sharing Knowledge",
    targetPageIndex: 18,
    seoTitle: "Programming Instruction & Teaching Philosophy | Sombit Biswas",
    seoDescription:
      "How Sombit Biswas mentors aspiring developers with beginner-friendly foundations, practical hands-on coding, and real-world project guidance.",
    keywords: [
      "programming instructor",
      "coding mentorship",
      "learn web development",
      "Sombit Biswas teaching",
    ],
  },
  {
    slug: "beyond-the-pages",
    chapterId: "beyond",
    roman: "CHAPTER VIII",
    title: "Beyond the Pages",
    subtitle: "The Person Behind the Profession",
    targetPageIndex: 20,
    seoTitle: "Beyond the Pages — Philosophy & Ambitions | Sombit Biswas",
    seoDescription:
      "Personal reflections, creative thinking, continuous learning philosophy, and future engineering ambitions of Sombit Biswas.",
    keywords: [
      "Sombit Biswas philosophy",
      "creative engineering",
      "software craftsmanship",
    ],
  },
  {
    slug: "contact",
    chapterId: "contact",
    roman: "FINAL CHAPTER",
    title: "Contact Sombit Biswas",
    subtitle: "Every Great Project Begins With a Conversation",
    targetPageIndex: 22,
    seoTitle: "Contact Sombit Biswas — Collaborate or Hire | The Story of Sombit",
    seoDescription:
      "Get in touch with Sombit Biswas for website development, full-stack web applications, technical consultation, or programming mentorship.",
    keywords: [
      "contact Sombit Biswas",
      "hire full-stack developer",
      "ItzTec contact",
    ],
  },
];

export function getJourneyChapterBySlug(
  slug: string
): JourneyChapterRoute | undefined {
  return JOURNEY_CHAPTERS.find((c) => c.slug === slug);
}
