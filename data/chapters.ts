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
    chapterId: "skills",
    chapterRoman: "CHAPTER III",
    title: "The Art of Development",
    subtitle: "Tools of My Craft",
    variant: "skills-left",
    stainSeed: 8,
  },
  {
    pageIndex: 8,
    romanPage: "ix",
    chapterId: "skills",
    chapterRoman: "CHAPTER III",
    title: "The Art of Development",
    subtitle: "Data, Craft & Instrumentation",
    variant: "skills-right",
    stainSeed: 9,
  },
  {
    pageIndex: 9,
    romanPage: "x",
    chapterId: "projects",
    chapterRoman: "CHAPTER IV",
    title: "Works and Creations — I",
    subtitle: "Customer Support Ticket Intelligence",
    variant: "project-ml",
    stainSeed: 10,
  },
  {
    pageIndex: 10,
    romanPage: "xi",
    chapterId: "projects",
    chapterRoman: "CHAPTER IV",
    title: "Works and Creations — II",
    subtitle: "GetTutor",
    variant: "project-gettutor",
    stainSeed: 11,
  },
  {
    pageIndex: 11,
    romanPage: "xii",
    chapterId: "projects",
    chapterRoman: "CHAPTER IV",
    title: "Works and Creations — III",
    subtitle: "Be A Coder",
    variant: "project-beacoder",
    stainSeed: 12,
  },
  {
    pageIndex: 12,
    romanPage: "xiii",
    chapterId: "projects",
    chapterRoman: "CHAPTER IV",
    title: "Works and Creations — IV",
    subtitle: "Mind-Care",
    variant: "project-mindcare",
    stainSeed: 13,
  },
  {
    pageIndex: 13,
    romanPage: "xiv",
    chapterId: "projects",
    chapterRoman: "CHAPTER IV",
    title: "Works and Creations — V",
    subtitle: "Freelance Projects",
    variant: "project-freelance",
    stainSeed: 14,
  },
  {
    pageIndex: 14,
    romanPage: "xv",
    chapterId: "services",
    chapterRoman: "CHAPTER V",
    title: "Services",
    subtitle: "What I Can Create",
    variant: "services-left",
    stainSeed: 15,
  },
  {
    pageIndex: 15,
    romanPage: "xvi",
    chapterId: "services",
    chapterRoman: "CHAPTER V",
    title: "Services — Commissions",
    subtitle: "Maintenance, Consultation & Education",
    variant: "services-right",
    stainSeed: 16,
  },
  {
    pageIndex: 16,
    romanPage: "xvii",
    chapterId: "teaching",
    chapterRoman: "CHAPTER VI",
    title: "The Art of Teaching",
    subtitle: "Sharing Knowledge",
    variant: "teaching-left",
    stainSeed: 17,
  },
  {
    pageIndex: 17,
    romanPage: "xviii",
    chapterId: "teaching",
    chapterRoman: "CHAPTER VI",
    title: "The Art of Teaching",
    subtitle: "Scholar's Journal",
    variant: "teaching-right",
    stainSeed: 18,
  },
  {
    pageIndex: 18,
    romanPage: "xix",
    chapterId: "beyond",
    chapterRoman: "CHAPTER VII",
    title: "Beyond the Pages",
    subtitle: "The Person Behind the Profession",
    variant: "beyond-left",
    stainSeed: 19,
  },
  {
    pageIndex: 19,
    romanPage: "xx",
    chapterId: "beyond",
    chapterRoman: "CHAPTER VII",
    title: "Beyond the Pages — Ambitions",
    subtitle: "Notes for Future Chapters",
    variant: "beyond-right",
    stainSeed: 20,
  },
  {
    pageIndex: 20,
    romanPage: "xxi",
    chapterId: "contact",
    chapterRoman: "FINAL CHAPTER",
    title: "The Next Chapter Begins",
    subtitle: "Every Great Project Begins With a Conversation",
    variant: "contact-left",
    stainSeed: 21,
  },
  {
    pageIndex: 21,
    romanPage: "xxii",
    chapterId: "contact",
    chapterRoman: "FINAL CHAPTER",
    title: "Dispatch a Letter",
    subtitle: "Correspondence & Epilogue",
    variant: "contact-right",
    stainSeed: 22,
  },
  {
    pageIndex: 22,
    romanPage: "xxiii",
    chapterId: "epilogue",
    chapterRoman: "EPILOGUE",
    title: "The Chronicle Remembered",
    subtitle: "Across All Seven Chapters",
    variant: "epilogue-left",
    stainSeed: 23,
  },
  {
    pageIndex: 23,
    romanPage: "xxiv",
    chapterId: "epilogue",
    chapterRoman: "EPILOGUE",
    title: "The Full Journey",
    subtitle: "From First Curiosity to Horizon",
    variant: "epilogue-right",
    stainSeed: 24,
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
    id: "skills",
    roman: "CHAPTER III",
    title: "The Art of Development",
    subtitle: "Tools of My Craft",
    targetPageIndex: 7,
    targetRomanPage: "viii",
  },
  {
    id: "projects",
    roman: "CHAPTER IV",
    title: "Works and Creations",
    subtitle: "Things I Have Built",
    targetPageIndex: 9,
    targetRomanPage: "x",
  },
  {
    id: "services",
    roman: "CHAPTER V",
    title: "Services",
    subtitle: "What I Can Create",
    targetPageIndex: 14,
    targetRomanPage: "xv",
  },
  {
    id: "teaching",
    roman: "CHAPTER VI",
    title: "The Art of Teaching",
    subtitle: "Sharing Knowledge",
    targetPageIndex: 16,
    targetRomanPage: "xvii",
  },
  {
    id: "beyond",
    roman: "CHAPTER VII",
    title: "Beyond the Pages",
    subtitle: "The Person Behind the Profession",
    targetPageIndex: 18,
    targetRomanPage: "xix",
  },
  {
    id: "contact",
    roman: "FINAL CHAPTER",
    title: "The Next Chapter Begins",
    subtitle: "Correspondence & Inquiry",
    targetPageIndex: 20,
    targetRomanPage: "xxi",
  },
  {
    id: "epilogue",
    roman: "EPILOGUE",
    title: "The Full Journey",
    subtitle: "Animated Chronicle & Closing Line",
    targetPageIndex: 22,
    targetRomanPage: "xxiii",
  },
];
