/**
 * Staking Dummy Data Generator
 * Generates realistic staking data for testnet demonstration
 */

class StakingDummyEngine {
    constructor() {
        // User state
        this.userState = {
            walletConnected: false,
            walletAddress: null,
            balance: 5000,
            totalStaked: 0,
            totalRewards: 0,
            delegations: []
        };

        // Network state
        this.networkState = {
            totalStaked: 45000000,
            totalValidators: 64,
            activeValidators: 62,
            avgAPY: 18.5,
            stakingRatio: 68.5
        };

        // Generate validators
        this.validators = this.generateValidators();

        // Reward increment interval
        this.rewardInterval = null;
    }

    // ============================================
    // VALIDATOR GENERATION
    // ============================================

    generateValidators() {
        const validatorNames = [
            'Orion Validator', 'Quantum Pool', 'Nebula Labs', 'Stellar Node',
            'Cosmos Staking', 'Phoenix Validator', 'Aurora Network', 'Eclipse Pool',
            'Galaxy Labs', 'Nova Validator', 'Zenith Staking', 'Apex Node',
            'Titan Pool', 'Vertex Validator', 'Pulse Network', 'Infinity Labs',
            'Prism Staking', 'Helix Validator', 'Spark Node', 'Meteor Pool',
            'Atlas Labs', 'Vortex Validator', 'Nexus Staking', 'Fusion Node',
            'Quantum Labs', 'Orion Staking', 'Stellar Pool', 'Nova Network',
            'Eclipse Labs', 'Phoenix Node', 'Aurora Validator', 'Galaxy Staking'
        ];

        const gradients = [
            'from-purple-500 to-blue-500',
            'from-green-500 to-teal-500',
            'from-orange-500 to-red-500',
            'from-pink-500 to-rose-500',
            'from-blue-500 to-indigo-500',
            'from-yellow-500 to-orange-500',
            'from-primary to-green-500',
            'from-cyan-500 to-blue-500'
        ];

        return validatorNames.map((name, index) => {
            const stakedAmount = this.randomInRange(500000, 5000000);
            const commission = this.randomFloat(1, 10, 1);
            const uptime = this.randomFloat(95, 100, 2);
            const delegators = this.randomInRange(100, 5000);

            return {
                id: `validator_${index + 1}`,
                name: name,
                address: this.generateAddress(),
                logo: gradients[index % gradients.length],
                stakedAmount: stakedAmount,
                commission: commission,
                uptime: uptime,
                delegators: delegators,
                apy: this.calculateAPY(commission),
                status: uptime > 98 ? 'active' : (uptime > 95 ? 'warning' : 'jailed'),
                rank: index + 1
            };
        }).sort((a, b) => b.stakedAmount - a.stakedAmount);
    }

    calculateAPY(commission) {
        const baseAPY = 20;
        return parseFloat((baseAPY - (commission / 100 * baseAPY)).toFixed(2));
    }

    // ============================================
    // USER ACTIONS
    // ============================================

    connectWallet() {
        this.userState.walletConnected = true;
        this.userState.walletAddress = this.generateAddress();

        // Simulate existing delegations (for demo)
        if (Math.random() > 0.3) {
            this.createDummyDelegation(this.validators[0], 25000);
            this.createDummyDelegation(this.validators[2], 15000);
        }

        this.updateUI();
        this.startRewardIncrement();

        return {
            address: this.userState.walletAddress,
            balance: this.userState.balance
        };
    }

    disconnectWallet() {
        this.userState.walletConnected = false;
        this.userState.walletAddress = null;
        this.stopRewardIncrement();
        this.updateUI();
    }

    delegate(validatorId, amount) {
        if (!this.userState.walletConnected) {
            return { success: false, error: 'Wallet not connected' };
        }

        if (amount > this.userState.balance) {
            return { success: false, error: 'Insufficient balance' };
        }

        const validator = this.validators.find(v => v.id === validatorId);
        if (!validator) {
            return { success: false, error: 'Validator not found' };
        }

        // Update balances
        this.userState.balance -= amount;
        this.userState.totalStaked += amount;

        // Create or update delegation
        const existing = this.userState.delegations.find(d => d.validatorId === validatorId);
        if (existing) {
            existing.amount += amount;
        } else {
            this.createDummyDelegation(validator, amount);
        }

        this.updateUI();

        return {
            success: true,
            message: `Successfully delegated ${amount} AXN to ${validator.name}`
        };
    }

    createDummyDelegation(validator, amount) {
        this.userState.delegations.push({
            id: `delegation_${Date.now()}`,
            validatorId: validator.id,
            validatorName: validator.name,
            validatorLogo: validator.logo,
            amount: amount,
            rewards: 0,
            delegatedAt: new Date(),
            apy: validator.apy
        });

        this.userState.totalStaked += amount;
    }

    undelegate(delegationId) {
        const delegation = this.userState.delegations.find(d => d.id === delegationId);
        if (!delegation) {
            return { success: false, error: 'Delegation not found' };
        }

        // Add to unbonding queue (simplified - just return immediately)
        this.userState.balance += delegation.amount;
        this.userState.totalStaked -= delegation.amount;

        this.userState.delegations = this.userState.delegations.filter(d => d.id !== delegationId);
        this.updateUI();

        return {
            success: true,
            message: `Undelegated ${delegation.amount} AXN. Tokens available immediately (dummy mode).`
        };
    }

    claimRewards(delegationId = null) {
        if (delegationId) {
            // Claim specific delegation
            const delegation = this.userState.delegations.find(d => d.id === delegationId);
            if (delegation && delegation.rewards > 0) {
                this.userState.balance += delegation.rewards;
                this.userState.totalRewards += delegation.rewards;
                delegation.rewards = 0;
                this.updateUI();
                return { success: true, amount: delegation.rewards };
            }
        } else {
            // Claim all rewards
            let totalClaimed = 0;
            this.userState.delegations.forEach(d => {
                totalClaimed += d.rewards;
                d.rewards = 0;
            });
            this.userState.balance += totalClaimed;
            this.userState.totalRewards += totalClaimed;
            this.updateUI();
            return { success: true, amount: totalClaimed };
        }

        return { success: false, error: 'No rewards to claim' };
    }

    // ============================================
    // REWARD INCREMENT
    // ============================================

    startRewardIncrement() {
        if (this.rewardInterval) return;

        this.rewardInterval = setInterval(() => {
            this.userState.delegations.forEach(delegation => {
                // Calculate reward per second (APY / 365 / 86400)
                const yearlyReward = delegation.amount * (delegation.apy / 100);
                const perSecondReward = yearlyReward / (365 * 86400);
                delegation.rewards += perSecondReward * 5; // Every 5 seconds
            });

            this.updateUI();
        }, 5000); // Update every 5 seconds
    }

    stopRewardIncrement() {
        if (this.rewardInterval) {
            clearInterval(this.rewardInterval);
            this.rewardInterval = null;
        }
    }

    // ============================================
    // UI UPDATES
    // ============================================

    updateUI() {
        // Update stats
        document.getElementById('myStakedAmount').textContent = this.userState.totalStaked.toLocaleString();

        const totalRewards = this.userState.delegations.reduce((sum, d) => sum + d.rewards, 0);
        document.getElementById('myRewardsAmount').textContent = totalRewards.toFixed(2);

        document.getElementById('availableAmount').textContent = this.userState.balance.toLocaleString();

        // Update delegations
        this.renderDelegations();
    }

    renderValidators(filter = '') {
        const grid = document.getElementById('validatorsGrid');
        if (!grid) return;

        const filtered = filter
            ? this.validators.filter(v => v.name.toLowerCase().includes(filter.toLowerCase()))
            : this.validators;

        grid.innerHTML = filtered.map(validator => `
            <div class="group bg-surface-dark border border-border-dark rounded-xl p-6 hover:border-primary/30 transition-all hover:shadow-[0_0_30px_-10px_rgba(199,255,46,0.2)]">
                <div class="flex items-start justify-between mb-4">
                    <div class="flex items-center gap-3">
                        <div class="w-12 h-12 rounded-full bg-gradient-to-tr ${validator.logo} flex items-center justify-center text-white font-bold text-sm">
                            ${validator.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h3 class="text-lg font-bold text-white">${validator.name}</h3>
                            <span class="text-xs font-mono text-text-muted">${this.formatAddress(validator.address)}</span>
                        </div>
                    </div>
                    <span class="px-2 py-1 rounded-full text-xs font-bold ${validator.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-400'}">
                        ${validator.status.toUpperCase()}
                    </span>
                </div>
                
                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <div class="text-xs text-text-muted mb-1">Staked</div>
                        <div class="text-sm font-bold text-white">${this.formatLargeNumber(validator.stakedAmount)} AXN</div>
                    </div>
                    <div>
                        <div class="text-xs text-text-muted mb-1">Commission</div>
                        <div class="text-sm font-bold text-white">${validator.commission}%</div>
                    </div>
                    <div>
                        <div class="text-xs text-text-muted mb-1">APY</div>
                        <div class="text-sm font-bold text-primary">${validator.apy}%</div>
                    </div>
                    <div>
                        <div class="text-xs text-text-muted mb-1">Uptime</div>
                        <div class="text-sm font-bold text-white">${validator.uptime}%</div>
                    </div>
                </div>
                
                <div class="flex items-center justify-between pt-4 border-t border-border-dark">
                    <span class="text-xs text-text-muted">${validator.delegators.toLocaleString()} delegators</span>
                    <button onclick="StakingEngine.showDelegateModal('${validator.id}')" 
                        class="bg-primary hover:bg-primary-hover text-background-dark text-sm font-bold px-4 py-2 rounded-lg transition-colors">
                        Delegate
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderDelegations() {
        const grid = document.getElementById('myDelegationsGrid');
        const emptyState = document.getElementById('emptyDelegations');

        if (!grid) return;

        if (this.userState.delegations.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        grid.innerHTML = this.userState.delegations.map(delegation => `
            <div class="bg-surface-dark border border-border-dark rounded-xl p-6 hover:border-primary/20 transition-all new-entry">
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div class="flex items-center gap-4">
                        <div class="w-16 h-16 rounded-full bg-gradient-to-tr ${delegation.validatorLogo} flex items-center justify-center text-white font-bold">
                            ${delegation.validatorName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <h3 class="text-xl font-bold text-white mb-1">${delegation.validatorName}</h3>
                            <div class="flex items-center gap-4 text-sm text-text-muted">
                                <span>APY: <span class="text-primary font-bold">${delegation.apy}%</span></span>
                                <span>•</span>
                                <span>Delegated ${this.formatDate(delegation.delegatedAt)}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div class="bg-background-dark rounded-lg p-3">
                            <div class="text-xs text-text-muted mb-1">Staked</div>
                            <div class="text-lg font-bold text-white font-mono">${delegation.amount.toLocaleString()}</div>
                            <div class="text-xs text-gray-400">AXN</div>
                        </div>
                        <div class="bg-background-dark rounded-lg p-3">
                            <div class="text-xs text-text-muted mb-1">Rewards</div>
                            <div class="text-lg font-bold text-emerald-400 font-mono counter-update">${delegation.rewards.toFixed(4)}</div>
                            <div class="text-xs text-gray-400">AXN</div>
                        </div>
                        <div class="col-span-2 md:col-span-1 flex flex-col gap-2">
                            <button onclick="StakingEngine.claimRewards('${delegation.id}')" 
                                class="bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold py-2 px-3 rounded-lg transition-colors">
                                Claim
                            </button>
                            <button onclick="StakingEngine.undelegate('${delegation.id}')"
                                class="bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold py-2 px-3 rounded-lg transition-colors">
                                Undelegate
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    showDelegateModal(validatorId) {
        const validator = this.validators.find(v => v.id === validatorId);
        if (!validator) return;

        if (!this.userState.walletConnected) {
            alert('Please connect your wallet first');
            return;
        }

        // Store current validator
        this.currentValidator = validator;

        // Update modal content
        document.getElementById('modalValidatorName').textContent = `Delegate to ${validator.name}`;
        document.getElementById('modalCommission').textContent = `${validator.commission}%`;
        document.getElementById('modalAPY').textContent = `${validator.apy}%`;
        document.getElementById('modalTotalStaked').textContent = this.formatLargeNumber(validator.stakedAmount) + ' AXN';
        document.getElementById('modalUptime').textContent = `${validator.uptime}%`;
        document.getElementById('modalAvailable').textContent = this.userState.balance.toLocaleString();

        // Reset input
        document.getElementById('delegateAmount').value = '';
        document.getElementById('expectedRewards').textContent = '0 AXN';

        // Show modal
        const modal = document.getElementById('delegateModal');
        modal.classList.add('show');

        // Setup amount input listener
        const amountInput = document.getElementById('delegateAmount');
        amountInput.oninput = () => this.updateExpectedRewards();

        // Focus on input
        setTimeout(() => amountInput.focus(), 100);
    }

    closeDelegateModal() {
        const modal = document.getElementById('delegateModal');
        modal.classList.remove('show');
        this.currentValidator = null;
    }

    setMaxDelegateAmount() {
        document.getElementById('delegateAmount').value = this.userState.balance;
        this.updateExpectedRewards();
    }

    updateExpectedRewards() {
        const amount = parseFloat(document.getElementById('delegateAmount').value) || 0;
        if (amount > 0 && this.currentValidator) {
            const expectedYearly = amount * (this.currentValidator.apy / 100);
            document.getElementById('expectedRewards').textContent = `${expectedYearly.toFixed(2)} AXN`;
        } else {
            document.getElementById('expectedRewards').textContent = '0 AXN';
        }
    }

    confirmDelegate() {
        const amount = parseFloat(document.getElementById('delegateAmount').value);

        if (!amount || amount <= 0) {
            alert('Please enter a valid amount');
            return;
        }

        if (!this.currentValidator) return;

        const result = this.delegate(this.currentValidator.id, amount);

        if (result.success) {
            this.closeDelegateModal();
            this.showSuccessToast(result.message);
        } else {
            alert(result.error);
        }
    }

    showSuccessToast(message) {
        const toast = document.getElementById('successToast');
        document.getElementById('toastMessage').textContent = message;

        toast.classList.remove('hidden');

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }

    // ============================================
    // UTILITIES
    // ============================================

    generateAddress() {
        const hex = '0123456789abcdef';
        let addr = 'axon1';
        for (let i = 0; i < 39; i++) {
            addr += hex[Math.floor(Math.random() * 16)];
        }
        return addr;
    }

    formatAddress(address) {
        return `${address.substring(0, 10)}...${address.substring(address.length - 6)}`;
    }

    formatLargeNumber(num) {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    }

    formatDate(date) {
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        if (days === 0) return 'today';
        if (days === 1) return 'yesterday';
        return `${days} days ago`;
    }

    randomInRange(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    randomFloat(min, max, decimals = 2) {
        const value = Math.random() * (max - min) + min;
        return parseFloat(value.toFixed(decimals));
    }
}

// ============================================
// GLOBAL INSTANCE
// ============================================

window.StakingEngine = new StakingDummyEngine();

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🔧 Staking Dashboard Initialized');

    // Render validators
    StakingEngine.renderValidators();

    // Setup search
    const searchInput = document.getElementById('validatorSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            StakingEngine.renderValidators(e.target.value);
        });
    }

    // Setup dummy mode toggle
    const toggleBtn = document.getElementById('dummyModeToggle');
    const banner = document.getElementById('dummyModeBanner');

    if (toggleBtn) {
        // Restore state
        const isActive = localStorage.getItem('dummyModeActive') === 'true';
        if (isActive) {
            toggleBtn.classList.add('active');
            if (banner) banner.style.display = 'block';
        }

        toggleBtn.addEventListener('click', () => {
            const isActive = window.DummyEngine ? window.DummyEngine.toggle() : false;

            if (isActive) {
                toggleBtn.classList.add('active');
                if (banner) banner.style.display = 'block';
            } else {
                toggleBtn.classList.remove('active');
                if (banner) banner.style.display = 'none';
            }
        });
    }

    // Setup wallet connect
    const connectBtn = document.getElementById('connectWalletBtn');
    const btnText = document.getElementById('walletBtnText');

    if (connectBtn) {
        connectBtn.addEventListener('click', () => {
            if (StakingEngine.userState.walletConnected) {
                StakingEngine.disconnectWallet();
                btnText.textContent = 'Connect Wallet';
                connectBtn.classList.remove('bg-emerald-500', 'hover:bg-emerald-600');
                connectBtn.classList.add('bg-primary', 'hover:bg-primary-hover');
            } else {
                const wallet = StakingEngine.connectWallet();
                btnText.textContent = StakingEngine.formatAddress(wallet.address);
                connectBtn.classList.remove('bg-primary', 'hover:bg-primary-hover');
                connectBtn.classList.add('bg-emerald-500', 'hover:bg-emerald-600');
            }
        });
    }
});

console.log('✅ Staking Dummy Engine loaded');
