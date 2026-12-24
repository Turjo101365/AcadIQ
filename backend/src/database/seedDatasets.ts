import { prisma } from "./prismaClient";
import { seedOperatingSystems } from "./demo/operatingSystems";
import { seedDatabaseSystems } from "./demo/databaseSystems";

export async function seedDatasets() {
  console.log("Starting dataset seeding for BeSTRaP and OS Datasets (including CO Mappings and Recommendations)...");

  const users = await prisma.user.findMany();
  if (users.length === 0) {
    console.error("No faculty users found in database. Please register a user first.");
    return;
  }

  for (const user of users) {
    console.log(`\n======================================================`);
    console.log(`Seeding datasets for faculty: ${user.name} (ID: ${user.id})...`);
    console.log(`======================================================`);

    await seedDatabaseSystems(user.id);
    await seedOperatingSystems(user.id);
  }

  console.log("\nSuccessfully seeded BeSTRaP and OS Datasets with Question CO Mappings and Recommendations into database!");
}

if (require.main === module) {
  seedDatasets()
    .catch((e) => {
      console.error("Error seeding datasets:", e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
