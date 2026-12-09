import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const samples = [
    {
      id: "sample-green-a",
      name: "Demo Leafguard A",
      activeIngredient: "Example ingredient A",
      registrationNumber: "SAMPLE-A",
      formulation: "Illustrative concentrate",
      modeOfAction: "Example: non-real label demonstration",
      officialLabelUrl: "https://example.com/sample-label-a",
      protectiveEquipment: ["Illustrative gloves", "Illustrative protective eyewear"],
      isRestricted: false,
      costPerLiterInr: 1840,
      isFavouriteDefault: true,
      labels: [
        {
          crop: "Paddy",
          targetPests: ["Example stem pest"],
          country: "IN",
          minRateMlPerHa: 150,
          maxRateMlPerHa: 150,
          recommendedRateMlPerHa: 150,
          waterVolumeLPerHa: 200,
          phiDays: 3,
          reiHours: 4,
          maxApplicationsPerSeason: 2,
        },
      ],
    },
    {
      id: "sample-green-b",
      name: "Demo Orchardguard B",
      activeIngredient: "Example ingredient B",
      registrationNumber: "SAMPLE-B",
      formulation: "Illustrative liquid",
      modeOfAction: "Example: non-real label demonstration",
      officialLabelUrl: "https://example.com/sample-label-b",
      protectiveEquipment: ["Illustrative coveralls", "Illustrative respirator"],
      isRestricted: true,
      costPerLiterInr: 1120,
      isFavouriteDefault: true,
      labels: [
        {
          crop: "Mango",
          targetPests: ["Example hopper"],
          country: "IN",
          minRateMlPerHa: 200,
          maxRateMlPerHa: 200,
          recommendedRateMlPerHa: 200,
          waterVolumeLPerHa: 200,
          phiDays: 15,
          reiHours: 12,
          maxApplicationsPerSeason: 2,
        },
      ],
    },
  ];

  for (const sample of samples) {
    await prisma.product.upsert({
      where: { id: sample.id },
      create: {
        id: sample.id,
        name: sample.name,
        activeIngredient: sample.activeIngredient,
        registrationNumber: sample.registrationNumber,
        formulation: sample.formulation,
        modeOfAction: sample.modeOfAction,
        officialLabelUrl: sample.officialLabelUrl,
        protectiveEquipment: sample.protectiveEquipment,
        isRestricted: sample.isRestricted,
        costPerLiterInr: sample.costPerLiterInr,
        isFavouriteDefault: sample.isFavouriteDefault,
        labels: {
          create: sample.labels,
        },
      },
      update: {
        name: sample.name,
        activeIngredient: sample.activeIngredient,
        registrationNumber: sample.registrationNumber,
        formulation: sample.formulation,
        modeOfAction: sample.modeOfAction,
        officialLabelUrl: sample.officialLabelUrl,
        protectiveEquipment: sample.protectiveEquipment,
        isRestricted: sample.isRestricted,
        costPerLiterInr: sample.costPerLiterInr,
        isFavouriteDefault: sample.isFavouriteDefault,
      },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
