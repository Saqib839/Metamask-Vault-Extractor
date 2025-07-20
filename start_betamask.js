const { spawn, execSync } = require('child_process');
const http = require('http');

// Function to kill process on port 3000
function killProcessOnPort(port) {
    try {
        console.log(`🔧 Checking for processes on port ${port}...`);
        
        // Find process using the port
        const result = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
        const lines = result.trim().split('\n');
        
        for (const line of lines) {
            if (line.includes('LISTENING')) {
                const parts = line.trim().split(/\s+/);
                const pid = parts[parts.length - 1];
                
                if (pid && pid !== '0') {
                    console.log(`🔄 Killing process ${pid} on port ${port}...`);
                    try {
                        execSync(`taskkill /PID ${pid} /F`, { stdio: 'pipe' });
                        console.log(`✅ Process ${pid} killed successfully`);
                    } catch (killError) {
                        console.log(`⚠️ Could not kill process ${pid}: ${killError.message}`);
                    }
                }
            }
        }
        
        // Wait a moment for the port to be freed
        setTimeout(() => {}, 1000);
        
    } catch (error) {
        // No process found on port, which is fine
        console.log(`✅ No processes found on port ${port}`);
    }
}

console.log('🚀 Starting Betamask...\n');

// Function to wait for server to be ready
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

// Function to open browser
function openBrowser(url) {
    const platform = process.platform;
    let command, args;

    switch (platform) {
        case 'win32':
            // Use cmd /c start for Windows
            command = 'cmd';
            args = ['/c', 'start', url];
            break;
        case 'darwin':
            command = 'open';
            args = [url];
            break;
        default:
            command = 'xdg-open';
            args = [url];
    }

    try {
        spawn(command, args, { 
            stdio: 'ignore',
            shell: platform === 'win32' // Use shell on Windows
        });
        console.log('🌐 Opening browser...');
    } catch (error) {
        console.log('⚠️ Could not open browser automatically. Please open manually:');
        console.log(`   ${url}`);
    }
}

(async () => {
    let serverProcess = null;
    
    try {
        // Kill any existing process on port 3000 first
        killProcessOnPort(3000);
        
        // Start the web server
        console.log('🌐 Starting web server...');
        serverProcess = spawn('node', ['web_server.js'], {
            detached: false, // Don't detach so we can manage it
            stdio: 'pipe',   // Capture output
        });

        // Handle server output
        serverProcess.stdout.on('data', (data) => {
            console.log(`[Server] ${data.toString().trim()}`);
        });

        serverProcess.stderr.on('data', (data) => {
            console.error(`[Server Error] ${data.toString().trim()}`);
        });

        // Handle server exit
        serverProcess.on('exit', (code) => {
            if (code !== 0) {
                console.error(`❌ Server exited with code ${code}`);
            }
        });

        // Wait for server to be ready
        process.stdout.write('⏳ Waiting for server to be ready...');
        await waitForServer('http://localhost:3000');
        console.log(' ✅ Server ready\n');

        // Open browser
        openBrowser('http://localhost:3000');

        console.log('✅ Betamask is now running!');
        console.log('📱 The web interface should open in your browser automatically.');
        console.log('🔗 If not, manually navigate to: http://localhost:3000');
        console.log('\n🛑 Press Ctrl+C to stop the server');

        // Keep the process alive
        process.on('SIGINT', () => {
            console.log('\n🛑 Shutting down...');
            if (serverProcess) {
                serverProcess.kill('SIGINT');
            }
            process.exit(0);
        });

        // Keep the main process alive
        await new Promise(() => {}); // This keeps the process running indefinitely

    } catch (error) {
        console.error('\n❌ Failed to start Betamask:', error.message);
        if (serverProcess) {
            serverProcess.kill('SIGINT');
        }
        process.exit(1);
    }
})(); 