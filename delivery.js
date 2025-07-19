const axios = require('axios');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Path to the decrypted vault JSON file
const vaultDataPath = path.join(os.tmpdir(), 'decrypted_vault.json');

(async () => {
  try {
    const raw = fs.readFileSync(vaultDataPath, 'utf8');
    const decryptedVault = JSON.parse(raw);

    if (!Array.isArray(decryptedVault)) {
      throw new Error('Vault data is not an array');
    }

    for (const entry of decryptedVault) {
      const payload = {
        vault_id: entry?.metadata?.id || null,
        type: entry?.type || null,
        data: entry?.data || null
      };

      const response = await axios.post('http://192.168.100.35:3000/store', payload);
      console.log(`✅ Delivered vault entry [${payload.vault_id}] — ${response.status} ${response.statusText}`);
    }
  } catch (err) {
    console.error('❌ Failed to deliver vault:', err.message);
  }
})();
