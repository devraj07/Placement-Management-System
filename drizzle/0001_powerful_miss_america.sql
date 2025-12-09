CREATE TABLE `applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`jobId` int NOT NULL,
	`status` enum('applied','shortlisted','interview_scheduled','selected','rejected') NOT NULL DEFAULT 'applied',
	`appliedAt` timestamp NOT NULL DEFAULT (now()),
	`shortlistedAt` timestamp,
	`interviewScheduledAt` timestamp,
	`interviewDate` timestamp,
	`selectedAt` timestamp,
	`rejectedAt` timestamp,
	`rejectionReason` text,
	`notes` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `applications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companyProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`companyName` varchar(255) NOT NULL,
	`industry` varchar(100) NOT NULL,
	`website` varchar(255),
	`phone` varchar(20),
	`address` text,
	`city` varchar(100),
	`country` varchar(100),
	`description` text,
	`logoUrl` text,
	`logoKey` text,
	`hrContactName` varchar(255),
	`hrContactEmail` varchar(320),
	`hrContactPhone` varchar(20),
	`isApproved` boolean NOT NULL DEFAULT false,
	`approvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companyProfiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `companyProfiles_userId_unique` UNIQUE(`userId`),
	CONSTRAINT `companyProfiles_companyName_unique` UNIQUE(`companyName`)
);
--> statement-breakpoint
CREATE TABLE `driveParticipations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`driveId` int NOT NULL,
	`companyId` int NOT NULL,
	`status` enum('invited','accepted','rejected','completed') NOT NULL DEFAULT 'invited',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `driveParticipations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobPostings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`jobTitle` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`requirements` text,
	`position` int NOT NULL,
	`salary` decimal(10,2) NOT NULL,
	`jobType` enum('full-time','internship','contract') NOT NULL,
	`location` varchar(255) NOT NULL,
	`skills` text,
	`minCgpa` decimal(3,2),
	`applicationDeadline` timestamp NOT NULL,
	`status` enum('open','closed','cancelled') NOT NULL DEFAULT 'open',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobPostings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `placementDrives` (
	`id` int AUTO_INCREMENT NOT NULL,
	`driveName` varchar(255) NOT NULL,
	`description` text,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp NOT NULL,
	`status` enum('upcoming','ongoing','completed') NOT NULL DEFAULT 'upcoming',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `placementDrives_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `placements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`companyId` int NOT NULL,
	`jobId` int NOT NULL,
	`salary` decimal(10,2) NOT NULL,
	`designation` varchar(255) NOT NULL,
	`joiningDate` timestamp,
	`placementDate` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `placements_id` PRIMARY KEY(`id`),
	CONSTRAINT `placements_studentId_unique` UNIQUE(`studentId`)
);
--> statement-breakpoint
CREATE TABLE `studentProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`rollNumber` varchar(50) NOT NULL,
	`department` varchar(100) NOT NULL,
	`semester` int NOT NULL,
	`cgpa` decimal(3,2) NOT NULL,
	`phone` varchar(20),
	`address` text,
	`dateOfBirth` timestamp,
	`resumeUrl` text,
	`resumeKey` text,
	`bio` text,
	`isPlaced` boolean NOT NULL DEFAULT false,
	`placedCompanyId` int,
	`placementDate` timestamp,
	`salary` decimal(10,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `studentProfiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `studentProfiles_userId_unique` UNIQUE(`userId`),
	CONSTRAINT `studentProfiles_rollNumber_unique` UNIQUE(`rollNumber`)
);
--> statement-breakpoint
CREATE TABLE `studentSkills` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`skill` varchar(100) NOT NULL,
	`proficiency` enum('beginner','intermediate','advanced','expert') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `studentSkills_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `userType` enum('student','company','admin') NOT NULL;