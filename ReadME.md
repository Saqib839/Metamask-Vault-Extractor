# Betamask - MetaMask Vault Extractor

A modern web-based interface for extracting and decrypting MetaMask vaults, similar to the MetaMask password interface.

## Features

- 🎨 **Modern UI** - Clean, responsive interface similar to MetaMask
- 🔐 **Secure Password Input** - Hidden password field with toggle visibility
- 🔄 **Retry Logic** - Multiple password attempts with clear feedback
- 📊 **Progress Tracking** - Real-time progress indicators for each step
- 🚀 **One-Click Operation** - Complete pipeline from extraction to database storage
- 🛡️ **Error Handling** - Graceful error handling with user-friendly messages

## Quick Start

### 1. Install Dependencies

```bash
npm install express pg fs-extra level readline-sync
```

### 2. Start Betamask

```bash
node start_betamask.js
```

This will:
- Start the web server on `http://localhost:3000`
- Automatically open your browser
- Display the Betamask interface

### 3. Use the Interface

1. **Enter Password** - Type your MetaMask vault password
2. **Click Unlock** - The system will automatically:
   - Extract the vault from Chrome
   - Decrypt the data with your password
   - Store the results in the database
3. **View Results** - See the success confirmation

## File Structure

```
metamask_vault_exploiter/
├── index.html          # Betamask web interface
├── styles.css          # Modern UI styling
├── app.js              # Frontend JavaScript logic
├── web_server.js       # Express server with API endpoints
├── start_betamask.js   # Launcher script
├── extraction.js       # Vault extraction logic
├── decryption.js       # Vault decryption logic
├── delivery.js         # Database delivery logic
├── server.js           # Database server
└── README.md           # This file
```

## API Endpoints

The web server provides these REST API endpoints:

- `POST /api/extract` - Extract vault from Chrome
- `POST /api/decrypt` - Decrypt vault with password
- `POST /api/deliver` - Deliver decrypted data to database
- `GET /api/status` - Check vault status
- `GET /api/vault` - Get vault data (debug)

## Configuration

### Database Settings

Update the PostgreSQL connection in `web_server.js`:

```javascript
const pool = new Pool({
    user: 'your_db_user',
    host: 'your_db_host',
    database: 'your_db_name',
    password: 'your_db_password',
    port: 5432,
});
```

### Extension ID

The default extension ID is for MetaMask. To support other extensions, update `EXTENSION_ID` in `extraction.js`:

```javascript
const EXTENSION_ID = 'your_extension_id';
```

## Usage Flow

1. **Extraction** - Copies MetaMask LevelDB to temp location
2. **Decryption** - Attempts to decrypt with provided password
3. **Delivery** - Stores decrypted data in PostgreSQL database

## Error Handling

- **Invalid Password** - Shows retry prompt with attempt counter
- **Extraction Failed** - Displays specific error message
- **Network Issues** - Graceful fallback with user feedback
- **Database Errors** - Clear error messages with retry options

## Security Features

- ✅ Password input is hidden by default
- ✅ No password logging or storage
- ✅ Temporary file cleanup
- ✅ Secure API communication
- ✅ Input validation and sanitization

## Troubleshooting

### Common Issues

1. **"Chrome processes not killed"**
   - Close Chrome completely before running
   - Check Task Manager for background processes

2. **"Database connection failed"**
   - Verify PostgreSQL is running
   - Check connection credentials
   - Ensure database exists

3. **"Vault not found"**
   - Verify MetaMask is installed
   - Check extension ID is correct
   - Ensure Chrome is closed during extraction

### Debug Mode

For debugging, you can access raw vault data:

```bash
curl http://localhost:3000/api/vault
```

## Development

### Adding New Features

1. **New API Endpoint** - Add to `web_server.js`
2. **UI Changes** - Modify `index.html` and `styles.css`
3. **Frontend Logic** - Update `app.js`

### Testing

```bash
# Test extraction only
node extraction.js

# Test decryption only
node decryption.js

# Test delivery only
node delivery.js

# Test full pipeline
node main.js
```

## License

This tool is for educational and authorized security testing purposes only.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review console logs for error details
3. Verify all dependencies are installed
4. Ensure Chrome is completely closed before extraction
