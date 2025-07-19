const fs = require("fs");
const crypto = require("crypto");
const path = require('path');
const os = require('os');
const readlineSync = require('readline-sync');

// Update with your vault.json path
const VAULT_PATH = path.join(os.tmpdir(), 'vault_dump.json');
const decrypted_vault = path.join(os.tmpdir(), 'decrypted_vault.json');

const PASSWORD = readlineSync.question('Enter your vault password: ', { hideEchoBack: true });

// Decrypt function
function decryptVault(encryptedData, ivBase64, saltBase64, iterations) {
  const iv = Buffer.from(ivBase64, "base64");
  const salt = Buffer.from(saltBase64, "base64");

  const key = crypto.pbkdf2Sync(PASSWORD, salt, iterations, 32, "sha256");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);

  const tagLength = 16;
  const encryptedBuffer = Buffer.from(encryptedData, "base64");
  const ciphertext = encryptedBuffer.slice(0, encryptedBuffer.length - tagLength);
  const authTag = encryptedBuffer.slice(encryptedBuffer.length - tagLength);

  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(ciphertext);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString("utf8");
}

function main() {
  const rawData = fs.readFileSync(VAULT_PATH, "utf8");
  const parsed = JSON.parse(rawData);

  const extractedVaultRaw = parsed[0]?.extracted_vault;

  if (!extractedVaultRaw) {
    console.error("❌ Could not find 'extracted_vault' in vault.json");
    return;
  }

  const extracted = JSON.parse(extractedVaultRaw);

  const { data: encryptedData, iv, salt, keyMetadata } = extracted;

  if (!encryptedData || !iv || !salt || !keyMetadata?.params?.iterations) {
    console.error("❌ Missing required fields in vault structure.");
    return;
  }

  try {
    const decrypted = decryptVault(encryptedData, iv, salt, keyMetadata.params.iterations);
    // console.log("Decrypted Vault:\n", decrypted);
    try {
        const parsed = JSON.parse(decrypted);
        console.log("\nDecrypted Vault (pretty):\n", JSON.stringify(parsed, null, 2));
        try {
          fs.writeFileSync(decrypted_vault, JSON.stringify(parsed, null, 2));
        } catch (e) {
          console.log("\n❌ Writing decrypted vault json failed")
        }
      } catch (e) {
        console.log("\nDecrypted Vault (raw):\n", decrypted);
      }
  } catch (err) {
    console.error("❌ Decryption failed:", err.message);
  }
}

main();
