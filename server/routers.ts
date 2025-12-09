import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

// ===== STUDENT ROUTER =====

const studentRouter = router({
  // Get student profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.userType !== "student") {
      throw new TRPCError({ code: "FORBIDDEN", message: "Only students can access this" });
    }
    
    const profile = await db.getStudentProfileByUserId(ctx.user.id);
    if (!profile) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Student profile not found" });
    }
    
    const skills = await db.getStudentSkills(profile.id);
    return { ...profile, skills };
  }),

  // Create or update student profile
  upsertProfile: protectedProcedure
    .input(z.object({
      rollNumber: z.string(),
      department: z.string(),
      semester: z.number(),
      cgpa: z.string(),
      phone: z.string().optional(),
      address: z.string().optional(),
      dateOfBirth: z.date().optional(),
      bio: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "student") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const existing = await db.getStudentProfileByUserId(ctx.user.id);
      
      if (existing) {
        await db.updateStudentProfile(ctx.user.id, input);
        return { success: true };
      } else {
        await db.createStudentProfile({
          userId: ctx.user.id,
          ...input,
        });
        return { success: true };
      }
    }),

  // Upload resume
  uploadResume: protectedProcedure
    .input(z.object({
      resumeUrl: z.string(),
      resumeKey: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "student") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.updateStudentProfile(ctx.user.id, {
        resumeUrl: input.resumeUrl,
        resumeKey: input.resumeKey,
      });
      
      return { success: true };
    }),

  // Add skill
  addSkill: protectedProcedure
    .input(z.object({
      skill: z.string(),
      proficiency: z.enum(["beginner", "intermediate", "advanced", "expert"]),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "student") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const profile = await db.getStudentProfileByUserId(ctx.user.id);
      if (!profile) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Student profile not found" });
      }

      await db.addStudentSkill({
        studentId: profile.id,
        skill: input.skill,
        proficiency: input.proficiency,
      });
      
      return { success: true };
    }),

  // Delete skill
  deleteSkill: protectedProcedure
    .input(z.object({ skillId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "student") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.deleteStudentSkill(input.skillId);
      return { success: true };
    }),

  // Get all open jobs
  getOpenJobs: protectedProcedure
    .input(z.object({
      limit: z.number().default(20),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      return await db.getAllOpenJobPostings(input.limit, input.offset);
    }),

  // Get job details
  getJobDetails: protectedProcedure
    .input(z.object({ jobId: z.number() }))
    .query(async ({ input }) => {
      const job = await db.getJobPostingById(input.jobId);
      if (!job) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }
      return job;
    }),

  // Apply for job
  applyForJob: protectedProcedure
    .input(z.object({ jobId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "student") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const profile = await db.getStudentProfileByUserId(ctx.user.id);
      if (!profile) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Student profile not found" });
      }

      const exists = await db.checkApplicationExists(profile.id, input.jobId);
      if (exists) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Already applied for this job" });
      }

      await db.createApplication({
        studentId: profile.id,
        jobId: input.jobId,
      });
      
      return { success: true };
    }),

  // Get my applications
  getMyApplications: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.userType !== "student") {
      throw new TRPCError({ code: "FORBIDDEN" });
    }

    const profile = await db.getStudentProfileByUserId(ctx.user.id);
    if (!profile) {
      throw new TRPCError({ code: "NOT_FOUND" });
    }

    return await db.getApplicationsByStudentId(profile.id);
  }),
});

// ===== COMPANY ROUTER =====

const companyRouter = router({
  // Get company profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.userType !== "company") {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
    
    const profile = await db.getCompanyProfileByUserId(ctx.user.id);
    if (!profile) {
      throw new TRPCError({ code: "NOT_FOUND" });
    }
    
    return profile;
  }),

  // Create or update company profile
  upsertProfile: protectedProcedure
    .input(z.object({
      companyName: z.string(),
      industry: z.string(),
      website: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      country: z.string().optional(),
      description: z.string().optional(),
      hrContactName: z.string().optional(),
      hrContactEmail: z.string().optional(),
      hrContactPhone: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "company") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const existing = await db.getCompanyProfileByUserId(ctx.user.id);
      
      if (existing) {
        await db.updateCompanyProfile(ctx.user.id, input);
        return { success: true };
      } else {
        await db.createCompanyProfile({
          userId: ctx.user.id,
          ...input,
          isApproved: false,
        });
        return { success: true };
      }
    }),

  // Upload company logo
  uploadLogo: protectedProcedure
    .input(z.object({
      logoUrl: z.string(),
      logoKey: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "company") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.updateCompanyProfile(ctx.user.id, {
        logoUrl: input.logoUrl,
        logoKey: input.logoKey,
      });
      
      return { success: true };
    }),

  // Create job posting
  createJobPosting: protectedProcedure
    .input(z.object({
      jobTitle: z.string(),
      description: z.string(),
      requirements: z.string().optional(),
      position: z.number(),
      salary: z.string(),
      jobType: z.enum(["full-time", "internship", "contract"]),
      location: z.string(),
      skills: z.string().optional(),
      minCgpa: z.string().optional(),
      applicationDeadline: z.date(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "company") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const profile = await db.getCompanyProfileByUserId(ctx.user.id);
      if (!profile) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      await db.createJobPosting({
        companyId: profile.id,
        ...input,
      });
      
      return { success: true };
    }),

  // Get my job postings
  getMyJobPostings: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.userType !== "company") {
      throw new TRPCError({ code: "FORBIDDEN" });
    }

    const profile = await db.getCompanyProfileByUserId(ctx.user.id);
    if (!profile) {
      throw new TRPCError({ code: "NOT_FOUND" });
    }

    return await db.getJobPostingsByCompanyId(profile.id);
  }),

  // Update job posting
  updateJobPosting: protectedProcedure
    .input(z.object({
      jobId: z.number(),
      updates: z.object({
        jobTitle: z.string().optional(),
        description: z.string().optional(),
        position: z.number().optional(),
        salary: z.string().optional(),
        status: z.enum(["open", "closed", "cancelled"]).optional(),
      }),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "company") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const job = await db.getJobPostingById(input.jobId);
      if (!job) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const profile = await db.getCompanyProfileByUserId(ctx.user.id);
      if (!profile || job.companyId !== profile.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.updateJobPosting(input.jobId, input.updates);
      return { success: true };
    }),

  // Get applications for my jobs
  getApplications: protectedProcedure
    .input(z.object({ jobId: z.number() }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.userType !== "company") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const job = await db.getJobPostingById(input.jobId);
      if (!job) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const profile = await db.getCompanyProfileByUserId(ctx.user.id);
      if (!profile || job.companyId !== profile.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      return await db.getApplicationsByJobId(input.jobId);
    }),

  // Update application status
  updateApplicationStatus: protectedProcedure
    .input(z.object({
      applicationId: z.number(),
      status: z.enum(["applied", "shortlisted", "interview_scheduled", "selected", "rejected"]),
      interviewDate: z.date().optional(),
      rejectionReason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.userType !== "company") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const application = await db.getApplicationById(input.applicationId);
      if (!application) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const job = await db.getJobPostingById(application.jobId);
      if (!job) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const profile = await db.getCompanyProfileByUserId(ctx.user.id);
      if (!profile || job.companyId !== profile.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const updates: Record<string, unknown> = {};
      if (input.interviewDate) {
        updates.interviewDate = input.interviewDate;
      }
      if (input.rejectionReason) {
        updates.rejectionReason = input.rejectionReason;
      }

      await db.updateApplicationStatus(input.applicationId, input.status, updates);
      return { success: true };
    }),
});

// ===== ADMIN ROUTER =====

const adminRouter = router({
  // Get all students
  getAllStudents: protectedProcedure
    .input(z.object({
      limit: z.number().default(50),
      offset: z.number().default(0),
    }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await db.getAllStudents(input.limit, input.offset);
    }),

  // Get all companies
  getAllCompanies: protectedProcedure
    .input(z.object({
      limit: z.number().default(50),
      offset: z.number().default(0),
    }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await db.getAllCompanies(input.limit, input.offset);
    }),

  // Approve company
  approveCompany: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.approveCompany(input.companyId);
      return { success: true };
    }),

  // Get placement statistics
  getPlacementStats: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
    return await db.getPlacementStats();
  }),

  // Get salary statistics
  getSalaryStats: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new TRPCError({ code: "FORBIDDEN" });
    }
    return await db.getSalaryStats();
  }),

  // Get all placements
  getAllPlacements: protectedProcedure
    .input(z.object({
      limit: z.number().default(50),
      offset: z.number().default(0),
    }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await db.getAllPlacements(input.limit, input.offset);
    }),

  // Create placement drive
  createPlacementDrive: protectedProcedure
    .input(z.object({
      driveName: z.string(),
      description: z.string().optional(),
      startDate: z.date(),
      endDate: z.date(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.createPlacementDrive({
        ...input,
        status: "upcoming",
      });
      
      return { success: true };
    }),

  // Get all placement drives
  getAllPlacementDrives: protectedProcedure
    .input(z.object({
      limit: z.number().default(50),
      offset: z.number().default(0),
    }))
    .query(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await db.getAllPlacementDrives(input.limit, input.offset);
    }),
});

// ===== MAIN ROUTER =====

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  student: studentRouter,
  company: companyRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
