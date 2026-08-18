-- CreateEnum
CREATE TYPE "SOSSeverity" AS ENUM ('LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4');

-- CreateEnum
CREATE TYPE "SOSStatus" AS ENUM ('PENDING', 'ASSIGNED', 'EN_ROUTE', 'ON_SCENE', 'RESOLVED');

-- CreateTable
CREATE TABLE "SOSRequest" (
    "id" TEXT NOT NULL,
    "citizenId" TEXT,
    "severity" "SOSSeverity" NOT NULL,
    "status" "SOSStatus" NOT NULL DEFAULT 'PENDING',
    "peopleCount" INTEGER NOT NULL DEFAULT 1,
    "medicalRequirement" BOOLEAN NOT NULL DEFAULT false,
    "medicalNotes" TEXT,
    "evacuationRequired" BOOLEAN NOT NULL DEFAULT false,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "locationAccuracy" DOUBLE PRECISION,
    "locationTimestamp" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "assignedRescueTeamId" TEXT,
    "assignedAt" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "SOSRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SOSRequest_status_idx" ON "SOSRequest"("status");

-- CreateIndex
CREATE INDEX "SOSRequest_severity_idx" ON "SOSRequest"("severity");

-- CreateIndex
CREATE INDEX "SOSRequest_assignedRescueTeamId_idx" ON "SOSRequest"("assignedRescueTeamId");

-- CreateIndex
CREATE INDEX "SOSRequest_citizenId_idx" ON "SOSRequest"("citizenId");

-- AddForeignKey
ALTER TABLE "SOSRequest" ADD CONSTRAINT "SOSRequest_citizenId_fkey" FOREIGN KEY ("citizenId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SOSRequest" ADD CONSTRAINT "SOSRequest_assignedRescueTeamId_fkey" FOREIGN KEY ("assignedRescueTeamId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
