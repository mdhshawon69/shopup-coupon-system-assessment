-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255),
    "email" VARCHAR(255) NOT NULL,
    "password" VARCHAR(255) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TCoupon" (
    "id" SERIAL NOT NULL,
    "code" VARCHAR(100) NOT NULL,
    "discount" DOUBLE PRECISION NOT NULL,
    "couponType" VARCHAR(50) NOT NULL,
    "expiration" TIMESTAMP(3) NOT NULL,
    "redemptions" INTEGER NOT NULL DEFAULT 0,
    "redemptionsLimit" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "userId" INTEGER,

    CONSTRAINT "TCoupon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CCoupon" (
    "id" SERIAL NOT NULL,
    "code" VARCHAR(100) NOT NULL,
    "discount" DOUBLE PRECISION NOT NULL,
    "couponType" VARCHAR(50) NOT NULL,
    "expiration" TIMESTAMP(3) NOT NULL,
    "redemptions" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isRedeemed" BOOLEAN NOT NULL DEFAULT false,
    "userId" INTEGER,

    CONSTRAINT "CCoupon_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "TCoupon_code_key" ON "TCoupon"("code");

-- CreateIndex
CREATE UNIQUE INDEX "CCoupon_code_key" ON "CCoupon"("code");

-- AddForeignKey
ALTER TABLE "TCoupon" ADD CONSTRAINT "TCoupon_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CCoupon" ADD CONSTRAINT "CCoupon_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
