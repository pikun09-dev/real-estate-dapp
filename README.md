# Real Estate DApp (Sepolia)

Full-stack Web3 starter project where:
- Admin and users authenticate with email/password (JWT).
- Admin adds properties with image URLs, details, and price.
- Users connect MetaMask on **Sepolia** and buy listed properties on-chain.
- Different wallet accounts can connect, switch, and transact safely.

## Tech Stack
- **Smart contracts:** Solidity + Hardhat + OpenZeppelin
- **Backend:** Node.js + Express + JWT + lowdb (JSON persistence)
- **Frontend:** React + Vite + ethers.js

## Project Structure
- `contracts/` Solidity marketplace contract
- `scripts/` deploy script
- `backend/` auth + property APIs
- `frontend/` React app with MetaMask connect + buy flow

## Quick Start

### 1) Contract
```bash
npm install
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```

Copy deployed contract address into `frontend/.env` and `backend/.env` as needed.

### 2) Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### 3) Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## MetaMask/Sepolia Requirements
1. Add Sepolia network in MetaMask.
2. Fund test account with Sepolia ETH from a faucet.
3. Use **different accounts** freely:
   - App detects account changes (`accountsChanged`).
   - App prompts network switch (`chainChanged`).
   - Buy button enforces on-chain payment with exact property price.

## Default Backend Users
The backend seeds two users on startup:
- Admin: `admin@example.com` / `admin123`
- User: `user@example.com` / `user123`

> Change these immediately for real usage.

## Security Notes
- For demo purposes only: lowdb JSON storage + seeded plaintext passwords.
- For production: use PostgreSQL, password hashing, refresh tokens, upload storage (S3/IPFS), role-based policies, rate limiting, HTTPS, and contract audits.
