import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { beliefModelV1Schema, beliefModelV2Schema, interpretBeliefRequestSchema } from "../src/core/ai/schemas.ts";

const fixtureDirectory = join(process.cwd(), "evidence", "ai", "fixtures");
const files = (await readdir(fixtureDirectory)).filter((file) => file.endsWith(".json")).sort();
if (files.length === 0) throw new Error("No AI fixtures found.");
for (const file of files) {
  const fixture = JSON.parse(await readFile(join(fixtureDirectory, file), "utf8"));
  interpretBeliefRequestSchema.parse(fixture.input);
  const schema = fixture.output?.schemaVersion === "1.0.0" ? beliefModelV1Schema : beliefModelV2Schema;
  schema.parse(fixture.output);
}
console.log(`Validated ${files.length} versioned AI fixtures.`);
