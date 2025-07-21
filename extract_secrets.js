const fs = require('fs');
const path = require('path');
const os = require('os');
const { ethers } = require('ethers');

const VAULT_PATH = path.join(os.tmpdir(), 'decrypted_vault.json');
const OUTPUT_PATH = path.join(os.tmpdir(), 'extracted_secrets.json');

function decodeMnemonic(mnemonicArr) {
  if (!Array.isArray(mnemonicArr)) return null;
  // Remove non-printable/invalid codes (if any)
  const filtered = mnemonicArr.filter(n => n >= 32 && n <= 126);
  return String.fromCharCode(...filtered)
    .replace(/\s+/g, ' ') // collapse whitespace
    .trim();
}

function extractSecrets(vault) {
  const mnemonics = [];
  const privateKeys = [];
  const addresses = [];

  for (const entry of vault) {
    if (entry.type === 'HD Key Tree' && entry.data && entry.data.mnemonic) {
      const decoded = decodeMnemonic(entry.data.mnemonic);
      if (decoded) {
        mnemonics.push(decoded);
        // Derive first account address from mnemonic
        try {
          const hdPath = entry.data.hdPath || "m/44'/60'/0'/0/0";
          const wallet = ethers.Wallet.fromMnemonic(decoded, hdPath);
          addresses.push(wallet.address);
        } catch (e) {
          addresses.push(null);
        }
      }
    }
    if (entry.type === 'Simple Key Pair' && Array.isArray(entry.data)) {
      for (const pk of entry.data) {
        if (typeof pk === 'string') {
          privateKeys.push(pk);
          // Derive address from private key
          try {
            const wallet = new ethers.Wallet(pk);
            addresses.push(wallet.address);
          } catch (e) {
            addresses.push(null);
          }
        }
      }
    }
  }
  return { mnemonics, privateKeys, addresses };
}

function main() {
  if (!fs.existsSync(VAULT_PATH)) {
    console.error('❌ decrypted_vault.json not found in temp directory.');
    process.exit(1);
  }
  const raw = fs.readFileSync(VAULT_PATH, 'utf8');
  let vault;
  try {
    vault = JSON.parse(raw);
  } catch (e) {
    console.error('❌ Failed to parse decrypted_vault.json:', e.message);
    process.exit(1);
  }
  if (!Array.isArray(vault)) {
    console.error('❌ Vault data is not an array.');
    process.exit(1);
  }
  const secrets = extractSecrets(vault);
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(secrets, null, 2), 'utf8');
  console.log('✅ Extracted secrets written to:', OUTPUT_PATH);
  console.log(JSON.stringify(secrets, null, 2));
}

if (require.main === module) {
  main();
} 