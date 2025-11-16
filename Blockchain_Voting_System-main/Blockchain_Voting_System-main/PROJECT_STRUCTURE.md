# Project Structure

## Blockchain-Based Voting System

A comprehensive MERN stack application with blockchain integration for secure, transparent, and verifiable voting.

## Technology Stack

### Frontend
- **React 18** - UI framework
- **Material-UI (MUI)** - Component library
- **React Router** - Routing
- **Axios** - HTTP client
- **Web3.js** - Blockchain interaction
- **Recharts** - Data visualization

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **Web3.js** - Blockchain integration
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Winston** - Logging

### Blockchain
- **Ethereum** - Blockchain platform
- **Ganache** - Local blockchain
- **Solidity** - Smart contract language
- **Web3.js** - JavaScript API

## Project Structure

```
BlockChain Based Voting system/
│
├── backend/                      # Express.js Backend
│   ├── config/
│   │   ├── config.js            # Configuration
│   │   └── database.js          # MongoDB connection
│   │
│   ├── controllers/              # Route controllers
│   │   ├── authController.js    # Authentication
│   │   ├── electionController.js # Election management
│   │   ├── voterController.js   # Voter management
│   │   └── voteController.js    # Vote operations
│   │
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   └── errorHandler.js      # Error handling
│   │
│   ├── models/                  # MongoDB models
│   │   ├── User.js              # User schema
│   │   ├── Election.js          # Election schema
│   │   ├── Voter.js             # Voter schema
│   │   └── Vote.js              # Vote schema
│   │
│   ├── routes/                   # API routes
│   │   ├── auth.js
│   │   ├── elections.js
│   │   ├── voters.js
│   │   └── votes.js
│   │
│   ├── utils/
│   │   ├── logger.js            # Winston logger
│   │   └── web3.js              # Web3 utilities
│   │
│   ├── logs/                     # Log files
│   ├── .env                      # Environment variables
│   ├── package.json
│   └── server.js                 # Entry point
│
├── frontend/                     # React Frontend
│   ├── public/
│   │   └── index.html
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/            # Admin components
│   │   │   │   ├── AdminDashboard.js
│   │   │   │   ├── CreateElection.js
│   │   │   │   ├── ElectionDetails.js
│   │   │   │   └── ManageEligibility.js
│   │   │   │
│   │   │   ├── auth/             # Authentication
│   │   │   │   ├── Login.js
│   │   │   │   └── Register.js
│   │   │   │
│   │   │   ├── layout/           # Layout components
│   │   │   │   └── Navbar.js
│   │   │   │
│   │   │   ├── pages/            # Page components
│   │   │   │   └── Home.js
│   │   │   │
│   │   │   ├── routing/          # Route guards
│   │   │   │   └── PrivateRoute.js
│   │   │   │
│   │   │   └── voter/            # Voter components
│   │   │       ├── VoterDashboard.js
│   │   │       ├── CastVote.js
│   │   │       └── VerifyVote.js
│   │   │
│   │   ├── context/              # React contexts
│   │   │   ├── AuthContext.js    # Authentication state
│   │   │   └── BlockchainContext.js # Web3 state
│   │   │
│   │   ├── App.js                # Main app component
│   │   ├── index.js             # Entry point
│   │   └── index.css             # Global styles
│   │
│   ├── package.json
│   └── .gitignore
│
├── contracts/                    # Smart Contracts
│   └── VotingSystem.sol         # Main voting contract
│
├── scripts/                      # Utility scripts
│   ├── deploy-contract.js       # Contract deployment
│   └── seed-data.js             # Database seeding
│
├── .gitignore
├── package.json                  # Root package.json
├── README.md                     # Project documentation
├── SETUP.md                      # Setup instructions
└── PROJECT_STRUCTURE.md          # This file
```

## Key Features

### 1. Election Lifecycle Management
- Create elections with candidates
- Open/close elections
- View election statistics
- Real-time tally updates

### 2. Voter Management
- Register eligible voters
- Bulk upload via CSV
- Track registration status
- Monitor participation

### 3. Voting System
- Commit-reveal scheme for privacy
- One vote per voter enforcement
- Blockchain transaction recording
- Vote verification

### 4. Security Features
- JWT authentication
- Input validation
- Rate limiting
- Secure password hashing
- Transaction replay protection

### 5. Admin Dashboard
- Election management
- Voter eligibility management
- Real-time statistics
- Results visualization

### 6. Voter Interface
- Easy vote casting
- Vote verification
- Transaction receipts
- Election browsing

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register admin
- `POST /api/auth/login` - Admin login
- `GET /api/auth/me` - Get current user

### Elections
- `GET /api/elections` - List all elections
- `GET /api/elections/:id` - Get election details
- `POST /api/elections` - Create election
- `PUT /api/elections/:id/open` - Open election
- `PUT /api/elections/:id/close` - Close election
- `GET /api/elections/:id/tally` - Get election tally

### Voters
- `GET /api/voters/:electionId` - List voters
- `POST /api/voters/bulk` - Bulk register voters
- `GET /api/voters/check/:electionId/:walletAddress` - Check eligibility

### Votes
- `POST /api/votes` - Cast vote (commit)
- `POST /api/votes/reveal` - Reveal vote
- `GET /api/votes/verify/:txHash` - Verify vote
- `GET /api/votes/my/:walletAddress` - Get user's votes

## Smart Contract Functions

### Election Management
- `createElection()` - Create new election
- `openElection()` - Open election for voting
- `closeElection()` - Close election

### Voter Management
- `registerVoter()` - Register single voter
- `registerVotersBatch()` - Register multiple voters

### Voting
- `castVote()` - Commit vote (privacy phase)
- `revealVote()` - Reveal vote (public phase)

### Queries
- `getElection()` - Get election details
- `getTally()` - Get vote tally
- `isVoterRegistered()` - Check registration
- `hasCommittedVote()` - Check if voted
- `getRegisteredVoterCount()` - Get voter count

## Database Schema

### User
- username, email, password, role, walletAddress

### Election
- name, description, candidates, startTime, endTime, status
- blockchainElectionId, contractAddress, metadata

### Voter
- voterId, walletAddress, election, registeredOnChain
- hasVoted, voteCommitted, voteRevealed, metadata

### Vote
- election, voter, walletAddress, phase
- commitment, choice, salt, transactionHash
- blockNumber, blockHash, verified

## Security Considerations

1. **Authentication**: JWT-based with secure token storage
2. **Authorization**: Role-based access control
3. **Input Validation**: Server-side validation for all inputs
4. **Rate Limiting**: Protection against brute force attacks
5. **Password Security**: Bcrypt hashing with salt
6. **Blockchain Security**: Transaction verification and replay protection
7. **Privacy**: Commit-reveal scheme protects vote privacy during voting

## Deployment Considerations

1. **Environment Variables**: All secrets in .env files
2. **HTTPS**: Required for production
3. **Database**: MongoDB Atlas for cloud deployment
4. **Blockchain**: Mainnet for production (with proper security audits)
5. **Monitoring**: Winston logging for error tracking
6. **Backup**: Regular database backups

## Future Enhancements

1. Multi-chain support (Polygon, BSC)
2. Mobile application
3. Advanced analytics and reporting
4. Email notifications
5. Vote delegation/proxy voting
6. Integration with identity verification systems
7. Real-time notifications via WebSockets
8. Advanced privacy features (zero-knowledge proofs)

## License

MIT License - See LICENSE file for details
