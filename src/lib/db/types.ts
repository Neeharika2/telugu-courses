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

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: CourseLevel;
  language: string;
  /** Kept for when billing is switched on. Enrolment is free while BILLING_ENABLED is off. */
  priceInr: number;
  status: CourseStatus;
  instructorName: string;
  instructorBio: string;
  outcomes: string[];
  requirements: string[];
  accent: string;
  createdBy: string | null;
  createdAt: string;
  publishedAt: string | null;
}

export interface Section {
  id: string;
  courseId: string;
  title: string;
  position: number;
}

/** A video file uploaded by an admin and kept in private storage. */
export interface LessonVideo {
  /** Storage key (file name inside the video directory). Never sent to the browser. */
  key: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAt: string;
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
  /** Optional written notes (Markdown); empty when there are none. */
  notes: string;
  video: LessonVideo | null;
}

/** A file attached to a lesson (PDF notes, slides, code...). */
export interface LessonFile {
  id: string;
  lessonId: string;
  name: string;
  contentType: string;
  sizeBytes: number;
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
