const { Web3 } = require('web3');
const fs = require('fs');
const path = require('path');

// Configuration
const RPC_URL = process.env.GANACHE_RPC_URL || 'http://localhost:7545';
const web3 = new Web3(RPC_URL);

// Solidity contract source (simplified - in production, use compiled contract)
const contractSource = fs.readFileSync(
  path.join(__dirname, '../contracts/VotingSystem.sol'),
  'utf8'
);

async function deployContract() {
  try {
    console.log('Connecting to Ganache...');
    const accounts = await web3.eth.getAccounts();
    
    if (accounts.length === 0) {
      throw new Error('No accounts found. Make sure Ganache is running.');
    }

    console.log(`Using account: ${accounts[0]}`);
    console.log(`Account balance: ${web3.utils.fromWei(await web3.eth.getBalance(accounts[0]), 'ether')} ETH`);

    // Note: In production, you would use the compiled contract ABI and bytecode
    // For this script, we'll just output instructions
    console.log('\n=== Contract Deployment Instructions ===');
    console.log('1. Install Solidity compiler: npm install -g solc');
    console.log('2. Compile contract: solcjs --bin --abi contracts/VotingSystem.sol');
    console.log('3. Deploy using Remix IDE or Truffle');
    console.log('4. Update CONTRACT_ADDRESS in backend/.env');
    console.log('\nAlternatively, use Remix IDE:');
    console.log('- Go to https://remix.ethereum.org');
    console.log('- Upload VotingSystem.sol');
    console.log('- Compile and deploy to Ganache');
    console.log('- Copy the contract address');
    
    console.log('\nContract will be deployed from account:', accounts[0]);
    
    // Save contract info
    const contractInfo = {
      deployer: accounts[0],
      rpcUrl: RPC_URL,
      networkId: await web3.eth.net.getId(),
      timestamp: new Date().toISOString(),
    };

    fs.writeFileSync(
      path.join(__dirname, '../contract-deployment-info.json'),
      JSON.stringify(contractInfo, null, 2)
    );

    console.log('\nContract deployment info saved to contract-deployment-info.json');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

deployContract();
