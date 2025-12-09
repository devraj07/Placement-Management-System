import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * All users (students, companies, admins) are stored here with role-based access.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  userType: mysqlEnum("userType", ["student", "company", "admin"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Student profile table - extends user information with academic details
 */
export const studentProfiles = mysqlTable("studentProfiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  rollNumber: varchar("rollNumber", { length: 50 }).notNull().unique(),
  department: varchar("department", { length: 100 }).notNull(),
  semester: int("semester").notNull(),
  cgpa: decimal("cgpa", { precision: 3, scale: 2 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  dateOfBirth: timestamp("dateOfBirth"),
  resumeUrl: text("resumeUrl"),
  resumeKey: text("resumeKey"),
  bio: text("bio"),
  isPlaced: boolean("isPlaced").default(false).notNull(),
  placedCompanyId: int("placedCompanyId"),
  placementDate: timestamp("placementDate"),
  salary: decimal("salary", { precision: 10, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StudentProfile = typeof studentProfiles.$inferSelect;
export type InsertStudentProfile = typeof studentProfiles.$inferInsert;

/**
 * Student skills table - many-to-many relationship for student skills
 */
export const studentSkills = mysqlTable("studentSkills", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  skill: varchar("skill", { length: 100 }).notNull(),
  proficiency: mysqlEnum("proficiency", ["beginner", "intermediate", "advanced", "expert"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StudentSkill = typeof studentSkills.$inferSelect;
export type InsertStudentSkill = typeof studentSkills.$inferInsert;

/**
 * Company profile table - stores company information and recruitment details
 */
export const companyProfiles = mysqlTable("companyProfiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  companyName: varchar("companyName", { length: 255 }).notNull().unique(),
  industry: varchar("industry", { length: 100 }).notNull(),
  website: varchar("website", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  country: varchar("country", { length: 100 }),
  description: text("description"),
  logoUrl: text("logoUrl"),
  logoKey: text("logoKey"),
  hrContactName: varchar("hrContactName", { length: 255 }),
  hrContactEmail: varchar("hrContactEmail", { length: 320 }),
  hrContactPhone: varchar("hrContactPhone", { length: 20 }),
  isApproved: boolean("isApproved").default(false).notNull(),
  approvedAt: timestamp("approvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CompanyProfile = typeof companyProfiles.$inferSelect;
export type InsertCompanyProfile = typeof companyProfiles.$inferInsert;

/**
 * Job posting table - stores job opportunities posted by companies
 */
export const jobPostings = mysqlTable("jobPostings", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  jobTitle: varchar("jobTitle", { length: 255 }).notNull(),
  description: text("description").notNull(),
  requirements: text("requirements"),
  position: int("position").notNull(),
  salary: decimal("salary", { precision: 10, scale: 2 }).notNull(),
  jobType: mysqlEnum("jobType", ["full-time", "internship", "contract"]).notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  skills: text("skills"), // JSON array of required skills
  minCgpa: decimal("minCgpa", { precision: 3, scale: 2 }),
  applicationDeadline: timestamp("applicationDeadline").notNull(),
  status: mysqlEnum("status", ["open", "closed", "cancelled"]).default("open").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JobPosting = typeof jobPostings.$inferSelect;
export type InsertJobPosting = typeof jobPostings.$inferInsert;

/**
 * Application table - tracks student applications to job postings
 */
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  jobId: int("jobId").notNull(),
  status: mysqlEnum("status", ["applied", "shortlisted", "interview_scheduled", "selected", "rejected"]).default("applied").notNull(),
  appliedAt: timestamp("appliedAt").defaultNow().notNull(),
  shortlistedAt: timestamp("shortlistedAt"),
  interviewScheduledAt: timestamp("interviewScheduledAt"),
  interviewDate: timestamp("interviewDate"),
  selectedAt: timestamp("selectedAt"),
  rejectedAt: timestamp("rejectedAt"),
  rejectionReason: text("rejectionReason"),
  notes: text("notes"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;

/**
 * Placement record table - tracks final placement outcomes
 */
export const placements = mysqlTable("placements", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull().unique(),
  companyId: int("companyId").notNull(),
  jobId: int("jobId").notNull(),
  salary: decimal("salary", { precision: 10, scale: 2 }).notNull(),
  designation: varchar("designation", { length: 255 }).notNull(),
  joiningDate: timestamp("joiningDate"),
  placementDate: timestamp("placementDate").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Placement = typeof placements.$inferSelect;
export type InsertPlacement = typeof placements.$inferInsert;

/**
 * Placement drive table - manages placement drive events
 */
export const placementDrives = mysqlTable("placementDrives", {
  id: int("id").autoincrement().primaryKey(),
  driveName: varchar("driveName", { length: 255 }).notNull(),
  description: text("description"),
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  status: mysqlEnum("status", ["upcoming", "ongoing", "completed"]).default("upcoming").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PlacementDrive = typeof placementDrives.$inferSelect;
export type InsertPlacementDrive = typeof placementDrives.$inferInsert;

/**
 * Drive participation table - tracks company participation in placement drives
 */
export const driveParticipations = mysqlTable("driveParticipations", {
  id: int("id").autoincrement().primaryKey(),
  driveId: int("driveId").notNull(),
  companyId: int("companyId").notNull(),
  status: mysqlEnum("status", ["invited", "accepted", "rejected", "completed"]).default("invited").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DriveParticipation = typeof driveParticipations.$inferSelect;
export type InsertDriveParticipation = typeof driveParticipations.$inferInsert;
