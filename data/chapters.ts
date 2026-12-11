export interface BookPageMeta {
  pageIndex: number; // 0-based inside the flip engine
  romanPage: string;
  chapterId: string;
  chapterRoman?: string;
  title: string;
  subtitle?: string;
  variant:
    | "inside-cover"
    | "preface"
    | "toc"
    | "author-left"
    | "author-right"
    | "journey-left"
    | "journey-right"
    | "experience-left"
    | "experience-right"
    | "skills-left"
    | "skills-right"
    | "project-ml"
    | "project-gettutor"
    | "project-beacoder"
    | "project-mindcare"
    | "project-freelance"
    | "services-left"
    | "services-right"
    | "teaching-left"
    | "teaching-right"
    | "beyond-left"
    | "beyond-right"
    | "contact-left"
    | "contact-right"
    | "epilogue-left"
    | "epilogue-right";
  stainSeed: number;
}

export interface TocEntry {
  id: string;
  roman: string;
  title: string;
  subtitle: string;
  targetPageIndex: number;
  targetRomanPage: string;
}

export const bookPages: BookPageMeta[] = [
  {
    pageIndex: 0,
    romanPage: "i",
    chapterId: "front-matter",
    title: "Ex Libris & Dedication",
    variant: "inside-cover",
    stainSeed: 1,
  },
  {
    pageIndex: 1,
    romanPage: "ii",
    chapterId: "preface",
    title: "Preface",
    variant: "preface",
    stainSeed: 2,
  },
  {
    pageIndex: 2,
    romanPage: "iii",
    chapterId: "toc",
    title: "Table of Contents",
    variant: "toc",
    stainSeed: 3,
  },
  {
    pageIndex: 3,
    romanPage: "iv",
    chapterId: "author",
    chapterRoman: "CHAPTER I",
    title: "The Author",
    subtitle: "The Person Behind the Code",
    variant: "author-left",
    stainSeed: 4,
  },
  {
    pageIndex: 4,
    romanPage: "v",
    chapterId: "author",
    chapterRoman: "CHAPTER I",
    title: "The Author — Philosophy",
    subtitle: "Reflections & Craft",
    variant: "author-right",
    stainSeed: 5,
  },
  {
    pageIndex: 5,
    romanPage: "vi",
    chapterId: "journey",
    chapterRoman: "CHAPTER II",
    title: "The Journey",
    subtitle: "A Path Through Knowledge and Creation",
    variant: "journey-left",
    stainSeed: 6,
  },
  {
    pageIndex: 6,
    romanPage: "vii",
    chapterId: "journey",
    chapterRoman: "CHAPTER II",
    title: "The Journey — Chronicles",
    subtitle: "Practice, Freelancing & Instruction",
    variant: "journey-right",
    stainSeed: 7,
  },
  {
    pageIndex: 7,
    romanPage: "viii",
    chapterId: "experience",
    chapterRoman: "CHAPTER III",
    title: "Work Experience",
    subtitle: "Chronicles of Professional Practice",
    variant: "experience-left",
    stainSeed: 8,
  },
  {
    pageIndex: 8,
    romanPage: "ix",
    chapterId: "experience",
    chapterRoman: "CHAPTER III",
    title: "Work Experience — Practice",
    subtitle: "Roles, Client Delivery & Mentorship",
    variant: "experience-right",
    stainSeed: 9,
  },
  {
    pageIndex: 9,
    romanPage: "x",
    chapterId: "skills",
    chapterRoman: "CHAPTER IV",
    title: "The Art of Development",
    subtitle: "Tools of My Craft",
    variant: "skills-left",
    stainSeed: 10,
  },
  {
    pageIndex: 10,
    romanPage: "xi",
    chapterId: "skills",
    chapterRoman: "CHAPTER IV",
    title: "The Art of Development",
    subtitle: "Data, Craft & Instrumentation",
    variant: "skills-right",
    stainSeed: 11,
  },
  {
    pageIndex: 11,
    romanPage: "xii",
    chapterId: "projects",
    chapterRoman: "CHAPTER V",
    title: "Works and Creations — I",
    subtitle: "Customer Support Ticket Intelligence",
    variant: "project-ml",
    stainSeed: 12,
  },
  {
    pageIndex: 12,
    romanPage: "xiii",
    chapterId: "projects",
    chapterRoman: "CHAPTER V",
    title: "Works and Creations — II",
    subtitle: "GetTutor",
    variant: "project-gettutor",
    stainSeed: 13,
  },
  {
    pageIndex: 13,
    romanPage: "xiv",
    chapterId: "projects",
    chapterRoman: "CHAPTER V",
    title: "Works and Creations — III",
    subtitle: "Be A Coder",
    variant: "project-beacoder",
    stainSeed: 14,
  },
  {
    pageIndex: 14,
    romanPage: "xv",
    chapterId: "projects",
    chapterRoman: "CHAPTER V",
    title: "Works and Creations — IV",
    subtitle: "Mind-Care",
    variant: "project-mindcare",
    stainSeed: 15,
  },
  {
    pageIndex: 15,
    romanPage: "xvi",
    chapterId: "projects",
    chapterRoman: "CHAPTER V",
    title: "Works and Creations — V",
    subtitle: "Freelance Projects",
    variant: "project-freelance",
    stainSeed: 16,
  },
  {
    pageIndex: 16,
    romanPage: "xvii",
    chapterId: "services",
    chapterRoman: "CHAPTER VI",
    title: "Services",
    subtitle: "What I Can Create",
    variant: "services-left",
    stainSeed: 17,
  },
  {
    pageIndex: 17,
    romanPage: "xviii",
    chapterId: "services",
    chapterRoman: "CHAPTER VI",
    title: "Services — Commissions",
    subtitle: "Maintenance, Consultation & Education",
    variant: "services-right",
    stainSeed: 18,
  },
  {
    pageIndex: 18,
    romanPage: "xix",
    chapterId: "teaching",
    chapterRoman: "CHAPTER VII",
    title: "The Art of Teaching",
    subtitle: "Sharing Knowledge",
    variant: "teaching-left",
    stainSeed: 19,
  },
  {
    pageIndex: 19,
    romanPage: "xx",
    chapterId: "teaching",
    chapterRoman: "CHAPTER VII",
    title: "The Art of Teaching",
    subtitle: "Scholar's Journal",
    variant: "teaching-right",
    stainSeed: 20,
  },
  {
    pageIndex: 20,
    romanPage: "xxi",
    chapterId: "beyond",
    chapterRoman: "CHAPTER VIII",
    title: "Beyond the Pages",
    subtitle: "The Person Behind the Profession",
    variant: "beyond-left",
    stainSeed: 21,
  },
  {
    pageIndex: 21,
    romanPage: "xxii",
    chapterId: "beyond",
    chapterRoman: "CHAPTER VIII",
    title: "Beyond the Pages — Ambitions",
    subtitle: "Notes for Future Chapters",
    variant: "beyond-right",
    stainSeed: 22,
  },
  {
    pageIndex: 22,
    romanPage: "xxiii",
    chapterId: "contact",
    chapterRoman: "FINAL CHAPTER",
    title: "The Next Chapter Begins",
    subtitle: "Every Great Project Begins With a Conversation",
    variant: "contact-left",
    stainSeed: 23,
  },
  {
    pageIndex: 23,
    romanPage: "xxiv",
    chapterId: "contact",
    chapterRoman: "FINAL CHAPTER",
    title: "Dispatch a Letter",
    subtitle: "Correspondence & Epilogue",
    variant: "contact-right",
    stainSeed: 24,
  },
  {
    pageIndex: 24,
    romanPage: "xxv",
    chapterId: "epilogue",
    chapterRoman: "EPILOGUE",
    title: "The Chronicle Remembered",
    subtitle: "Across All Eight Chapters",
    variant: "epilogue-left",
    stainSeed: 25,
  },
  {
    pageIndex: 25,
    romanPage: "xxvi",
    chapterId: "epilogue",
    chapterRoman: "EPILOGUE",
    title: "The Full Journey",
    subtitle: "From First Curiosity to Horizon",
    variant: "epilogue-right",
    stainSeed: 26,
  },
];

export const tocEntries: TocEntry[] = [
  {
    id: "preface",
    roman: "PROLOGUE",
    title: "Preface & Dedication",
    subtitle: "Opening words of the manuscript",
    targetPageIndex: 1,
    targetRomanPage: "ii",
  },
  {
    id: "author",
    roman: "CHAPTER I",
    title: "The Author",
    subtitle: "The Person Behind the Code",
    targetPageIndex: 3,
    targetRomanPage: "iv",
  },
  {
    id: "journey",
    roman: "CHAPTER II",
    title: "The Journey",
    subtitle: "A Path Through Knowledge and Creation",
    targetPageIndex: 5,
    targetRomanPage: "vi",
  },
  {
    id: "experience",
    roman: "CHAPTER III",
    title: "Work Experience",
    subtitle: "Professional Roles & Industry Practice",
    targetPageIndex: 7,
    targetRomanPage: "viii",
  },
  {
    id: "skills",
    roman: "CHAPTER IV",
    title: "The Art of Development",
    subtitle: "Tools of My Craft",
    targetPageIndex: 9,
    targetRomanPage: "x",
  },
  {
    id: "projects",
    roman: "CHAPTER V",
    title: "Works and Creations",
    subtitle: "Things I Have Built",
    targetPageIndex: 11,
    targetRomanPage: "xii",
  },
  {
    id: "services",
    roman: "CHAPTER VI",
    title: "Services",
    subtitle: "What I Can Create",
    targetPageIndex: 16,
    targetRomanPage: "xvii",
  },
  {
    id: "teaching",
    roman: "CHAPTER VII",
    title: "The Art of Teaching",
    subtitle: "Sharing Knowledge",
    targetPageIndex: 18,
    targetRomanPage: "xix",
  },
  {
    id: "beyond",
    roman: "CHAPTER VIII",
    title: "Beyond the Pages",
    subtitle: "The Person Behind the Profession",
    targetPageIndex: 20,
    targetRomanPage: "xxi",
  },
  {
    id: "contact",
    roman: "FINAL CHAPTER",
    title: "The Next Chapter Begins",
    subtitle: "Correspondence & Inquiry",
    targetPageIndex: 22,
    targetRomanPage: "xxiii",
  },
  {
    id: "epilogue",
    roman: "EPILOGUE",
    title: "The Full Journey",
    subtitle: "Animated Chronicle & Closing Line",
    targetPageIndex: 24,
    targetRomanPage: "xxv",
  },
];
