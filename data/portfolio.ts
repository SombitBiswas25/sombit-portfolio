export interface TimelineEntry {
  id: string;
  dateLabel: string;
  category: "Education" | "Craft" | "Teaching" | "Creation";
  title: string;
  subtitle: string;
  description: string;
  marginalia: string;
}

export interface WorkExperienceEntry {
  id: string;
  role: string;
  company: string;
  location: string;
  employmentType: string;
  period: string;
  summary: string;
  highlights: string[];
  technologies: string[];
  marginalia: string;
}

export type SkillLevel =
  | "PRACTICAL EXPERIENCE"
  | "WORKING KNOWLEDGE"
  | "FAMILIAR WITH";

export interface SkillItem {
  name: string;
  level: SkillLevel;
  note: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  latinSubtitle: string;
  sketchType: "compass" | "gear" | "ledger" | "quill";
  items: SkillItem[];
}

export interface ServiceItem {
  id: string;
  roman: string;
  title: string;
  description: string;
  craftNote: string;
  iconKey:
    | "globe"
    | "layers"
    | "building"
    | "server"
    | "wrench"
    | "compass"
    | "book";
}

export const portfolioData = {
  bookTitle: "THE STORY OF SOMBIT",
  authorName: "SOMBIT BISWAS",
  subtitle: "A JOURNEY THROUGH CODE, CREATIVITY & TECHNOLOGY.",
  establishedYear: "[EDITABLE YEAR]",
  editionNote: "ARCHIVAL MANUSCRIPT · FOLIO I",
  dedication:
    "Every journey begins with curiosity. Every creation begins with an idea.",
  preface:
    "This book tells the story of Sombit Biswas — a journey shaped by curiosity, technology, creativity, learning, and the desire to build meaningful digital experiences.",
  prefaceContext:
    "Within these aged leaves lies the chronicle of an engineer, craftsman, and teacher: from early academic foundations in Computer Science and Engineering to full-stack web architecture, client craft, and guiding aspiring programmers.",

  author: {
    name: "Sombit Biswas",
    portrait: "/images/sombit.png",
    signature: "/images/sig_sombit.png",
    identities: [
      "Full-Stack Web Developer",
      "Freelancer",
      "Programming Instructor",
      "Technology Enthusiast",
      "Digital Creator",
    ],
    introduction:
      "I am Sombit Biswas, a Computer Science and Engineering graduate passionate about building meaningful digital experiences. I enjoy transforming ideas into functional websites and applications while helping others understand programming through practical learning.",
    biography:
      "My path into software engineering grew from a deep curiosity about how ideas on paper become living systems on a screen. Across diploma studies, a B.Tech in Computer Science and Engineering, client work, and classroom mentoring, I have treated every project as a craft that balances clean structure with human clarity.",
    philosophy:
      "Technology should serve clarity and purpose rather than complexity for its own sake. Whether writing backend logic or guiding a student through their first line of code, I believe real mastery shows in how simple and dependable the final work feels.",
    interests: [
      "Full-stack web architecture & thoughtful interface design",
      "Applied machine learning & intelligent text systems",
      "Technical education & practical mentorship",
      "Independent digital product craftsmanship",
    ],
    motivation:
      "Seeing an abstract concept click for a student—or watching a business owner launch a digital tool that solves a real daily problem—is what drives me to keep building and refining my craft.",
    marginaliaNote:
      "First observed: a lasting passion for turning stubborn problems into calm, working software.",
  },

  timeline: [
    {
      id: "diploma",
      dateLabel: "[Editable Date]",
      category: "Education",
      title: "Diploma Education",
      subtitle: "Foundational Engineering Studies",
      description:
        "Built the early technical discipline in computing fundamentals, problem-solving, and structured systems thinking.",
      marginalia: "Early foundations in logic & engineering.",
    },
    {
      id: "btech",
      dateLabel: "[Editable Date]",
      category: "Education",
      title: "B.Tech in Computer Science & Engineering",
      subtitle: "Undergraduate Engineering Studies",
      description:
        "Deepened understanding of algorithms, data structures, databases, software engineering, and web systems.",
      marginalia: "Theory tested through code.",
    },
    {
      id: "graduation",
      dateLabel: "[Editable Date]",
      category: "Education",
      title: "Graduation in CSE",
      subtitle: "Computer Science & Engineering Graduate",
      description:
        "Completed formal engineering degree and transitioned focus fully toward full-stack creation, applied projects, and teaching.",
      marginalia: "A new chapter unlocked.",
    },
    {
      id: "webdev",
      dateLabel: "[Editable Period]",
      category: "Craft",
      title: "Technical Learning & Web Development",
      subtitle: "Frontend, Backend & Database Mastery",
      description:
        "Hands-on immersion across HTML, CSS, JavaScript, React, Next.js, PHP, Laravel, Python, Node.js, MySQL, and MongoDB.",
      marginalia: "From markup to full systems.",
    },
    {
      id: "freelancing",
      dateLabel: "[Editable Period]",
      category: "Craft",
      title: "Freelancing & Client Websites",
      subtitle: "ItzTec & Independent Client Craft",
      description:
        "Designing and delivering responsive business websites, web portals, and custom full-stack solutions tailored to real client needs.",
      marginalia: "Real users, real deadlines.",
    },
    {
      id: "instruction",
      dateLabel: "[Editable Period]",
      category: "Teaching",
      title: "Programming Instruction",
      subtitle: "Mentoring Aspiring Developers",
      description:
        "Guiding learners from foundational syntax to building complete real-world projects with confidence and curiosity.",
      marginalia: "Teaching sharpens understanding.",
    },
    {
      id: "projects",
      dateLabel: "Ongoing",
      category: "Creation",
      title: "Personal & Applied Engineering Projects",
      subtitle: "GetTutor, Be A Coder, Ticket Intelligence & More",
      description:
        "Continuously researching, prototyping, and shipping educational platforms, ML utilities, and modern web applications.",
      marginalia: "The ink is still wet.",
    },
  ] as TimelineEntry[],

  workExperience: [
    {
      id: "itztec-fullstack",
      role: "Full-Stack Web Developer & Founder",
      company: "ItzTec",
      location: "[Editable Location]",
      employmentType: "Freelance & Studio",
      period: "[Editable Period]",
      summary:
        "Designing, architecting, and delivering custom websites, student portals, and full-stack web applications tailored to real client and business workflows.",
      highlights: [
        "Built responsive business storefronts, administrative consoles, and database-backed portals from discovery to deployment.",
        "Engineered PHP/Laravel, React, and Next.js solutions with ongoing maintenance and technical consultation.",
      ],
      technologies: ["Next.js", "React", "PHP", "Laravel", "MySQL"],
      marginalia: "Crafted for real users and dependable delivery.",
    },
    {
      id: "programming-instructor",
      role: "Programming Instructor & Technical Mentor",
      company: "Independent & Educational Platforms",
      location: "[Editable Location]",
      employmentType: "Instruction",
      period: "[Editable Period]",
      summary:
        "Mentoring aspiring developers from foundational programming concepts through hands-on full-stack application development.",
      highlights: [
        "Guided learners through practical coding projects, debugging sessions, and clean architectural habits.",
        "Built educational web initiatives including Be A Coder and GetTutor to bridge structured learning and mentorship.",
      ],
      technologies: ["JavaScript", "Python", "HTML/CSS", "Git", "Firebase"],
      marginalia: "Clarity in teaching deepens engineering craft.",
    },
    {
      id: "applied-systems-builder",
      role: "Applied Web & ML Systems Builder",
      company: "Independent Engineering Practice",
      location: "[Editable Location]",
      employmentType: "Project Practice",
      period: "Ongoing",
      summary:
        "Prototyping and shipping applied machine learning utilities and modern web platforms focused on practical utility.",
      highlights: [
        "Developed local FastAPI & Scikit-learn text classification pipelines for customer support ticket intelligence.",
        "Designed accessible web interfaces combining clean structure, security hygiene, and maintainable backends.",
      ],
      technologies: ["Python", "FastAPI", "TypeScript", "Tailwind CSS", "SQL"],
      marginalia: "Every prototype teaches a new trade.",
    },
  ] as WorkExperienceEntry[],

  skills: [
    {
      id: "frontend",
      title: "Frontend Development",
      latinSubtitle: "ARS VISUALIS & INTERACTIO",
      sketchType: "compass",
      items: [
        {
          name: "HTML5",
          level: "PRACTICAL EXPERIENCE",
          note: "Semantic manuscript structure & accessibility",
        },
        {
          name: "CSS3 & Tailwind",
          level: "PRACTICAL EXPERIENCE",
          note: "Responsive layouts, custom aesthetics & motion",
        },
        {
          name: "JavaScript",
          level: "PRACTICAL EXPERIENCE",
          note: "Interactive DOM engineering & async workflows",
        },
        {
          name: "React & Next.js",
          level: "WORKING KNOWLEDGE",
          note: "Component architecture & full-stack web apps",
        },
      ],
    },
    {
      id: "backend",
      title: "Backend Development",
      latinSubtitle: "MACHINA SERVIENTIS",
      sketchType: "gear",
      items: [
        {
          name: "PHP",
          level: "PRACTICAL EXPERIENCE",
          note: "Server-side web applications & custom APIs",
        },
        {
          name: "Laravel",
          level: "WORKING KNOWLEDGE",
          note: "Structured MVC backends & database routing",
        },
        {
          name: "Python",
          level: "WORKING KNOWLEDGE",
          note: "FastAPI services & classical ML pipelines",
        },
        {
          name: "Node.js",
          level: "WORKING KNOWLEDGE",
          note: "JavaScript runtime & web service tooling",
        },
      ],
    },
    {
      id: "database",
      title: "Database Systems",
      latinSubtitle: "ARCHIVUM DATARUM",
      sketchType: "ledger",
      items: [
        {
          name: "MySQL",
          level: "PRACTICAL EXPERIENCE",
          note: "Relational schema design & query craft",
        },
        {
          name: "MongoDB",
          level: "WORKING KNOWLEDGE",
          note: "Document-oriented storage for modern apps",
        },
        {
          name: "Firebase",
          level: "WORKING KNOWLEDGE",
          note: "Realtime cloud data & auth integration",
        },
      ],
    },
    {
      id: "tools",
      title: "Tools & Technologies",
      latinSubtitle: "INSTRUMENTA ARTIFICIS",
      sketchType: "quill",
      items: [
        {
          name: "Git",
          level: "WORKING KNOWLEDGE",
          note: "Version control & branching discipline",
        },
        {
          name: "GitHub",
          level: "PRACTICAL EXPERIENCE",
          note: "Repository collaboration & project publishing",
        },
        {
          name: "VS Code",
          level: "PRACTICAL EXPERIENCE",
          note: "Primary workbench & debugging environment",
        },
        {
          name: "FastAPI & Scikit-learn",
          level: "FAMILIAR WITH",
          note: "Local ML inference APIs & text classification",
        },
      ],
    },
  ] as SkillCategory[],

  services: [
    {
      id: "website-dev",
      roman: "I.",
      title: "Website Development",
      description:
        "Bespoke, responsive websites crafted from clean markup to thoughtful interaction, built for speed, clarity, and lasting impression.",
      craftNote: "Tailored structure & visual identity",
      iconKey: "globe",
    },
    {
      id: "fullstack-apps",
      roman: "II.",
      title: "Full-Stack Web Applications",
      description:
        "End-to-end web systems uniting intuitive user interfaces with dependable server logic, authentication, and structured databases.",
      craftNote: "Frontend, API & data in harmony",
      iconKey: "layers",
    },
    {
      id: "business-web",
      roman: "III.",
      title: "Business Website Development",
      description:
        "Trustworthy digital storefronts and service portals designed to present your business clearly and convert visitors into inquiries.",
      craftNote: "Designed for real-world clients",
      iconKey: "building",
    },
    {
      id: "php-laravel",
      roman: "IV.",
      title: "PHP & Laravel Development",
      description:
        "Maintainable PHP and Laravel backends, custom administrative panels, form workflows, and MySQL-backed web portals.",
      craftNote: "Proven server-side craftsmanship",
      iconKey: "server",
    },
    {
      id: "maintenance",
      roman: "V.",
      title: "Website Maintenance",
      description:
        "Steady upkeep, bug resolution, performance tuning, security hygiene, and incremental updates to keep live websites healthy.",
      craftNote: "Ongoing stewardship & care",
      iconKey: "wrench",
    },
    {
      id: "consultation",
      roman: "VI.",
      title: "Technical Consultation",
      description:
        "Practical guidance on architecture choices, technology stacks, project scoping, and turning raw ideas into buildable roadmaps.",
      craftNote: "Clear architectural direction",
      iconKey: "compass",
    },
    {
      id: "education",
      roman: "VII.",
      title: "Programming Education",
      description:
        "Beginner-friendly, hands-on coding mentorship focused on building genuine understanding through practical projects.",
      craftNote: "Clarity over memorization",
      iconKey: "book",
    },
  ] as ServiceItem[],

  teaching: {
    quote: "Knowledge becomes meaningful when it is shared.",
    philosophy:
      "Programming can feel intimidating when taught purely as abstract rules on a blackboard. As an instructor, I break complex technical concepts down into small, observable steps—connecting every loop, function, and database query to something tangible the student can build and test immediately.",
    pillars: [
      {
        title: "Beginner-Friendly Foundations",
        text: "Meeting each learner where they are, replacing jargon with clear mental models and patient step-by-step reasoning.",
      },
      {
        title: "Practical Learning by Doing",
        text: "Writing real code from the very first session—debugging errors together rather than fearing them.",
      },
      {
        title: "Demystifying Hard Concepts",
        text: "Turning asynchronous logic, state, APIs, and databases into visual, relatable analogies backed by live examples.",
      },
      {
        title: "Confidence Through Real Projects",
        text: "Guiding students from small exercises to complete working applications they can explain, deploy, and be proud of.",
      },
    ],
    journalNote:
      "Scholar's Margin: The best moment in instruction is when a student stops asking 'what should I type?' and asks 'what if I try this instead?'",
  },

  beyondPages: {
    epigraph:
      "A craftsperson is shaped not only by the tools on their bench, but by how they observe the world beyond it.",
    entries: [
      {
        heading: "Personal Interests",
        editableTag: "Editable Reflection",
        body: "Exploring how storytelling, history, and visual design can make modern software feel warmer and more human—alongside continuous curiosity in emerging web technologies and applied intelligence.",
      },
      {
        heading: "Creative Thinking",
        editableTag: "Editable Reflection",
        body: "Approaching engineering problems like an architect sketching in a notebook: questioning assumptions early, prototyping boldly, and refining details until form and function support one another.",
      },
      {
        heading: "Learning Philosophy",
        editableTag: "Editable Reflection",
        body: "Remaining a perpetual student. Technology evolves every season, yet strong fundamentals, curiosity, and the willingness to build from scratch keep any developer adaptable.",
      },
      {
        heading: "Future Ambitions",
        editableTag: "Editable Reflection",
        body: "Building enduring digital products through ItzTec and independent creations, collaborating on meaningful engineering challenges, and helping more aspiring builders enter technology with confidence.",
      },
    ],
  },

  contact: {
    headline: "EVERY GREAT PROJECT BEGINS WITH A CONVERSATION.",
    subheadline: "Let's build something meaningful together.",
    email: "helpitztec@gmail.com",
    phone: "[ADD PHONE NUMBER]",
    website: "https://itztec.com",
    github: "https://github.com/SombitBiswas25",
    linkedin: "[ADD PROFILE URL]",
    closingQuote: "Thank you for reading my story.",
    signatureName: "SOMBIT BISWAS",
  },
};
