/**
 * AxonL1 Testnet Dummy Engine
 * Generates realistic blockchain data for testnet demonstration
 */

class TestnetDummyEngine {
    constructor() {
        this.currentBlockHeight = 1204550;
        this.totalTransactions = 8400000;
        this.currentTPS = 45;
        this.validatorCount = 64;
        this.activeAgents = 243;

        // Pools for realistic data
        this.validatorPool = this.generateValidatorPool();
        this.addressPool = this.generateAddressPool();
        this.contractPool = this.generateContractPool();

        // Transaction types with probability weights
        this.transactionTypes = [
            { type: 'Transfer', weight: 40, color: 'emerald' },
            { type: 'Swap', weight: 25, color: 'purple' },
            { type: 'Delegate', weight: 15, color: 'blue' },
            { type: 'Contract Call', weight: 10, color: 'orange' },
            { type: 'Mint', weight: 5, color: 'pink' },
            { type: 'Approve', weight: 5, color: 'yellow' }
        ];

        // State
        this.isRunning = false;
        this.intervalIds = [];
    }

    // ============================================
    // POOL GENERATORS
    // ============================================

    generateValidatorPool() {
        const prefixes = ['Orion', 'Nebula', 'Cosmos', 'Galaxy', 'Stellar', 'Quantum', 'Phoenix', 'Aurora', 'Eclipse'];
        const suffixes = ['Validator', 'Node', 'Staking', 'Pool', 'Labs', 'Network'];
        const pool = [];

        for (let i = 0; i < 30; i++) {
            const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
            const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
            pool.push({
                name: `${prefix} ${suffix}`,
                address: this.generateAddress(),
                gradient: this.getRandomGradient()
            });
        }
        return pool;
    }

    generateAddressPool() {
        const pool = [];
        for (let i = 0; i < 100; i++) {
            pool.push(this.generateAddress());
        }
        return pool;
    }

    generateContractPool() {
        return [
            { name: 'Axon Router', icon: 'description' },
            { name: 'Uniswap V3', icon: 'swap_horiz' },
            { name: 'USDC Token', icon: 'token' },
            { name: 'Staking Pool', icon: 'lock_clock' },
            { name: 'DAO Treasury', icon: 'account_balance' },
            { name: 'NFT Marketplace', icon: 'storefront' }
        ];
    }

    getRandomGradient() {
        const gradients = [
            'from-purple-500 to-blue-500',
            'from-green-500 to-teal-500',
            'from-orange-500 to-red-500',
            'from-pink-500 to-rose-500',
            'from-blue-500 to-indigo-500',
            'from-yellow-500 to-orange-500',
            'from-primary to-green-500'
        ];
        return gradients[Math.floor(Math.random() * gradients.length)];
    }

    // ============================================
    // UTILITIES
    // ============================================

    generateAddress() {
        const hex = '0123456789abcdef';
        let addr = '0x';
        for (let i = 0; i < 40; i++) {
            addr += hex[Math.floor(Math.random() * 16)];
        }
        return addr;
    }

    generateHash(length = 64) {
        const hex = '0123456789abcdef';
        let hash = '0x';
        for (let i = 0; i < length; i++) {
            hash += hex[Math.floor(Math.random() * 16)];
        }
        return hash;
    }

    formatHash(hash, startChars = 6, endChars = 4) {
        if (!hash || hash.length < startChars + endChars) return hash;
        return `${hash.substring(0, startChars)}...${hash.substring(hash.length - endChars)}`;
    }

    randomInRange(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    randomFloat(min, max, decimals = 2) {
        const value = Math.random() * (max - min) + min;
        return parseFloat(value.toFixed(decimals));
    }

    getWeightedRandom(items) {
        const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
        let random = Math.random() * totalWeight;

        for (const item of items) {
            if (random < item.weight) return item;
            random -= item.weight;
        }
        return items[0];
    }

    getTimestamp() {
        return new Date().toISOString();
    }

    getRelativeTime(seconds) {
        if (seconds < 60) return `${seconds}s ago`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        return `${Math.floor(seconds / 86400)}d ago`;
    }

    // ============================================
    // BLOCK GENERATOR
    // ============================================

    generateBlock() {
        this.currentBlockHeight++;

        const validator = this.validatorPool[Math.floor(Math.random() * this.validatorPool.length)];
        const txCount = this.randomInRange(2, 150);
        const blockTime = this.randomInRange(2, 4);

        const block = {
            height: this.currentBlockHeight,
            hash: this.generateHash(64),
            parentHash: this.generateHash(64),
            timestamp: this.getTimestamp(),
            timeAgo: `${blockTime}s`,
            validator: validator,
            txCount: txCount,
            gasUsed: this.randomInRange(5000000, 30000000),
            gasLimit: 30000000,
            size: this.randomInRange(10000, 100000),
            reward: this.randomFloat(2, 6, 4),
            difficulty: this.randomInRange(50000000, 60000000)
        };

        return block;
    }

    // ============================================
    // TRANSACTION GENERATOR
    // ============================================

    generateTransaction(blockHeight = null) {
        const txType = this.getWeightedRandom(this.transactionTypes);
        const isSuccess = Math.random() > 0.05; // 95% success rate
        const from = this.addressPool[Math.floor(Math.random() * this.addressPool.length)];

        let to, amount, toDisplay;

        // Determine 'to' based on transaction type
        if (txType.type === 'Contract Call' || txType.type === 'Swap' || txType.type === 'Mint') {
            const contract = this.contractPool[Math.floor(Math.random() * this.contractPool.length)];
            to = this.generateAddress();
            toDisplay = contract.name;
            amount = txType.type === 'Mint' ? 0 : this.randomFloat(0, 1000, 2);
        } else if (txType.type === 'Delegate') {
            const validator = this.validatorPool[Math.floor(Math.random() * this.validatorPool.length)];
            to = validator.address;
            toDisplay = validator.name;
            amount = this.randomFloat(100, 5000, 2);
        } else {
            to = this.addressPool[Math.floor(Math.random() * this.addressPool.length)];
            toDisplay = to;
            amount = this.randomFloat(0.1, 10000, 2);
        }

        const transaction = {
            hash: this.generateHash(64),
            type: txType.type,
            color: txType.color,
            blockHeight: blockHeight || this.currentBlockHeight,
            from: from,
            to: to,
            toDisplay: toDisplay,
            amount: amount,
            fee: this.randomFloat(0.00001, 0.002, 5),
            timestamp: this.getTimestamp(),
            timeAgo: `${this.randomInRange(2, 30)}s ago`,
            status: isSuccess ? 'success' : 'failed'
        };

        return transaction;
    }

    generateTransactionBatch(count = null) {
        const batchSize = count || this.randomInRange(2, 5);
        const transactions = [];

        for (let i = 0; i < batchSize; i++) {
            transactions.push(this.generateTransaction());
        }

        return transactions;
    }

    // ============================================
    // STATISTICS GENERATOR
    // ============================================

    updateStatistics() {
        // Update TPS with some variance
        const tpsChange = this.randomInRange(-10, 15);
        this.currentTPS = Math.max(20, Math.min(1200, this.currentTPS + tpsChange));

        // Update total transactions
        this.totalTransactions += this.randomInRange(10, 100);

        // Occasionally update validator count
        if (Math.random() > 0.95) {
            this.validatorCount += Math.random() > 0.5 ? 1 : -1;
            this.validatorCount = Math.max(50, Math.min(100, this.validatorCount));
        }

        // Occasionally update active agents
        if (Math.random() > 0.9) {
            this.activeAgents += Math.random() > 0.5 ? this.randomInRange(1, 3) : -this.randomInRange(1, 2);
            this.activeAgents = Math.max(200, Math.min(500, this.activeAgents));
        }

        return {
            blockHeight: this.currentBlockHeight,
            totalTransactions: this.totalTransactions,
            currentTPS: this.currentTPS,
            maxTPS: 1200,
            avgBlockTime: 2.1,
            validatorCount: this.validatorCount,
            activeAgents: this.activeAgents
        };
    }

    // ============================================
    // EVENT EMITTER
    // ============================================

    emit(eventName, data) {
        const event = new CustomEvent(`dummy:${eventName}`, {
            detail: data,
            bubbles: true
        });
        document.dispatchEvent(event);
    }

    // ============================================
    // CONTROL METHODS
    // ============================================

    start() {
        if (this.isRunning) {
            console.warn('⚠️ Dummy engine already running');
            return;
        }

        this.isRunning = true;
        console.log('🚀 Testnet Dummy Engine started');

        // Emit initial state
        this.emit('stats-update', this.updateStatistics());

        // Generate blocks every 2-3 seconds
        const blockInterval = setInterval(() => {
            if (!this.isRunning) return;
            const block = this.generateBlock();
            this.emit('new-block', block);
        }, this.randomInRange(2000, 3500));

        // Generate transactions every 1-2 seconds
        const txInterval = setInterval(() => {
            if (!this.isRunning) return;
            const transactions = this.generateTransactionBatch();
            this.emit('new-transactions', transactions);
        }, this.randomInRange(1000, 2500));

        // Update statistics every 3 seconds
        const statsInterval = setInterval(() => {
            if (!this.isRunning) return;
            const stats = this.updateStatistics();
            this.emit('stats-update', stats);
        }, 3000);

        this.intervalIds = [blockInterval, txInterval, statsInterval];

        // Save state
        localStorage.setItem('dummyModeActive', 'true');
    }

    stop() {
        if (!this.isRunning) {
            console.warn('⚠️ Dummy engine not running');
            return;
        }

        this.isRunning = false;
        this.intervalIds.forEach(id => clearInterval(id));
        this.intervalIds = [];

        console.log('🛑 Testnet Dummy Engine stopped');
        localStorage.setItem('dummyModeActive', 'false');

        this.emit('engine-stopped', {});
    }

    toggle() {
        if (this.isRunning) {
            this.stop();
        } else {
            this.start();
        }
        return this.isRunning;
    }

    getStatus() {
        return {
            isRunning: this.isRunning,
            currentBlockHeight: this.currentBlockHeight,
            totalTransactions: this.totalTransactions,
            currentTPS: this.currentTPS
        };
    }
}

// ============================================
// GLOBAL INSTANCE
// ============================================

// Create global instance
window.DummyEngine = new TestnetDummyEngine();

// Auto-start if previously enabled
if (localStorage.getItem('dummyModeActive') === 'true') {
    console.log('🔄 Auto-starting dummy engine from saved state');
    window.DummyEngine.start();
}

console.log('✅ Testnet Dummy Engine loaded');
