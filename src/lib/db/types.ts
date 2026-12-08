export type Role = "student" | "admin";
export type CourseStatus = "draft" | "published" | "archived";
export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";
export type LeadStage =
  | "new"
  | "contacted"
  | "interested"
  | "payment_pending"
  | "converted";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export interface Session {
  id: string;
  userId: string;
  expiresAt: string;
}

export interface Instructor {
  id: string;
  name: string;
  headline: string;
  bio: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: CourseLevel;
  language: string;
  priceInr: number;
  status: CourseStatus;
  instructorId: string;
  outcomes: string[];
  requirements: string[];
  accent: string;
  createdAt: string;
  publishedAt: string | null;
}

export interface Section {
  id: string;
  courseId: string;
  title: string;
  position: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  sectionId: string;
  title: string;
  description: string;
  durationSec: number;
  position: number;
  isPreview: boolean;
  videoUrl: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  source: string;
  createdAt: string;
}

export interface Progress {
  id: string;
  userId: string;
  courseId: string;
  lessonId: string;
  positionSec: number;
  completed: boolean;
  updatedAt: string;
}

export interface Order {
  id: string;
  userId: string;
  courseId: string;
  amountInr: number;
  status: "created" | "paid" | "failed" | "refunded";
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  stage: LeadStage;
  courseInterest: string;
  note: string;
  nextFollowUp: string | null;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  percentOff: number;
  maxRedemptions: number;
  redemptions: number;
  expiresAt: string | null;
  active: boolean;
}

export interface Db {
  users: User[];
  sessions: Session[];
  instructors: Instructor[];
  courses: Course[];
  sections: Section[];
  lessons: Lesson[];
  enrollments: Enrollment[];
  progress: Progress[];
  orders: Order[];
  leads: Lead[];
  coupons: Coupon[];
}

export const LEAD_STAGES: { id: LeadStage; label: string }[] = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "interested", label: "Interested" },
  { id: "payment_pending", label: "Payment pending" },
  { id: "converted", label: "Converted" },
];

export const LEAD_SOURCES = [
  "Website",
  "Instagram",
  "YouTube",
  "WhatsApp",
  "Referral",
  "Ads",
];
