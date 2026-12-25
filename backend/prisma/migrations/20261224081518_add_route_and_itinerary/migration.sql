-- CreateEnum
CREATE TYPE "PlaceType" AS ENUM ('CITY', 'TOWN', 'VILLAGE', 'TRAILHEAD', 'TREK_STOP', 'ATTRACTION');

-- CreateEnum
CREATE TYPE "TravelMode" AS ENUM ('DRIVING', 'WALKING', 'TRANSIT');

-- CreateEnum
CREATE TYPE "RouteSource" AS ENUM ('GOOGLE', 'MANUAL');

-- CreateEnum
CREATE TYPE "RouteMetric" AS ENUM ('DISTANCE', 'DURATION');

-- CreateEnum
CREATE TYPE "ItemCategory" AS ENUM ('TRAVEL', 'TREK', 'SIGHTSEEING', 'FOOD', 'REST', 'STAY', 'OTHER');

-- AlterTable
ALTER TABLE "destinations" ADD COLUMN     "entryPlaceId" TEXT;

-- AlterTable
ALTER TABLE "groups" ADD COLUMN     "startPlaceId" TEXT;

-- CreateTable
CREATE TABLE "places" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "PlaceType" NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "altitudeM" INTEGER,
    "googlePlaceId" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "places_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "routes" (
    "id" TEXT NOT NULL,
    "fromPlaceId" TEXT NOT NULL,
    "toPlaceId" TEXT NOT NULL,
    "mode" "TravelMode" NOT NULL DEFAULT 'DRIVING',
    "distanceKm" DOUBLE PRECISION NOT NULL,
    "durationMin" INTEGER NOT NULL,
    "fareNpr" INTEGER,
    "polyline" TEXT,
    "source" "RouteSource" NOT NULL DEFAULT 'GOOGLE',
    "fetchedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "routes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "route_plans" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "startPlaceId" TEXT NOT NULL,
    "endPlaceId" TEXT NOT NULL,
    "metric" "RouteMetric" NOT NULL,
    "mode" "TravelMode" NOT NULL DEFAULT 'DRIVING',
    "totalDistanceKm" DOUBLE PRECISION NOT NULL,
    "totalDurationMin" INTEGER NOT NULL,
    "placeIds" TEXT[],
    "legs" JSONB NOT NULL,
    "alternatives" JSONB,
    "computedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "route_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itineraries" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "routePlanId" TEXT,
    "totalDays" INTEGER NOT NULL,
    "estimatedCostPerPerson" INTEGER,
    "tips" TEXT[],
    "aiModel" TEXT NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "itineraries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itinerary_days" (
    "id" TEXT NOT NULL,
    "itineraryId" TEXT NOT NULL,
    "dayNumber" INTEGER NOT NULL,
    "date" TIMESTAMP(3),
    "title" TEXT NOT NULL,
    "summary" TEXT,

    CONSTRAINT "itinerary_days_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itinerary_items" (
    "id" TEXT NOT NULL,
    "dayId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "startTime" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" "ItemCategory" NOT NULL DEFAULT 'OTHER',
    "durationMin" INTEGER,
    "estimatedCost" INTEGER NOT NULL DEFAULT 0,
    "placeId" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,

    CONSTRAINT "itinerary_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "places_name_key" ON "places"("name");

-- CreateIndex
CREATE UNIQUE INDEX "places_googlePlaceId_key" ON "places"("googlePlaceId");

-- CreateIndex
CREATE INDEX "routes_fromPlaceId_idx" ON "routes"("fromPlaceId");

-- CreateIndex
CREATE INDEX "routes_toPlaceId_idx" ON "routes"("toPlaceId");

-- CreateIndex
CREATE UNIQUE INDEX "routes_fromPlaceId_toPlaceId_mode_key" ON "routes"("fromPlaceId", "toPlaceId", "mode");

-- CreateIndex
CREATE UNIQUE INDEX "route_plans_groupId_key" ON "route_plans"("groupId");

-- CreateIndex
CREATE UNIQUE INDEX "itineraries_groupId_key" ON "itineraries"("groupId");

-- CreateIndex
CREATE UNIQUE INDEX "itineraries_routePlanId_key" ON "itineraries"("routePlanId");

-- CreateIndex
CREATE UNIQUE INDEX "itinerary_days_itineraryId_dayNumber_key" ON "itinerary_days"("itineraryId", "dayNumber");

-- CreateIndex
CREATE UNIQUE INDEX "itinerary_items_dayId_order_key" ON "itinerary_items"("dayId", "order");

-- AddForeignKey
ALTER TABLE "destinations" ADD CONSTRAINT "destinations_entryPlaceId_fkey" FOREIGN KEY ("entryPlaceId") REFERENCES "places"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "groups" ADD CONSTRAINT "groups_startPlaceId_fkey" FOREIGN KEY ("startPlaceId") REFERENCES "places"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "routes" ADD CONSTRAINT "routes_fromPlaceId_fkey" FOREIGN KEY ("fromPlaceId") REFERENCES "places"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "routes" ADD CONSTRAINT "routes_toPlaceId_fkey" FOREIGN KEY ("toPlaceId") REFERENCES "places"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "route_plans" ADD CONSTRAINT "route_plans_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "route_plans" ADD CONSTRAINT "route_plans_startPlaceId_fkey" FOREIGN KEY ("startPlaceId") REFERENCES "places"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "route_plans" ADD CONSTRAINT "route_plans_endPlaceId_fkey" FOREIGN KEY ("endPlaceId") REFERENCES "places"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itineraries" ADD CONSTRAINT "itineraries_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itineraries" ADD CONSTRAINT "itineraries_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itineraries" ADD CONSTRAINT "itineraries_routePlanId_fkey" FOREIGN KEY ("routePlanId") REFERENCES "route_plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itinerary_days" ADD CONSTRAINT "itinerary_days_itineraryId_fkey" FOREIGN KEY ("itineraryId") REFERENCES "itineraries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itinerary_items" ADD CONSTRAINT "itinerary_items_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "itinerary_days"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itinerary_items" ADD CONSTRAINT "itinerary_items_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "places"("id") ON DELETE SET NULL ON UPDATE CASCADE;
