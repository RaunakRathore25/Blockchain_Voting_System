const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/database');
const config = require('./config/config');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// ✅ Safe Web3 import
let initializeContract = null;
try {
    const web3Module = require('./utils/web3');
    if (web3Module && typeof web3Module.initializeContract === 'function') {
        initializeContract = web3Module.initializeContract;
    } else {
        logger.warn('⚠️ Web3 module loaded but initializeContract not found.');
    }
} catch (err) {
    logger.warn('⚠️ Web3 module missing or has issues — blockchain init skipped.');
}

// ✅ Connect to database
connectDB();

// ✅ Initialize Express app
const app = express();

// Security middleware
app.use(helmet());

// Enable CORS
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ✅ Rate limiter
const limiter = rateLimit({
    windowMs: config.rateLimit?.windowMs || 15 * 60 * 1000,
    max: config.rateLimit?.max || 100,
    message: 'Too many requests from this IP, please try again later.',
});
app.use('/api/', limiter);

// ✅ Route imports
const auth = require('./routes/auth');
const elections = require('./routes/elections');
const voters = require('./routes/voters');
const votes = require('./routes/votes');

// ✅ Mount routers
app.use('/api/auth', auth);
app.use('/api/elections', elections);
app.use('/api/voters', voters);
app.use('/api/votes', votes);

// ✅ Health check route
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server running successfully',
        timestamp: new Date().toISOString(),
    });
});

// ✅ Error handler
app.use(errorHandler);

// ✅ Blockchain initialization (safe skip)
if (initializeContract && config?.blockchain?.contractAddress) {
    initializeContract(config.blockchain.contractAddress)
        .then(() => {
            logger.info('✅ Blockchain contract initialized successfully');
        })
        .catch((error) => {
            logger.error(`❌ Blockchain init failed: ${error.message}`);
        });
} else {
    logger.info('⛓️ Blockchain initialization skipped (no contract or Web3 issue)');
}

// ✅ Start server
const PORT = config.port || 5000;
const server = app.listen(PORT, () => {
    logger.info(`🚀 Server running in ${config.env} mode on port ${PORT}`);
});

// ✅ Graceful shutdown on unhandled rejections
process.on('unhandledRejection', (err) => {
    logger.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
});
