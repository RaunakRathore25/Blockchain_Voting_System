const Web3 = require('web3');
require('dotenv').config();

let web3;
let contract;

const initializeContract = async (contractAddress) => {
  try {
    const provider = new Web3.providers.HttpProvider(process.env.GANACHE_RPC_URL);
    web3 = new Web3(provider);

    // Dummy ABI (replace with your contract ABI later)
    const abi = [];

    contract = new web3.eth.Contract(abi, contractAddress);
    console.log("✅ Blockchain contract initialized");
    return contract;
  } catch (error) {
    console.error("❌ Error initializing contract:", error.message);
    throw error;
  }
};

module.exports = { web3, contract, initializeContract };
