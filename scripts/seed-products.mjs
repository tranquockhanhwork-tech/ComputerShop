import fs from "node:fs";
import path from "node:path";

import mongoose from "mongoose";

function loadEnvFile(envPath) {
  const envContent = fs.readFileSync(envPath, "utf8");
  const lines = envContent.split(/\r?\n/);

  for (const line of lines) {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith("#")) {
      continue;
    }

    const equalIndex = trimmedLine.indexOf("=");

    if (equalIndex === -1) {
      continue;
    }

    const key = trimmedLine.slice(0, equalIndex).trim();
    const value = trimmedLine.slice(equalIndex + 1).trim();

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function loadSeedProducts(seedPath) {
  const fileContent = fs.readFileSync(seedPath, "utf8");
  return JSON.parse(fileContent);
}

async function seedProducts() {
  const projectRoot = process.cwd();
  const envPath = path.join(projectRoot, ".env.local");
  const seedPath = path.join(projectRoot, "src", "data", "seed-products.json");

  if (!fs.existsSync(envPath)) {
    throw new Error("Khong tim thay file .env.local");
  }

  if (!fs.existsSync(seedPath)) {
    throw new Error("Khong tim thay file du lieu seed-products.json");
  }

  loadEnvFile(envPath);

  if (!process.env.MONGODB_URI) {
    throw new Error("Thieu MONGODB_URI trong .env.local");
  }

  const seedProductsData = loadSeedProducts(seedPath);
  const now = new Date();

  await mongoose.connect(process.env.MONGODB_URI);

  const collection = mongoose.connection.collection("products");

  const operations = seedProductsData.map((product) => ({
    updateOne: {
      filter: { slug: product.slug },
      update: {
        $set: {
          ...product,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      upsert: true,
    },
  }));

  const result = await collection.bulkWrite(operations);
  const totalProducts = await collection.countDocuments();

  console.log("Seed san pham thanh cong.");
  console.log(`So thao tac upsert: ${operations.length}`);
  console.log(`Matched: ${result.matchedCount}`);
  console.log(`Modified: ${result.modifiedCount}`);
  console.log(`Upserted: ${result.upsertedCount}`);
  console.log(`Tong san pham trong collection products: ${totalProducts}`);

  await mongoose.disconnect();
}

seedProducts().catch(async (error) => {
  console.error("Seed san pham that bai.");
  console.error(error);

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  process.exit(1);
});
