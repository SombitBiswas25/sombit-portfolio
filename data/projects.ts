export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  editableNote?: string;
  technologies: string[];
  features: string[];
  challenges: string;
  image: string;
  imageAlt: string;
  liveUrl?: string;
  liveLabel?: string;
  githubUrl?: string;
  githubLabel?: string;
  sketchAnnotation: string;
  isEditableShowcase?: boolean;
  showcaseEntries?: {
    name: string;
    category: string;
    summary: string;
    image: string;
    editableStatus: string;
  }[];
}

export const projectsData: ProjectItem[] = [
  {
    id: "ticket-intelligence",
    number: "PROJECT 01",
    title: "Customer Support Ticket Intelligence System",
    subtitle: "Machine Learning Classification & Response Engine",
    description:
      "A machine learning-based customer support ticket classification system designed to categorize incoming support requests and assist with context-aware first responses locally.",
    technologies: [
      "Python",
      "FastAPI",
      "TF-IDF",
      "Multinomial Logistic Regression",
    ],
    features: [
      "Automated ticket classification across support categories",
      "Context-aware first response generation workflow",
      "Local execution without external inference lock-in",
      "Structured model evaluation & accuracy diagnostics",
    ],
    challenges:
      "Balancing lightweight TF-IDF vectorization with reliable multi-class precision on varied customer phrasing while keeping FastAPI inference fast and self-contained locally.",
    image: "/images/project-ticket-ml.svg",
    imageAlt:
      "Vintage sepia schematic illustration of the Customer Support Ticket Intelligence System",
    liveLabel: "Runs Locally (FastAPI Inference Service)",
    githubLabel: "[ADD REPOSITORY URL]",
    sketchAnnotation: "Folio IV-A · NLP & Classification Blueprint",
  },
  {
    id: "gettutor",
    number: "PROJECT 02",
    title: "GetTutor",
    subtitle: "Student & Teacher Connection Platform",
    description:
      "An educational platform connecting students and teachers, enabling learners to discover suitable tutors and bridge the gap between guidance and study.",
    technologies: ["Firebase", "HTML", "CSS", "JavaScript"],
    features: [
      "Tutor discovery & structured subject filtering",
      "Student-to-tutor inquiry & connection flow",
      "Firebase-powered cloud data & authentication",
      "Responsive interface built for desktop & mobile learners",
    ],
    challenges:
      "Designing a clear, approachable matching experience for both students and educators while keeping real-time Firebase queries lean and responsive.",
    image: "/images/gettutor-preview.png",
    imageAlt: "GetTutor educational platform interface preview",
    liveUrl: "https://gettutor.itztec.com",
    liveLabel: "gettutor.itztec.com",
    githubLabel: "[ADD REPOSITORY URL]",
    sketchAnnotation: "Folio IV-B · Live Educational Marketplace",
  },
  {
    id: "be-a-coder",
    number: "PROJECT 03",
    title: "Be A Coder",
    subtitle: "Programming & Educational Web Platform",
    description:
      "A programming and educational web platform focused on helping learners build practical coding knowledge and engage with structured developer learning paths.",
    technologies: ["Next.js", "React", "TypeScript", "Web Platform"],
    features: [
      "Modern Next.js architecture for fast educational browsing",
      "Structured programming learning experience",
      "Interactive developer-oriented interface",
      "Built around practical skill development",
    ],
    challenges:
      "Organizing technical learning tracks so newcomers feel welcomed without losing the structure needed for genuine developer readiness.",
    image: "/images/beacoder-preview.png",
    imageAlt: "Be A Coder programming platform preview",
    liveUrl: "https://beacoder.itztec.com",
    liveLabel: "beacoder.itztec.com",
    githubLabel: "[ADD REPOSITORY URL]",
    sketchAnnotation: "Folio IV-C · Live Coding Education Platform",
  },
  {
    id: "mind-care",
    number: "PROJECT 04",
    title: "Mind-Care",
    subtitle: "Web-Based Wellness & Care Application",
    description:
      "A web-based application project focused on thoughtful digital support and calm, accessible user interaction.",
    editableNote:
      "Detailed case-study description, feature breakdown, and deployment links are intentionally kept editable in data/projects.ts.",
    technologies: ["Web Application", "Frontend & Backend Craft"],
    features: [
      "Calm, human-centered web interface",
      "Structured user flow for reflective interaction",
      "Modular architecture prepared for expansion",
      "Editable project specifications & milestones",
    ],
    challenges:
      "Designing an uncluttered digital space where visual calm and dependable technical structure reinforce one another.",
    image: "/images/project-mindcare.jpg",
    imageAlt: "Mind-Care antique architectural sanctuary plate illustration",
    liveLabel: "[ADD LIVE URL]",
    githubLabel: "[ADD REPOSITORY URL]",
    sketchAnnotation: "Folio IV-D · Editable Manuscript Plate",
  },
  {
    id: "freelance-projects",
    number: "PROJECT 05",
    title: "Freelance Projects",
    subtitle: "Business Websites & Client Commissions",
    description:
      "An editable showcase of business websites, educational portals, and custom web solutions crafted for clients through freelance practice and ItzTec.",
    editableNote:
      "Client entries below can be expanded, edited, or linked in data/projects.ts as new commissions are published.",
    technologies: ["HTML", "CSS", "JavaScript", "PHP", "Laravel", "Next.js"],
    features: [
      "Custom business websites tailored to client brand & goals",
      "Student & administrative web portals",
      "Responsive mobile-first layout engineering",
      "Ongoing maintenance & technical consultation",
    ],
    challenges:
      "Translating varied non-technical client requirements into clean, reliable web products delivered on schedule.",
    image: "/images/abcad-preview.png",
    imageAlt: "Client business portal and freelance showcase preview",
    liveUrl: "https://itztec.com",
    liveLabel: "itztec.com (Studio Portal)",
    githubLabel: "[ADD CLIENT SHOWCASE LINKS]",
    sketchAnnotation: "Folio IV-E · Client & Commission Ledger",
    isEditableShowcase: true,
    showcaseEntries: [
      {
        name: "AB CAD Academy Portal",
        category: "Educational Business Portal",
        summary:
          "Custom academy portal & student dashboard craft (editable client entry).",
        image: "/images/abcad-preview.png",
        editableStatus: "Editable Showcase Entry",
      },
      {
        name: "FindProp Rental Showcase",
        category: "Real Estate Web Interface",
        summary:
          "Property discovery interface for local residential and commercial listings (editable client entry).",
        image: "/images/findprop-preview.png",
        editableStatus: "Editable Showcase Entry",
      },
    ],
  },
];
