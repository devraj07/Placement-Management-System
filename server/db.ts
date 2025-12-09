import { eq, and, desc, asc, gte, lte, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  InsertStudentProfile, studentProfiles, 
  InsertStudentSkill, studentSkills,
  InsertCompanyProfile, companyProfiles,
  InsertJobPosting, jobPostings,
  InsertApplication, applications,
  InsertPlacement, placements,
  InsertPlacementDrive, placementDrives,
  InsertDriveParticipation, driveParticipations
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ===== USER FUNCTIONS =====

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  if (!user.userType) {
    throw new Error("User userType is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
      userType: user.userType,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ===== STUDENT PROFILE FUNCTIONS =====

export async function createStudentProfile(profile: InsertStudentProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(studentProfiles).values(profile);
  return result;
}

export async function getStudentProfileByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(studentProfiles).where(eq(studentProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateStudentProfile(userId: number, updates: Partial<InsertStudentProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(studentProfiles).set(updates).where(eq(studentProfiles.userId, userId));
}

export async function getStudentProfileById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(studentProfiles).where(eq(studentProfiles.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllStudents(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(studentProfiles).limit(limit).offset(offset);
}

// ===== STUDENT SKILLS FUNCTIONS =====

export async function addStudentSkill(skill: InsertStudentSkill) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(studentSkills).values(skill);
}

export async function getStudentSkills(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(studentSkills).where(eq(studentSkills.studentId, studentId));
}

export async function deleteStudentSkill(skillId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(studentSkills).where(eq(studentSkills.id, skillId));
}

// ===== COMPANY PROFILE FUNCTIONS =====

export async function createCompanyProfile(profile: InsertCompanyProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(companyProfiles).values(profile);
}

export async function getCompanyProfileByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(companyProfiles).where(eq(companyProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCompanyProfileById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(companyProfiles).where(eq(companyProfiles.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateCompanyProfile(userId: number, updates: Partial<InsertCompanyProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(companyProfiles).set(updates).where(eq(companyProfiles.userId, userId));
}

export async function getAllCompanies(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(companyProfiles).limit(limit).offset(offset);
}

export async function getApprovedCompanies(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(companyProfiles).where(eq(companyProfiles.isApproved, true)).limit(limit).offset(offset);
}

export async function approveCompany(companyId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(companyProfiles).set({ isApproved: true, approvedAt: new Date() }).where(eq(companyProfiles.id, companyId));
}

// ===== JOB POSTING FUNCTIONS =====

export async function createJobPosting(posting: InsertJobPosting) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(jobPostings).values(posting);
}

export async function getJobPostingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(jobPostings).where(eq(jobPostings.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getJobPostingsByCompanyId(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(jobPostings).where(eq(jobPostings.companyId, companyId)).orderBy(desc(jobPostings.createdAt));
}

export async function getAllOpenJobPostings(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(jobPostings).where(eq(jobPostings.status, "open")).limit(limit).offset(offset).orderBy(desc(jobPostings.createdAt));
}

export async function updateJobPosting(jobId: number, updates: Partial<InsertJobPosting>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(jobPostings).set(updates).where(eq(jobPostings.id, jobId));
}

export async function closeJobPosting(jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(jobPostings).set({ status: "closed" }).where(eq(jobPostings.id, jobId));
}

// ===== APPLICATION FUNCTIONS =====

export async function createApplication(application: InsertApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(applications).values(application);
}

export async function getApplicationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getApplicationsByStudentId(studentId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(applications).where(eq(applications.studentId, studentId)).orderBy(desc(applications.appliedAt));
}

export async function getApplicationsByJobId(jobId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(applications).where(eq(applications.jobId, jobId)).orderBy(desc(applications.appliedAt));
}

export async function checkApplicationExists(studentId: number, jobId: number) {
  const db = await getDb();
  if (!db) return false;
  
  const result = await db.select().from(applications).where(and(eq(applications.studentId, studentId), eq(applications.jobId, jobId))).limit(1);
  return result.length > 0;
}

export async function updateApplicationStatus(applicationId: number, status: string, additionalUpdates?: Record<string, unknown>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updates: Record<string, unknown> = { status, updatedAt: new Date() };
  
  if (status === "shortlisted") {
    updates.shortlistedAt = new Date();
  } else if (status === "interview_scheduled") {
    updates.interviewScheduledAt = new Date();
  } else if (status === "selected") {
    updates.selectedAt = new Date();
  } else if (status === "rejected") {
    updates.rejectedAt = new Date();
  }
  
  if (additionalUpdates) {
    Object.assign(updates, additionalUpdates);
  }
  
  await db.update(applications).set(updates).where(eq(applications.id, applicationId));
}

// ===== PLACEMENT FUNCTIONS =====

export async function createPlacement(placement: InsertPlacement) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(placements).values(placement);
}

export async function getPlacementByStudentId(studentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(placements).where(eq(placements.studentId, studentId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllPlacements(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(placements).limit(limit).offset(offset).orderBy(desc(placements.placementDate));
}

export async function getPlacementsByCompanyId(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(placements).where(eq(placements.companyId, companyId)).orderBy(desc(placements.placementDate));
}

// ===== PLACEMENT DRIVE FUNCTIONS =====

export async function createPlacementDrive(drive: InsertPlacementDrive) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(placementDrives).values(drive);
}

export async function getPlacementDriveById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(placementDrives).where(eq(placementDrives.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllPlacementDrives(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(placementDrives).limit(limit).offset(offset).orderBy(desc(placementDrives.startDate));
}

export async function updatePlacementDrive(driveId: number, updates: Partial<InsertPlacementDrive>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(placementDrives).set(updates).where(eq(placementDrives.id, driveId));
}

// ===== DRIVE PARTICIPATION FUNCTIONS =====

export async function createDriveParticipation(participation: InsertDriveParticipation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.insert(driveParticipations).values(participation);
}

export async function getDriveParticipationsByDriveId(driveId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(driveParticipations).where(eq(driveParticipations.driveId, driveId));
}

export async function updateDriveParticipationStatus(participationId: number, status: "invited" | "accepted" | "rejected" | "completed") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(driveParticipations).set({ status, updatedAt: new Date() }).where(eq(driveParticipations.id, participationId));
}

// ===== ANALYTICS FUNCTIONS =====

export async function getPlacementStats() {
  const db = await getDb();
  if (!db) return null;
  
  const totalStudents = await db.select().from(studentProfiles);
  const placedStudents = totalStudents.filter(s => s.isPlaced);
  const placements_ = await db.select().from(placements);
  
  return {
    totalStudents: totalStudents.length,
    placedStudents: placedStudents.length,
    placementRate: totalStudents.length > 0 ? (placedStudents.length / totalStudents.length) * 100 : 0,
    totalPlacements: placements_.length,
  };
}

export async function getCompanyHiringStats(companyId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const jobPostings_ = await db.select().from(jobPostings).where(eq(jobPostings.companyId, companyId));
  const placements_ = await db.select().from(placements).where(eq(placements.companyId, companyId));
  const applications_ = await db.select().from(applications).where(eq(applications.jobId, jobPostings_[0]?.id ?? -1));
  
  return {
    jobPostings: jobPostings_.length,
    totalHired: placements_.length,
    totalApplications: applications_.length,
  };
}

export async function getSalaryStats() {
  const db = await getDb();
  if (!db) return null;
  
  const placements_ = await db.select().from(placements);
  
  if (placements_.length === 0) {
    return { averageSalary: 0, minSalary: 0, maxSalary: 0 };
  }
  
  const salaries = placements_.map(p => parseFloat(p.salary.toString())).filter(s => !isNaN(s));
  const averageSalary = salaries.reduce((a, b) => a + b, 0) / salaries.length;
  const minSalary = Math.min(...salaries);
  const maxSalary = Math.max(...salaries);
  
  return { averageSalary, minSalary, maxSalary };
}
