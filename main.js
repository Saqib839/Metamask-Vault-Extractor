const { execSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');

console.log('🚀 Starting full automation pipeline...\n');

// Function to wait for server to be up
function waitForServer(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      http.get(url, (res) => {
        if (res.statusCode === 200 || res.statusCode === 404) {
          resolve();
        } else {
          retry();
        }
      }).on('error', retry);
    };

    const retry = () => {
      if (Date.now() - start > timeout) {
        reject(new Error('Server did not respond in time'));
      } else {
        setTimeout(check, 500);
      }
    };

    check();
  });
}

// Function to run decryption with retry logic
function runDecryption() {
  let maxRetries = 3;
  let attempt = 0;
  
  while (attempt < maxRetries) {
    attempt++;
    console.log(`\n🔐 Running decryptor (attempt ${attempt}/${maxRetries})...`);
    
    try {
      execSync('node decryption.js', { stdio: 'inherit' });
      console.log('✅ Decryption completed successfully!');
      return true; // Success
    } catch (err) {
      console.log(`❌ Decryption failed (attempt ${attempt}/${maxRetries})`);
      
      if (attempt < maxRetries) {
        console.log('🔄 Retrying decryption...\n');
      } else {
        console.log('❌ Maximum decryption retry attempts reached.');
        return false; // Failed
      }
    }
  }
  
  return false;
}

(async () => {
  try {
    // 1. Start the Express server in background
    console.log('🌐 Starting Express server...');
    const serverProcess = spawn('node', ['server.js'], {
      detached: true,
      stdio: 'ignore',
    });
    serverProcess.unref();

    // 2. Wait until server is up
    process.stdout.write('⏳ Waiting for server to be ready...');
    await waitForServer('http://localhost:3000/store');
    console.log(' ✅ Server ready\n');

    // 3. Run extractor
    console.log('🔍 Running extractor...');
    execSync('node extraction.js', { stdio: 'inherit' });

    // 4. Run decryptor with retry logic
    const decryptionSuccess = runDecryption();
    
    if (!decryptionSuccess) {
      throw new Error('Decryption failed after maximum retry attempts');
    }

    // 5. Check decrypted vault exists
    const vaultPath = path.join(os.tmpdir(), 'decrypted_vault.json');
    if (!fs.existsSync(vaultPath)) {
      throw new Error(`Decrypted vault not found at ${vaultPath}`);
    }

    // 6. Run delivery
    console.log('\n📦 Delivering vault...');
    execSync('node delivery.js', { stdio: 'inherit' });

    console.log('\n✅ Automation pipeline completed successfully.');

  } catch (err) {
    console.error('\n❌ Automation failed:', err.message);
    process.exit(1);
  }
})();
