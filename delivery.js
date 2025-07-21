const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Path to the vault files
const vaultDataPath = path.join(os.tmpdir(), 'decrypted_vault.json');
const vaultDumpPath = path.join(os.tmpdir(), 'vault_dump.json');
const secretsPath = path.join(os.tmpdir(), 'extracted_secrets.json');

// PostgreSQL connection
const pool = new Pool({
    user: 'metamask_user',
    host: '192.168.100.35',
    database: 'metamask',
    password: 'your_strong_password',
    port: 5432,
});

(async () => {
  try {
    // Check if files exist
    if (!fs.existsSync(vaultDataPath)) {
      throw new Error('Decrypted vault not found. Please run extraction and decryption first.');
    }
    
    if (!fs.existsSync(vaultDumpPath)) {
      throw new Error('Raw vault dump not found. Please run extraction first.');
    }

    const raw = fs.readFileSync(vaultDataPath, 'utf8');
    const decryptedVault = JSON.parse(raw);
    const rawVaultDump = fs.readFileSync(vaultDumpPath, 'utf8');

    // Read extracted secrets for addresses
    let extractedSecrets = { addresses: [] };
    if (fs.existsSync(secretsPath)) {
      extractedSecrets = JSON.parse(fs.readFileSync(secretsPath, 'utf8'));
    }
    const addresses = extractedSecrets.addresses || [];
    let addrIdx = 0;

    console.log('Extracted addresses:', addresses);

    if (!Array.isArray(decryptedVault)) {
      throw new Error('Vault data is not an array');
    }

    console.log(`📦 Delivering ${decryptedVault.length} vault entries to database...`);

    // First, store the raw vault dump
    try {
      await pool.query(
        'INSERT INTO vault_dumps (vault_dump) VALUES ($1)',
        [rawVaultDump]
      );
      console.log('✅ Raw vault dump stored in vault_dumps table');
    } catch (dbError) {
      console.error('❌ Failed to store raw vault dump:', dbError.message);
    }

    // Then store the decrypted vault entries
    for (const entry of decryptedVault) {
      let public_address = null;
      if (addrIdx < addresses.length) {
        public_address = addresses[addrIdx];
      }
      console.log(`Entry #${addrIdx}: type=${entry?.type}, public_address=${public_address}`);
      addrIdx++;
      const payload = {
        vault_id: entry?.metadata?.id || null,
        type: entry?.type || null,
        data: JSON.stringify(entry?.data || null),
        public_address
      };

      console.log('Inserting payload:', payload);

      try {
        await pool.query(
          'INSERT INTO vault_entries (vault_id, type, data, public_address) VALUES ($1, $2, $3, $4)',
          [payload.vault_id, payload.type, payload.data, payload.public_address]
        );
        console.log(`✅ Delivered vault entry [${payload.vault_id}] with address [${public_address}]`);
      } catch (dbError) {
        console.error(`❌ Failed to store vault entry [${payload.vault_id}]:`, dbError.message);
      }
    }

    console.log('🎉 Vault delivery completed successfully!');
  } catch (err) {
    console.error('❌ Failed to deliver vault:', err.message);
  } finally {
    await pool.end();
  }
})();
