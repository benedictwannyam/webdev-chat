-- CreateEnum
CREATE TYPE "UserPlan" AS ENUM ('FREE', 'PLUS', 'PRO');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "plan" "UserPlan" NOT NULL DEFAULT 'FREE';
