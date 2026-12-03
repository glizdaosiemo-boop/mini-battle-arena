const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { gunzipSync } = require("node:zlib");
const AdmZip = require("adm-zip");

const archiveDir = path.join(__dirname, "archive-data");
const orderedChunks = fs.readdirSync(archiveDir)
  .filter((name) => /^part-\d+\.b64$/.test(name))
  .sort();
orderedChunks.push("tail.b64");

if (orderedChunks.length !== 12) {
  throw new Error(`Expected 12 base64 chunks, found ${orderedChunks.length}`);
}

const encodedArchive = orderedChunks
  .map((name) => fs.readFileSync(path.join(archiveDir, name), "utf8").trim())
  .join("");

const archiveBytes = gunzipSync(Buffer.from(encodedArchive, "base64"));
const expectedSha256 = "41d9c1590b3b950f2750a5c4ee0d2e2ebabddb4b8a91ae587c19e941e6f0d4b2";
const actualSha256 = crypto.createHash("sha256").update(archiveBytes).digest("hex");

if (actualSha256 !== expectedSha256) {
  throw new Error(`Original ZIP checksum mismatch: ${actualSha256}`);
}

if (archiveBytes.length !== 271804) {
  throw new Error(`Original ZIP size mismatch: ${archiveBytes.length}`);
}

const destination = path.join(__dirname, "application");
fs.rmSync(destination, { recursive: true, force: true });
fs.mkdirSync(destination, { recursive: true });

const zip = new AdmZip(archiveBytes);
zip.extractAllTo(destination, true);

if (!fs.existsSync(path.join(destination, "package.json")) ||
    !fs.existsSync(path.join(destination, "src", "app", "page.tsx"))) {
  throw new Error("The restored project does not have the expected Next.js entry files");
}

console.log(`Restored original Mini Battle Arena ZIP unchanged (SHA-256 ${actualSha256})`);
