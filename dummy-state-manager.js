/**
 * Global State Manager for Testnet Dummy Mode
 * Manages state persistence and cross-page synchronization
 */

class DummyStateManager {
    constructor() {
        this.storageKey = 'axonl1_dummy_state';
        this.listeners = {};

        // Initialize state from localStorage or defaults
        this.state = this.loadState() || {
            isActive: false,
            blockHeight: 1204550,
            totalTransactions: 8400000,
            currentTPS: 45,
            validatorCount: 64,
            activeAgents: 243,
            recentBlocks: [],
            recentTransactions: [],
            lastUpdate: Date.now()
        };

        // Listen for storage changes from other tabs
        window.addEventListener('storage', (e) => {
            if (e.key === this.storageKey) {
                this.state = JSON.parse(e.newValue);
                this.notifyListeners('state-changed', this.state);
            }
        });
    }

    // ============================================
    // STATE MANAGEMENT
    // ============================================

    loadState() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            return saved ? JSON.parse(saved) : null;
        } catch (error) {
            console.error('Failed to load state:', error);
            return null;
        }
    }

    saveState() {
        try {
            this.state.lastUpdate = Date.now();
            localStorage.setItem(this.storageKey, JSON.stringify(this.state));
        } catch (error) {
            console.error('Failed to save state:', error);
        }
    }

    updateState(updates) {
        this.state = { ...this.state, ...updates };
        this.saveState();
        this.notifyListeners('state-updated', this.state);
    }

    // ============================================
    // DATA MANAGEMENT
    // ============================================

    addBlock(block) {
        this.state.recentBlocks.unshift(block);
        // Keep only last 50 blocks
        if (this.state.recentBlocks.length > 50) {
            this.state.recentBlocks = this.state.recentBlocks.slice(0, 50);
        }
        this.state.blockHeight = block.height;
        this.saveState();
        this.notifyListeners('block-added', block);
    }

    addTransactions(transactions) {
        this.state.recentTransactions.unshift(...transactions);
        // Keep only last 100 transactions
        if (this.state.recentTransactions.length > 100) {
            this.state.recentTransactions = this.state.recentTransactions.slice(0, 100);
        }
        this.state.totalTransactions += transactions.length;
        this.saveState();
        this.notifyListeners('transactions-added', transactions);
    }

    updateStats(stats) {
        this.updateState({
            blockHeight: stats.blockHeight,
            totalTransactions: stats.totalTransactions,
            currentTPS: stats.currentTPS,
            validatorCount: stats.validatorCount,
            activeAgents: stats.activeAgents
        });
    }

    // ============================================
    // GETTERS
    // ============================================

    getState() {
        return { ...this.state };
    }

    getBlocks(count = 10) {
        return this.state.recentBlocks.slice(0, count);
    }

    getTransactions(count = 20) {
        return this.state.recentTransactions.slice(0, count);
    }

    getStats() {
        return {
            blockHeight: this.state.blockHeight,
            totalTransactions: this.state.totalTransactions,
            currentTPS: this.state.currentTPS,
            validatorCount: this.state.validatorCount,
            activeAgents: this.state.activeAgents
        };
    }

    isActive() {
        return this.state.isActive;
    }

    // ============================================
    // EVENT SYSTEM
    // ============================================

    on(eventName, callback) {
        if (!this.listeners[eventName]) {
            this.listeners[eventName] = [];
        }
        this.listeners[eventName].push(callback);
    }

    off(eventName, callback) {
        if (!this.listeners[eventName]) return;
        this.listeners[eventName] = this.listeners[eventName].filter(cb => cb !== callback);
    }

    notifyListeners(eventName, data) {
        if (!this.listeners[eventName]) return;
        this.listeners[eventName].forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`Error in listener for ${eventName}:`, error);
            }
        });
    }

    // ============================================
    // DUMMY MODE CONTROL
    // ============================================

    activate() {
        this.updateState({ isActive: true });
        console.log('✅ Dummy mode activated');
    }

    deactivate() {
        this.updateState({ isActive: false });
        console.log('🛑 Dummy mode deactivated');
    }

    toggle() {
        const newState = !this.state.isActive;
        this.updateState({ isActive: newState });
        return newState;
    }

    reset() {
        this.state = {
            isActive: false,
            blockHeight: 1204550,
            totalTransactions: 8400000,
            currentTPS: 45,
            validatorCount: 64,
            activeAgents: 243,
            recentBlocks: [],
            recentTransactions: [],
            lastUpdate: Date.now()
        };
        this.saveState();
        console.log('🔄 State reset to defaults');
    }
}

// ============================================
// GLOBAL INSTANCE
// ============================================

window.StateManager = new DummyStateManager();

console.log('✅ Dummy State Manager loaded');
