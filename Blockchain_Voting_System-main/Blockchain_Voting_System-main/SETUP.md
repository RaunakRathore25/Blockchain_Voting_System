# Setup Guide - Blockchain Voting System

This guide will help you set up and run the blockchain-based voting system locally.

## Prerequisites

1. **Node.js** (v16 or higher)
   - Download from: https://nodejs.org/

2. **MongoDB** 
   - Local installation: https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

3. **Ganache** (Local Ethereum blockchain)
   - GUI: https://www.trufflesuite.com/ganache
   - CLI: `npm install -g ganache-cli`

4. **MetaMask** (Browser extension)
   - Install from: https://metamask.io/

## Installation Steps

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

cd ..
```

Or use the convenience script:
```bash
npm run install-all
```

### 2. Set Up MongoDB

**Option A: Local MongoDB**
```bash
# Start MongoDB service (Windows)
net start MongoDB

# Or on Linux/Mac
sudo systemctl start mongod
```

**Option B: MongoDB Atlas**
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get your connection string
4. Update `MONGODB_URI` in `backend/.env`

### 3. Set Up Ganache

**Option A: Ganache GUI**
1. Download and install Ganache
2. Create a new workspace
3. Note the RPC Server URL (usually `http://127.0.0.1:7545`)
4. Copy one of the private keys (you'll need it for admin operations)

**Option B: Ganache CLI**
```bash
# Install globally
npm install -g ganache-cli

# Start Ganache
ganache-cli -p 7545 -a 10

# Note: The CLI will display 10 accounts with private keys
```

### 4. Deploy Smart Contract

**Using Remix IDE (Recommended for beginners):**

1. Go to https://remix.ethereum.org
2. Create a new file `VotingSystem.sol`
3. Copy the contents from `contracts/VotingSystem.sol`
4. Compile the contract (Solidity version 0.8.0+)
5. In the Deploy tab:
   - Select "Injected Web3" as environment
   - Connect MetaMask to Ganache network
   - Deploy the contract
6. Copy the contract address

**Alternative: Using Truffle (Advanced)**
```bash
npm install -g truffle
truffle migrate --network ganache
```

### 5. Configure Backend

1. Copy `backend/.env.example` to `backend/.env`
2. Update the following variables:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/voting-system
JWT_SECRET=your-super-secret-jwt-key-change-this
GANACHE_RPC_URL=http://localhost:7545
CONTRACT_ADDRESS=0x... # Your deployed contract address
PRIVATE_KEY=your-ganache-private-key # For admin operations
```

### 6. Seed Initial Data

```bash
# This creates a default admin user
npm run seed
```

Default admin credentials:
- Email: `admin@voting.com`
- Password: `admin123`

### 7. Run the Application

**Development Mode (both frontend and backend):**
```bash
npm run dev
```

**Or run separately:**

Terminal 1 (Backend):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Using the System

### For Administrators

1. **Login**
   - Go to http://localhost:3000/login
   - Use admin credentials: `admin@voting.com` / `admin123`

2. **Create Election**
   - Click "Create Election"
   - Fill in election details
   - Add at least 2 candidates
   - Set start and end times

3. **Register Voters**
   - Navigate to election details
   - Click "Manage Voters"
   - Add voters individually or upload CSV file
   - Format: `voterId,walletAddress` (one per line)

4. **Open Election**
   - In election details, click "Open Election"
   - Voters can now cast votes

5. **Close Election**
   - After voting period, click "Close Election"
   - Votes can now be revealed

6. **View Tally**
   - Click "Refresh Tally" to see results
   - View charts and statistics

### For Voters

1. **Connect Wallet**
   - Install MetaMask browser extension
   - Connect to Ganache network:
     - Network Name: Ganache
     - RPC URL: http://localhost:7545
     - Chain ID: 1337
     - Currency Symbol: ETH
   - Import a Ganache account (use private key)

2. **Vote**
   - Go to Voter Dashboard
   - Select an open election
   - Click "Cast Vote"
   - Select candidate and submit
   - **SAVE YOUR RECEIPT** (especially the salt!)

3. **Verify Vote**
   - Use the "Verify Vote" page
   - Enter your transaction hash
   - View verification details

## File Structure

```
blockchain-voting-system/
├── backend/
│   ├── config/          # Configuration files
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Express middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   └── server.js        # Entry point
├── frontend/
│   ├── public/          # Static files
│   └── src/
│       ├── components/  # React components
│       ├── context/     # React contexts
│       └── App.js       # Main app component
├── contracts/           # Solidity smart contracts
└── scripts/             # Utility scripts
```

## Troubleshooting

### Ganache Connection Issues
- Ensure Ganache is running on port 7545
- Check firewall settings
- Verify RPC URL in backend/.env

### Contract Deployment Issues
- Ensure you have sufficient ETH in Ganache account
- Check contract compilation for errors
- Verify contract address in backend/.env

### MongoDB Connection Issues
- Ensure MongoDB service is running
- Check connection string format
- Verify network access for Atlas

### Frontend Build Issues
- Clear node_modules and reinstall
- Check Node.js version (v16+)
- Ensure all environment variables are set

## Security Notes

⚠️ **Important for Production:**

1. Change default JWT secret
2. Use strong passwords
3. Enable HTTPS/TLS
4. Use environment variables for sensitive data
5. Implement proper rate limiting
6. Add input validation and sanitization
7. Regular security audits

## Support

For issues or questions, refer to the README.md file or check the project documentation.

## License

MIT
