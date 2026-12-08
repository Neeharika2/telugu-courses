import { randomBytes, scryptSync } from "node:crypto";
import type {
  Course,
  Db,
  Lesson,
  Section,
  User,
} from "./types";

const SAMPLE_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

const users: User[] = [
  {
    id: "u_admin",
    name: "Srikanth Rao",
    email: "admin@telugucourses.in",
    passwordHash: hashPassword("admin123"),
    role: "admin",
    createdAt: daysAgo(120),
  },
  {
    id: "u_student",
    name: "Anusha Reddy",
    email: "student@telugucourses.in",
    passwordHash: hashPassword("student123"),
    role: "student",
    createdAt: daysAgo(42),
  },
  ...(
    [
      ["u_s2", "Mahesh Babu G", "mahesh@example.com"],
      ["u_s3", "Divya Sree", "divya@example.com"],
      ["u_s4", "Karthik Varma", "karthik@example.com"],
      ["u_s5", "Sneha Priya", "sneha@example.com"],
      ["u_s6", "Rahul Chowdary", "rahul@example.com"],
      ["u_s7", "Lakshmi Devi", "lakshmi@example.com"],
    ] as const
  ).map(([id, name, email], index) => ({
    id,
    name,
    email,
    passwordHash: hashPassword("student123"),
    role: "student" as const,
    createdAt: daysAgo(38 - index * 4),
  })),
];

type CourseSeed = Omit<Course, "createdAt" | "publishedAt"> & {
  sections: { title: string; lessons: [string, number, boolean?][] }[];
};

const courseSeeds: CourseSeed[] = [
  {
    id: "c_web",
    slug: "full-stack-web-development-telugu",
    title: "Full-Stack Web Development in Telugu",
    subtitle: "Go from zero to deploying real web apps — explained fully in Telugu.",
    description:
      "A complete, project-first path into web development. You will build a real course platform: marketing pages, authentication, a database, payments and deployment. Every concept is explained in Telugu, with English technical terms kept intact so you can read documentation confidently.",
    category: "Development",
    level: "Beginner",
    language: "Telugu",
    priceInr: 0,
    status: "published",
    instructorId: "i_ravi",
    accent: "teal",
    outcomes: [
      "Build responsive websites with HTML, CSS and Tailwind",
      "Write modern JavaScript with confidence",
      "Build full-stack apps with React and Next.js",
      "Design a Postgres database and write secure APIs",
      "Integrate payments and deploy to production",
    ],
    requirements: [
      "A laptop with internet access",
      "No prior coding experience needed",
      "Curiosity and about 6 hours a week",
    ],
    sections: [
      {
        title: "Foundations",
        lessons: [
          ["How the web actually works", 9 * 60, true],
          ["Setting up your tools", 8 * 60],
          ["HTML in 20 minutes", 14 * 60],
          ["CSS layout with Flexbox", 16 * 60],
        ],
      },
      {
        title: "JavaScript essentials",
        lessons: [
          ["Variables, types and functions", 12 * 60],
          ["Arrays, objects and loops", 15 * 60],
          ["The DOM and events", 13 * 60],
          ["Fetching data from APIs", 14 * 60],
        ],
      },
      {
        title: "React and Next.js",
        lessons: [
          ["Components and props", 12 * 60],
          ["State and hooks", 16 * 60],
          ["Routing and layouts in Next.js", 15 * 60],
          ["Deploying your first app", 10 * 60],
        ],
      },
      {
        title: "Build a real project",
        lessons: [
          ["Planning the course platform", 9 * 60],
          ["Authentication and the database", 18 * 60],
          ["Payments and webhooks", 17 * 60],
          ["Ship it: launch checklist", 11 * 60],
        ],
      },
    ],
  },
  {
    id: "c_python",
    slug: "python-for-data-science-telugu",
    title: "Python for Data Science in Telugu",
    subtitle: "Analyse real data with Python, Pandas and clear visualisations.",
    description:
      "Learn Python from the ground up and use it to answer real business questions. You will clean messy data, explore it with Pandas, build charts that communicate, and finish with a complete analysis project you can show in interviews.",
    category: "Data Science",
    level: "Beginner",
    language: "Telugu",
    priceInr: 0,
    status: "published",
    instructorId: "i_ravi",
    accent: "indigo",
    outcomes: [
      "Write clean Python for data work",
      "Clean and reshape data with Pandas",
      "Visualise findings with Matplotlib",
      "Run a complete exploratory analysis",
    ],
    requirements: ["A laptop with internet access", "Basic school maths"],
    sections: [
      {
        title: "Python basics",
        lessons: [
          ["Why Python for data", 7 * 60, true],
          ["Installing Python and Jupyter", 9 * 60],
          ["Lists, dicts and loops", 14 * 60],
          ["Functions and files", 13 * 60],
        ],
      },
      {
        title: "Data with Pandas",
        lessons: [
          ["Series and DataFrames", 15 * 60],
          ["Loading CSV and Excel data", 12 * 60],
          ["Cleaning missing values", 16 * 60],
          ["Grouping and aggregation", 14 * 60],
        ],
      },
      {
        title: "Visualisation",
        lessons: [
          ["Matplotlib fundamentals", 13 * 60],
          ["Charts that tell a story", 15 * 60],
          ["Seaborn for quick insight", 12 * 60],
        ],
      },
      {
        title: "Your first analysis",
        lessons: [
          ["Framing the question", 8 * 60],
          ["Exploring a sales dataset", 18 * 60],
          ["Presenting your findings", 11 * 60],
        ],
      },
    ],
  },
  {
    id: "c_design",
    slug: "ui-ux-design-telugu",
    title: "UI/UX Design in Telugu",
    subtitle: "Design clean, usable products — from first sketch to Figma handoff.",
    description:
      "A practical design course for people who want to make software that feels effortless. Learn layout, type, colour and interaction, then build a portfolio-ready case study in Figma. No design background required.",
    category: "Design",
    level: "Beginner",
    language: "Telugu",
    priceInr: 0,
    status: "published",
    instructorId: "i_ravi",
    accent: "rose",
    outcomes: [
      "Apply layout, spacing and type systems",
      "Turn user problems into flows",
      "Build a reusable Figma component library",
      "Ship a portfolio case study",
    ],
    requirements: ["A laptop", "Free Figma account"],
    sections: [
      {
        title: "Design thinking",
        lessons: [
          ["What UX really means", 8 * 60, true],
          ["Understanding your user", 12 * 60],
          ["Flows before screens", 11 * 60],
        ],
      },
      {
        title: "Visual design",
        lessons: [
          ["Spacing and layout grids", 14 * 60],
          ["Typography that reads well", 13 * 60],
          ["Colour and contrast", 12 * 60],
          ["Designing for mobile first", 15 * 60],
        ],
      },
      {
        title: "Figma in practice",
        lessons: [
          ["Frames, auto layout and constraints", 16 * 60],
          ["Components and variants", 15 * 60],
          ["Prototyping interactions", 13 * 60],
          ["Handoff to developers", 10 * 60],
        ],
      },
      {
        title: "Portfolio project",
        lessons: [
          ["Choosing a real brief", 7 * 60],
          ["Designing the case study", 17 * 60],
          ["Presenting your work", 9 * 60],
        ],
      },
    ],
  },
  {
    id: "c_marketing",
    slug: "digital-marketing-with-ai-telugu",
    title: "Digital Marketing with AI in Telugu",
    subtitle: "Run campaigns that convert, and let AI do the repetitive work.",
    description:
      "Learn how modern digital marketing actually works — content, SEO, ads and analytics — and how to use AI tools responsibly to research, write and test faster. Built for small business owners and freelancers.",
    category: "Marketing",
    level: "Intermediate",
    language: "Telugu",
    priceInr: 0,
    status: "published",
    instructorId: "i_ravi",
    accent: "amber",
    outcomes: [
      "Plan a full-funnel marketing calendar",
      "Write content that ranks and converts",
      "Launch and measure a paid campaign",
      "Use AI prompts that stay on brand",
    ],
    requirements: ["A laptop", "A business or project to practise on"],
    sections: [
      {
        title: "Marketing foundations",
        lessons: [
          ["Funnel, audience, offer", 10 * 60, true],
          ["Positioning for small brands", 12 * 60],
          ["Choosing your channels", 11 * 60],
        ],
      },
      {
        title: "SEO and content",
        lessons: [
          ["How search actually ranks pages", 14 * 60],
          ["Keyword research in Telugu markets", 13 * 60],
          ["Writing landing page copy", 15 * 60],
          ["Content calendars that last", 10 * 60],
        ],
      },
      {
        title: "Paid ads",
        lessons: [
          ["Meta ads: structure and budget", 16 * 60],
          ["Google Search ads basics", 14 * 60],
          ["Reading the numbers", 12 * 60],
        ],
      },
      {
        title: "AI workflows",
        lessons: [
          ["AI for research and ideation", 12 * 60],
          ["Prompting for on-brand copy", 14 * 60],
          ["Automating reporting", 13 * 60],
          ["A weekly AI marketing routine", 9 * 60],
        ],
      },
    ],
  },
  {
    id: "c_english",
    slug: "spoken-english-for-telugu-speakers",
    title: "Spoken English for Telugu Speakers",
    subtitle: "Speak clearly and confidently at work, in interviews and in life.",
    description:
      "A friendly, practical speaking course designed for Telugu speakers. We fix the mistakes that hold people back, practise real workplace situations, and build the confidence to speak without translating in your head.",
    category: "Language",
    level: "Beginner",
    language: "Telugu + English",
    priceInr: 0,
    status: "published",
    instructorId: "i_ravi",
    accent: "sky",
    outcomes: [
      "Speak in full sentences without translating",
      "Handle introductions and small talk",
      "Give clear updates and presentations",
      "Interview with structured answers",
    ],
    requirements: ["Basic reading ability in English", "Willingness to speak aloud"],
    sections: [
      {
        title: "Everyday speaking",
        lessons: [
          ["Why we hesitate — and the fix", 9 * 60, true],
          ["Introducing yourself naturally", 12 * 60],
          ["Small talk that works", 11 * 60],
          ["Asking and answering clearly", 13 * 60],
        ],
      },
      {
        title: "Workplace English",
        lessons: [
          ["Emails and messages", 12 * 60],
          ["Stand-ups and status updates", 11 * 60],
          ["Disagreeing politely", 10 * 60],
          ["Presenting to a team", 15 * 60],
        ],
      },
      {
        title: "Interview skills",
        lessons: [
          ["Tell me about yourself", 14 * 60],
          ["The STAR method", 13 * 60],
          ["Answering salary questions", 10 * 60],
          ["Mock interview practice", 18 * 60],
        ],
      },
      {
        title: "Confidence and practice",
        lessons: [
          ["Thinking in English", 12 * 60],
          ["Shadowing practice", 11 * 60],
          ["Your 30-day speaking plan", 8 * 60],
        ],
      },
    ],
  },
  {
    id: "c_tally",
    slug: "tally-and-accounting-basics-telugu",
    title: "Tally & Accounting Basics in Telugu",
    subtitle: "Keep clean books for a small business, from day one.",
    description:
      "A practical introduction to accounting and Tally for shop owners, freelancers and accounts assistants. Learn the language of debits and credits, set up a company, record daily entries and produce reports your accountant will love.",
    category: "Business",
    level: "Beginner",
    language: "Telugu",
    priceInr: 0,
    status: "published",
    instructorId: "i_ravi",
    accent: "emerald",
    outcomes: [
      "Understand debits, credits and ledgers",
      "Set up a company in Tally",
      "Record sales, purchases and expenses",
      "Generate GST-ready reports",
    ],
    requirements: ["A laptop with Tally installed", "No accounting background needed"],
    sections: [
      {
        title: "Accounting basics",
        lessons: [
          ["Why books matter", 8 * 60, true],
          ["Debit, credit and the ledger", 14 * 60],
          ["Assets, liabilities and capital", 13 * 60],
        ],
      },
      {
        title: "Tally setup",
        lessons: [
          ["Installing and configuring Tally", 12 * 60],
          ["Creating a company", 10 * 60],
          ["Ledger groups explained", 14 * 60],
        ],
      },
      {
        title: "Day-to-day entries",
        lessons: [
          ["Sales and purchase entries", 15 * 60],
          ["Payments and receipts", 12 * 60],
          ["Expenses and bank reconciliation", 16 * 60],
          ["Fixing common mistakes", 11 * 60],
        ],
      },
      {
        title: "Reports and GST",
        lessons: [
          ["Trial balance and P&L", 13 * 60],
          ["Balance sheet basics", 12 * 60],
          ["GST reports and filing prep", 15 * 60],
        ],
      },
    ],
  },
];

function buildCurriculum() {
  const courses: Course[] = [];
  const sections: Section[] = [];
  const lessons: Lesson[] = [];

  courseSeeds.forEach((seed, courseIndex) => {
    const { sections: sectionSeeds, ...courseFields } = seed;
    courses.push({
      ...courseFields,
      createdAt: daysAgo(60 - courseIndex * 3),
      publishedAt: daysAgo(45 - courseIndex * 3),
    });

    sectionSeeds.forEach((sectionSeed, sectionIndex) => {
      const sectionId = `sec_${courseFields.id}_${sectionIndex + 1}`;
      sections.push({
        id: sectionId,
        courseId: courseFields.id,
        title: sectionSeed.title,
        position: sectionIndex,
      });

      sectionSeed.lessons.forEach(([title, durationSec, isPreview], lessonIndex) => {
        lessons.push({
          id: `les_${courseFields.id}_${sectionIndex + 1}_${lessonIndex + 1}`,
          courseId: courseFields.id,
          sectionId,
          title,
          description:
            "A focused, practical lesson with a worked example you can follow along in your own editor.",
          durationSec,
          position: lessonIndex,
          isPreview: Boolean(isPreview),
          videoUrl: SAMPLE_VIDEO,
        });
      });
    });
  });

  return { courses, sections, lessons };
}

const curriculum = buildCurriculum();

function makeEnrollments() {
  const enrollments = [
    { userId: "u_student", courseId: "c_web", days: 30 },
    { userId: "u_student", courseId: "c_python", days: 18 },
    { userId: "u_student", courseId: "c_english", days: 9 },
    { userId: "u_s2", courseId: "c_web", days: 35 },
    { userId: "u_s2", courseId: "c_marketing", days: 12 },
    { userId: "u_s3", courseId: "c_design", days: 28 },
    { userId: "u_s3", courseId: "c_web", days: 21 },
    { userId: "u_s4", courseId: "c_python", days: 25 },
    { userId: "u_s4", courseId: "c_tally", days: 8 },
    { userId: "u_s5", courseId: "c_design", days: 19 },
    { userId: "u_s6", courseId: "c_web", days: 14 },
    { userId: "u_s6", courseId: "c_python", days: 6 },
    { userId: "u_s7", courseId: "c_english", days: 11 },
    { userId: "u_s7", courseId: "c_marketing", days: 4 },
  ];

  return enrollments.map(({ userId, courseId, days }, index) => ({
    id: `enr_${index + 1}`,
    userId,
    courseId,
    source: index % 3 === 0 ? "website" : index % 3 === 1 ? "instagram" : "referral",
    createdAt: daysAgo(days),
  }));
}

const enrollments = makeEnrollments();

function makeProgress() {
  const progress: Db["progress"] = [];
  const plan: [string, string, number][] = [
    ["u_student", "c_web", 7],
    ["u_student", "c_python", 3],
    ["u_s2", "c_web", 12],
    ["u_s3", "c_web", 4],
    ["u_s3", "c_design", 9],
    ["u_s4", "c_python", 6],
    ["u_s5", "c_design", 3],
    ["u_s6", "c_web", 5],
    ["u_s7", "c_english", 2],
  ];

  plan.forEach(([userId, courseId, completedCount], planIndex) => {
    const courseLessons = curriculum.lessons.filter((l) => l.courseId === courseId);
    courseLessons.slice(0, completedCount).forEach((lesson, lessonIndex) => {
      progress.push({
        id: `prg_${planIndex + 1}_${lessonIndex + 1}`,
        userId,
        courseId,
        lessonId: lesson.id,
        positionSec: lesson.durationSec,
        completed: true,
        updatedAt: daysAgo(10 - (lessonIndex % 5)),
      });
    });
    const next = courseLessons[completedCount];
    if (next) {
      progress.push({
        id: `prg_${planIndex + 1}_next`,
        userId,
        courseId,
        lessonId: next.id,
        positionSec: Math.round(next.durationSec * 0.35),
        completed: false,
        updatedAt: daysAgo(1),
      });
    }
  });

  return progress;
}

const leads: Db["leads"] = [
  {
    id: "lead_1",
    name: "Pavan Kalyan",
    email: "pavan.k@example.com",
    phone: "+91 98765 43210",
    source: "Instagram",
    stage: "new",
    courseInterest: "Full-Stack Web Development in Telugu",
    note: "Asked about weekend batch timings on Instagram DM.",
    nextFollowUp: daysAgo(-1),
    createdAt: daysAgo(1),
  },
  {
    id: "lead_2",
    name: "Harika Devi",
    email: "harika@example.com",
    phone: "+91 91234 56780",
    source: "YouTube",
    stage: "new",
    courseInterest: "Python for Data Science in Telugu",
    note: "Came from the Pandas tutorial video.",
    nextFollowUp: daysAgo(-2),
    createdAt: daysAgo(2),
  },
  {
    id: "lead_3",
    name: "Suresh Babu",
    email: "suresh.b@example.com",
    phone: "+91 99887 76655",
    source: "WhatsApp",
    stage: "contacted",
    courseInterest: "Tally & Accounting Basics in Telugu",
    note: "Spoke on WhatsApp. Wants to start after Diwali.",
    nextFollowUp: daysAgo(-3),
    createdAt: daysAgo(6),
  },
  {
    id: "lead_4",
    name: "Nandini Rao",
    email: "nandini@example.com",
    phone: "+91 90123 45678",
    source: "Website",
    stage: "contacted",
    courseInterest: "UI/UX Design in Telugu",
    note: "Downloaded the curriculum PDF. Sent the first module preview.",
    nextFollowUp: daysAgo(-1),
    createdAt: daysAgo(5),
  },
  {
    id: "lead_5",
    name: "Vamsi Krishna",
    email: "vamsi@example.com",
    phone: "+91 93456 78901",
    source: "Ads",
    stage: "interested",
    courseInterest: "Digital Marketing with AI in Telugu",
    note: "Runs a small saree business. Interested in the ads module.",
    nextFollowUp: daysAgo(-2),
    createdAt: daysAgo(8),
  },
  {
    id: "lead_6",
    name: "Bhavana Reddy",
    email: "bhavana@example.com",
    phone: "+91 95678 12340",
    source: "Referral",
    stage: "interested",
    courseInterest: "Spoken English for Telugu Speakers",
    note: "Referred by Anusha. Wants interview practice.",
    nextFollowUp: daysAgo(-4),
    createdAt: daysAgo(9),
  },
  {
    id: "lead_7",
    name: "Ramesh Naidu",
    email: "ramesh.n@example.com",
    phone: "+91 98480 11223",
    source: "Website",
    stage: "payment_pending",
    courseInterest: "Full-Stack Web Development in Telugu",
    note: "Reached checkout. Says card payment failed once.",
    nextFollowUp: daysAgo(-1),
    createdAt: daysAgo(3),
  },
  {
    id: "lead_8",
    name: "Sravani K",
    email: "sravani@example.com",
    phone: "+91 97012 34567",
    source: "Instagram",
    stage: "converted",
    courseInterest: "UI/UX Design in Telugu",
    note: "Enrolled and completed the first module.",
    nextFollowUp: null,
    createdAt: daysAgo(20),
  },
  {
    id: "lead_9",
    name: "Ajay Kumar",
    email: "ajay@example.com",
    phone: "+91 96543 21098",
    source: "YouTube",
    stage: "converted",
    courseInterest: "Python for Data Science in Telugu",
    note: "Enrolled after the live Q&A.",
    nextFollowUp: null,
    createdAt: daysAgo(16),
  },
];

const coupons: Db["coupons"] = [
  {
    id: "cpn_1",
    code: "EARLYBIRD",
    percentOff: 20,
    maxRedemptions: 100,
    redemptions: 0,
    expiresAt: daysAgo(-30),
    active: true,
  },
  {
    id: "cpn_2",
    code: "TELUGU50",
    percentOff: 50,
    maxRedemptions: 50,
    redemptions: 0,
    expiresAt: null,
    active: false,
  },
];

export function seedDb(): Db {
  return {
    users,
    sessions: [],
    instructors: [
      {
        id: "i_ravi",
        name: "Ravi Kumar",
        headline: "Full-stack engineer & Telugu educator",
        bio: "Ravi has spent 9 years building products for Indian startups and now teaches the same skills in Telugu. His courses are project-first: you build something real in every module, and nothing is hand-waved.",
      },
    ],
    courses: curriculum.courses,
    sections: curriculum.sections,
    lessons: curriculum.lessons,
    enrollments,
    progress: makeProgress(),
    orders: [],
    leads,
    coupons,
  };
}
