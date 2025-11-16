# Blockchain-Based Voting System

A tamper-evident voting system built on Ethereum blockchain with MERN stack (MongoDB, Express, React, Node.js).

## Features

- **Election Lifecycle Management**: Create, open, close, and tally elections
- **One Vote Per Voter**: Enforced at smart contract level
- **Privacy Protection**: Commit-reveal scheme for vote privacy
- **Verifiable Results**: Public blockchain with transaction IDs and block numbers
- **Admin Dashboard**: Configure elections, manage eligibility, monitor participation
- **Voter Interface**: Cast votes, verify votes, view receipts
- **Security**: JWT authentication, input validation, rate limiting
- **Audit Trail**: Complete logging and transaction history

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: React.js
- **Database**: MongoDB
- **Blockchain**: Ethereum (Ganache), Web3.js
- **Smart Contracts**: Solidity

## Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Ganache CLI or GUI
- MetaMask (for voter wallet integration)

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm run install-all
   ```

3. Start Ganache (local Ethereum blockchain):
   ```bash
   ganache-cli -p 7545
   ```

4. Deploy smart contract:
   ```bash
   npm run deploy-contract
   ```

5. Update `backend/config/config.js` with your MongoDB connection string and Ganache accounts

6. Seed sample data (optional):
   ```bash
   npm run seed
   ```

7. Start the application:
   ```bash
   npm run dev
   ```

## Project Structure

```
├── backend/           # Express backend
├── frontend/          # React frontend
├── contracts/         # Solidity smart contracts
├── scripts/           # Deployment and utility scripts
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Admin registration

### Elections
- `POST /api/elections` - Create election
- `GET /api/elections` - Get all elections
- `GET /api/elections/:id` - Get election details
- `PUT /api/elections/:id/open` - Open election
- `PUT /api/elections/:id/close` - Close election
- `GET /api/elections/:id/tally` - Get election tally

### Votes
- `POST /api/votes` - Cast vote (commit phase)
- `POST /api/votes/reveal` - Reveal vote (reveal phase)
- `GET /api/votes/verify/:txHash` - Verify vote transaction

### Voters
- `POST /api/voters/bulk` - Upload eligibility list
- `GET /api/voters/:electionId` - Get eligible voters for election

## Smart Contract Functions

- `createElection()` - Create new election
- `registerVoter()` - Register eligible voter
- `castVote()` - Cast vote (commit phase)
- `revealVote()` - Reveal vote (reveal phase)
- `closeElection()` - Close election
- `getTally()` - Get final tally

## Security Features

- JWT-based authentication
- Input validation and sanitization
- Rate limiting
- Transaction replay protection
- One-vote-per-voter enforcement
- Phase gating (only open elections accept votes)

## License

MIT
