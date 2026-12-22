// Keep the extracted lessons out of Git in plaintext. Never include the PDFs or voice models.
const fs = require("node:fs");
const { createCipheriv, createDecipheriv, randomBytes } = require("node:crypto");
const { gzipSync, gunzipSync } = require("node:zlib");
const { parseEnv } = require("node:util");

const names = [1,2,3,4,5].map(n => "hsk" + n + ".json").concat("glosses.json");
const path = name => "study-data/" + name;
const secrets = ".env.vercel.local";
const archive = "lessons.enc";

function pack() {
  const data = names.map(name => JSON.parse(fs.readFileSync(path(name), "utf8")));
  if (!fs.existsSync(secrets)) {
    fs.writeFileSync(secrets, "STUDY_KEY=" + randomBytes(32).toString("hex") +
      "\nSTUDY_PASSWORD=" + randomBytes(18).toString("base64url") + "\n", { flag: "wx", mode: 0o600 });
  }
  const { STUDY_KEY } = parseEnv(fs.readFileSync(secrets, "utf8"));
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(STUDY_KEY, "hex"), nonce);
  const body = cipher.update(gzipSync(JSON.stringify(data)));
  fs.writeFileSync(archive, Buffer.concat([nonce, body, cipher.final(), cipher.getAuthTag()]));
}

function restore() {
  if (!process.env.VERCEL && names.slice(0,5).every(name => fs.existsSync(path(name)))) return;
  const { STUDY_KEY, STUDY_PASSWORD, VERCEL } = process.env;
  if (!STUDY_KEY || (VERCEL && !/^[A-Za-z0-9_-]{20,}$/.test(STUDY_PASSWORD || ""))) {
    throw Error("Set STUDY_KEY and STUDY_PASSWORD from .env.vercel.local in Vercel. See README.");
  }
  const bytes = fs.readFileSync(archive);
  const decipher = createDecipheriv("aes-256-gcm", Buffer.from(STUDY_KEY, "hex"), bytes.subarray(0,12));
  decipher.setAuthTag(bytes.subarray(-16));
  const data = JSON.parse(gunzipSync(Buffer.concat([decipher.update(bytes.subarray(12,-16)), decipher.final()])));
  fs.mkdirSync("study-data", { recursive: true });
  names.forEach((name,i) => {
    if (VERCEL || !fs.existsSync(path(name))) fs.writeFileSync(path(name), JSON.stringify(data[i]));
  });
  if (VERCEL) {
    // A checkout has neither the laptop's recordings nor the synthesis model.
    // Verify that this platform's native addon loads before downloading the model.
    require("sherpa-onnx-node");
    const { execFileSync } = require("node:child_process");
    execFileSync(process.platform === "win32" ? "python" : "python3",
      ["scripts/voice.py"], { stdio: "inherit" });
  }
}

if (process.argv[2] === "pack") pack();
else restore();
