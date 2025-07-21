const fs = require("fs");
const crypto = require("crypto");
const path = require('path');
const os = require('os');
const readlineSync = require('readline-sync');

// Update with your vault.json path
const VAULT_PATH = path.join(os.tmpdir(), 'vault_dump.json');
const decrypted_vault = path.join(os.tmpdir(), 'decrypted_vault.json');

// Decrypt function
function decryptVault(encryptedData, ivBase64, saltBase64, iterations, password) {
  const iv = Buffer.from(ivBase64, "base64");
  const salt = Buffer.from(saltBase64, "base64");

  const key = crypto.pbkdf2Sync(password, salt, iterations, 32, "sha256");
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
    return false;
  }

  const extracted = JSON.parse(extractedVaultRaw);

  const { data: encryptedData, iv, salt, keyMetadata } = extracted;

  if (!encryptedData || !iv || !salt || !keyMetadata?.params?.iterations) {
    console.error("❌ Missing required fields in vault structure.");
    return false;
  }

  let maxRetries = 5;
  let attempt = 0;

  while (attempt < maxRetries) {
    attempt++;
    
    // Get password from user
    const password = readlineSync.question(`Enter your vault password (attempt ${attempt}/${maxRetries}): `, { hideEchoBack: true });
    
    if (!password) {
      console.log("❌ Password cannot be empty. Please try again.");
      continue;
    }

    try {
      const decrypted = decryptVault(encryptedData, iv, salt, keyMetadata.params.iterations, password);
      
      try {
        const parsed = JSON.parse(decrypted);
        console.log("\n✅ Decryption successful!");
        // console.log("\nDecrypted Vault (pretty):\n", JSON.stringify(parsed, null, 2));
        console.log("\nDecrypted Vault (raw):\n", decrypted);
        try {
          fs.writeFileSync(decrypted_vault, JSON.stringify(parsed, null, 2));
          console.log(`\n💾 Decrypted vault saved to: ${decrypted_vault}`);
        } catch (e) {
          console.log("\n❌ Writing decrypted vault json failed:", e.message);
        }
      } catch (e) {
        console.log("\n✅ Decryption successful!");
        console.log("\nDecrypted Vault (raw):\n", decrypted);
        try {
          fs.writeFileSync(decrypted_vault, decrypted);
          console.log(`\n💾 Decrypted vault saved to: ${decrypted_vault}`);
        } catch (writeErr) {
          console.log("\n❌ Writing decrypted vault failed:", writeErr.message);
        }
      }
      
      return true; // Success
      
    } catch (err) {
      console.error(`❌ Decryption failed (attempt ${attempt}/${maxRetries}):`, err.message);
      
      if (attempt < maxRetries) {
        console.log("🔄 Please try again with a different password.\n");
      } else {
        console.log("❌ Maximum retry attempts reached. Decryption failed.");
        return false;
      }
    }
  }
  
  return false;
}

// Export for use in main.js
if (require.main === module) {
  const success = main();
  process.exit(success ? 0 : 1);
}

module.exports = { main };
