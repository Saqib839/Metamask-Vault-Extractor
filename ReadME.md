# MetaMask Vault Extractor (CLI Tool)

A command-line interface (CLI) tool for extracting and decrypting MetaMask vaults directly from your local browser extension files.

## Features
- 🖥️ **CLI Based Interface** - Simple command-line workflow
- 🔐 **Secure Password Input** - Hidden password entry
- 🔄 **Retry Mechanism** - Multiple password attempts
- 🚀 **One-Command Full Flow** - Extract, Decrypt, Deliver to DB
- 🛡️ **Error Handling** - User-friendly error messages
- 🗑️ **Automatic Temp File Cleanup**

---

## Prerequisites

### 1. Install Node.js (v16.x recommended)
- **Download Node.js**: [https://nodejs.org/en/download](https://nodejs.org/en/download)
- After installation, verify:
```bash
node -v
npm -v
```

---

# Installation

- Clone or Download This Repository
```bash
git clone https://github.com/your-repo/metamask-vault-extractor.git
cd metamask-vault-extractor
```
# Install Dependencies
```
   npm install
```

# Usage
```
   node main.js
```

# Follow CLI Prompts:
- Enter MetaMask vault password when prompted.
- The tool will automatically:
- Extract vault from Chrome’s LevelDB files.
- Decrypt the vault with the provided password.
- Provides public private keys in terminal.

# Donate
```
   EVM Wallet: 0xc6ea28654b60b5E02Aa8F60c3a03F20026fABF27
```