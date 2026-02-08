-- AlterTable
ALTER TABLE "PricingPlan" ADD COLUMN     "amountNgn" INTEGER,
ADD COLUMN     "interval" TEXT,
ADD COLUMN     "paystackPlanCode" TEXT,
ADD COLUMN     "planKey" "UserPlan";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "paystackCustomerCode" TEXT,
ADD COLUMN     "paystackEmailToken" TEXT,
ADD COLUMN     "paystackSubscriptionCode" TEXT,
ADD COLUMN     "subscriptionStatus" TEXT,
ADD COLUMN     "subscriptionUpdatedAt" TIMESTAMP(3);
