/**
 * DEX Dummy Data Generator
 * Generates realistic token swap data and liquidity pools
 */

class DexDummyEngine {
    constructor() {
        // User state
        this.userState = {
            walletConnected: false,
            walletAddress: null,
            balances: {
                'AXN': 5000,
                'USDC': 1000,
                'ETH': 2.5,
                'BTC': 0.15,
                'ATOM': 500,
                'OSMO': 750
            }
        };

        // Token definitions
        this.tokens = {
            'AXN': { name: 'AxonL1', symbol: 'AXN', decimals: 6, price: 0.4955, color: 'bg-primary/20 text-primary' },
            'USDC': { name: 'USD Coin', symbol: 'USDC', decimals: 6, price: 1.00, color: 'bg-blue-500/20 text-blue-400' },
            'ETH': { name: 'Ethereum', symbol: 'ETH', decimals: 18, price: 2250.50, color: 'bg-purple-500/20 text-purple-400' },
            'BTC': { name: 'Bitcoin', symbol: 'BTC', decimals: 8, price: 45000, color: 'bg-orange-500/20 text-orange-400' },
            'ATOM': { name: 'Cosmos', symbol: 'ATOM', decimals: 6, price: 12.35, color: 'bg-indigo-500/20 text-indigo-400' },
            'OSMO': { name: 'Osmosis', symbol: 'OSMO', decimals: 6, price: 0.85, color: 'bg-pink-500/20 text-pink-400' }
        };

        // Liquidity pools
        this.pools = [
            { pair: 'AXN/USDC', tvl: 5200000, volume24h: 842000, apy: 24.5, token0: 'AXN', token1: 'USDC' },
            { pair: 'AXN/ETH', tvl: 2800000, volume24h: 451000, apy: 18.2, token0: 'AXN', token1: 'ETH' },
            { pair: 'AXN/ATOM', tvl: 1600000, volume24h: 287000, apy: 32.1, token0: 'AXN', token1: 'ATOM' },
            { pair: 'USDC/ETH', tvl: 8400000, volume24h: 1520000, apy: 15.8, token0: 'USDC', token1: 'ETH' },
            { pair: 'ATOM/OSMO', tvl: 3200000, volume24h: 645000, apy: 28.4, token0: 'ATOM', token1: 'OSMO' },
            { pair: 'BTC/ETH', tvl: 12500000, volume24h: 2100000, apy: 12.3, token0: 'BTC', token1: 'ETH' }
        ];

        // Swap state
        this.swapState = {
            fromToken: 'AXN',
            toToken: 'USDC',
            fromAmount: 0,
            toAmount: 0,
            slippage: 1.0,
            priceImpact: 0.01,
            fee: 0.3
        };

        // Price update interval
        this.priceInterval = null;
    }

    // ============================================
    // WALLET CONNECTION
    // ============================================

    connectWallet() {
        this.userState.walletConnected = true;
        this.userState.walletAddress = this.generateAddress();

        this.updateUI();
        this.startPriceUpdates();

        return {
            address: this.userState.walletAddress,
            balances: this.userState.balances
        };
    }

    disconnectWallet() {
        this.userState.walletConnected = false;
        this.userState.walletAddress = null;
        this.stopPriceUpdates();
        this.updateUI();
    }

    // ============================================
    // SWAP CALCULATIONS
    // ============================================

    calculateSwap(fromToken, toToken, amount) {
        if (!amount || amount <= 0) {
            return { toAmount: 0, rate: 0, fee: 0, priceImpact: 0 };
        }

        const fromPrice = this.tokens[fromToken].price;
        const toPrice = this.tokens[toToken].price;

        // Calculate base output
        const valueInUSD = amount * fromPrice;
        let toAmount = valueInUSD / toPrice;

        // Apply fee (0.3%)
        const fee = amount * (this.swapState.fee / 100);
        toAmount = toAmount * (1 - this.swapState.fee / 100);

        // Calculate price impact (simplified)
        const priceImpact = Math.min((amount / 100000) * 100, 5); // Max 5%

        // Apply price impact
        toAmount = toAmount * (1 - priceImpact / 100);

        // Exchange rate
        const rate = toAmount / amount;

        return {
            toAmount: parseFloat(toAmount.toFixed(6)),
            rate: rate,
            fee: fee,
            priceImpact: parseFloat(priceImpact.toFixed(2))
        };
    }

    updateSwapCalculation() {
        const fromAmount = parseFloat(document.getElementById('fromAmount').value) || 0;

        if (fromAmount > 0) {
            const result = this.calculateSwap(
                this.swapState.fromToken,
                this.swapState.toToken,
                fromAmount
            );

            this.swapState.fromAmount = fromAmount;
            this.swapState.toAmount = result.toAmount;
            this.swapState.priceImpact = result.priceImpact;

            // Update UI
            document.getElementById('toAmount').value = result.toAmount.toFixed(4);
            document.getElementById('exchangeRate').textContent = `1 ${this.swapState.fromToken} = ${result.rate.toFixed(4)} ${this.swapState.toToken}`;
            document.getElementById('priceImpact').textContent = result.priceImpact < 0.01 ? '< 0.01%' : `${result.priceImpact.toFixed(2)}%`;
            document.getElementById('swapFee').textContent = `${result.fee.toFixed(4)} ${this.swapState.fromToken}`;

            // Update USD values
            const fromUSD = fromAmount * this.tokens[this.swapState.fromToken].price;
            const toUSD = result.toAmount * this.tokens[this.swapState.toToken].price;
            document.getElementById('fromUSD').textContent = `$${fromUSD.toFixed(2)}`;
            document.getElementById('toUSD').textContent = `$${toUSD.toFixed(2)}`;
        } else {
            document.getElementById('toAmount').value = '';
            document.getElementById('fromUSD').textContent = '$0.00';
            document.getElementById('toUSD').textContent = '$0.00';
        }
    }

    // ============================================
    // SWAP ACTIONS
    // ============================================

    swapDirection() {
        // Swap from and to tokens
        const temp = this.swapState.fromToken;
        this.swapState.fromToken = this.swapState.toToken;
        this.swapState.toToken = temp;

        // Update UI
        this.updateTokenDisplay('from', this.swapState.fromToken);
        this.updateTokenDisplay('to', this.swapState.toToken);

        // Update balances
        document.getElementById('fromBalance').textContent = this.userState.balances[this.swapState.fromToken].toLocaleString();
        document.getElementById('toBalance').textContent = this.userState.balances[this.swapState.toToken].toLocaleString();

        // Recalculate
        this.updateSwapCalculation();
    }

    executeSwap() {
        if (!this.userState.walletConnected) {
            alert('Please connect your wallet first');
            return;
        }

        const fromAmount = this.swapState.fromAmount;
        if (fromAmount <= 0) {
            alert('Please enter an amount to swap');
            return;
        }

        if (fromAmount > this.userState.balances[this.swapState.fromToken]) {
            alert('Insufficient balance');
            return;
        }

        // Execute swap
        this.userState.balances[this.swapState.fromToken] -= fromAmount;
        this.userState.balances[this.swapState.toToken] += this.swapState.toAmount;

        // Save to swap history
        this.saveSwapHistory({
            timestamp: new Date().toISOString(),
            fromToken: this.swapState.fromToken,
            fromAmount: fromAmount,
            toToken: this.swapState.toToken,
            toAmount: this.swapState.toAmount,
            rate: (this.swapState.toAmount / fromAmount).toFixed(4),
            status: 'completed'
        });

        // Show success toast
        this.showSuccessToast(`Successfully swapped ${fromAmount} ${this.swapState.fromToken} for ${this.swapState.toAmount.toFixed(4)} ${this.swapState.toToken}`);

        // Reset inputs
        document.getElementById('fromAmount').value = '';
        document.getElementById('toAmount').value = '';

        // Update UI
        this.updateUI();
        this.renderSwapHistory();
    }

    setMaxAmount() {
        const maxAmount = this.userState.balances[this.swapState.fromToken];
        document.getElementById('fromAmount').value = maxAmount;
        this.updateSwapCalculation();
    }

    setSlippage(value) {
        this.swapState.slippage = value;

        // Update button states
        document.querySelectorAll('.slippage-btn').forEach(btn => {
            btn.classList.remove('active', 'border-primary', 'text-primary');
            btn.classList.add('border-border-dark', 'text-white');
        });

        event.target.classList.add('active', 'border-primary', 'text-primary');
        event.target.classList.remove('border-border-dark', 'text-white');

        this.updateSwapCalculation();
    }

    // ============================================
    // PRICE UPDATES
    // ============================================

    startPriceUpdates() {
        if (this.priceInterval) return;

        this.priceInterval = setInterval(() => {
            // Fluctuate prices by ±2%
            Object.keys(this.tokens).forEach(symbol => {
                const basePrice = this.tokens[symbol].price;
                const fluctuation = (Math.random() - 0.5) * 0.04; // ±2%
                this.tokens[symbol].price = basePrice * (1 + fluctuation);
            });

            // Update calculation if amount entered
            if (this.swapState.fromAmount > 0) {
                this.updateSwapCalculation();
            }
        }, 3000); // Update every 3 seconds
    }

    stopPriceUpdates() {
        if (this.priceInterval) {
            clearInterval(this.priceInterval);
            this.priceInterval = null;
        }
    }

    // ============================================
    // UI UPDATES
    // ============================================

    updateUI() {
        // Update balances
        document.getElementById('fromBalance').textContent = this.userState.balances[this.swapState.fromToken]?.toLocaleString() || '0';
        document.getElementById('toBalance').textContent = this.userState.balances[this.swapState.toToken]?.toLocaleString() || '0';

        // Update swap button
        const swapBtn = document.getElementById('swapBtn');
        if (this.userState.walletConnected) {
            swapBtn.textContent = 'Swap';
            swapBtn.disabled = false;
        } else {
            swapBtn.textContent = 'Connect Wallet';
            swapBtn.disabled = true;
        }
    }

    updateTokenDisplay(direction, symbol) {
        const token = this.tokens[symbol];
        const prefix = direction === 'from' ? 'from' : 'to';

        document.getElementById(`${prefix}TokenSymbol`).textContent = symbol;
        document.getElementById(`${prefix}TokenName`).textContent = symbol;

        // Update button color
        const btn = document.getElementById(`${prefix}TokenBtn`);
        const iconDiv = btn.querySelector('div');
        iconDiv.className = `w-8 h-8 rounded-full ${token.color} flex items-center justify-center`;
    }

    renderLiquidityPools() {
        const grid = document.getElementById('liquidityPoolsGrid');
        if (!grid) return;

        grid.innerHTML = this.pools.map(pool => `
            <div class="pool-card bg-surface-dark border border-border-dark rounded-xl p-6">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-xl font-bold text-white">${pool.pair}</h3>
                    <span class="apy-badge px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                        ${pool.apy}% APY
                    </span>
                </div>
                
                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <div class="text-xs text-text-muted mb-1">TVL</div>
                        <div class="text-lg font-bold text-white">$${this.formatLargeNumber(pool.tvl)}</div>
                    </div>
                    <div>
                        <div class="text-xs text-text-muted mb-1">24h Volume</div>
                        <div class="text-lg font-bold text-white">$${this.formatLargeNumber(pool.volume24h)}</div>
                    </div>
                </div>
                
                <div class="flex gap-2">
                    <button onclick="DexEngine.selectPool('${pool.token0}', '${pool.token1}')" 
                        class="flex-1 bg-primary/10 hover:bg-primary/20 text-primary text-sm font-bold py-2 rounded-lg transition-all hover:scale-105">
                        Swap
                    </button>
                    <button class="flex-1 bg-surface-dark-lighter hover:bg-border-dark text-white text-sm font-bold py-2 rounded-lg transition-all hover:scale-105">
                        Add Liquidity
                    </button>
                </div>
            </div>
        `).join('');
    }

    selectPool(token0, token1) {
        this.swapState.fromToken = token0;
        this.swapState.toToken = token1;

        this.updateTokenDisplay('from', token0);
        this.updateTokenDisplay('to', token1);

        document.getElementById('fromBalance').textContent = this.userState.balances[token0]?.toLocaleString() || '0';
        document.getElementById('toBalance').textContent = this.userState.balances[token1]?.toLocaleString() || '0';

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ============================================
    // TOKEN MODAL
    // ============================================

    openTokenModal(direction) {
        this.tokenModalDirection = direction; // 'from' or 'to'

        const modal = document.getElementById('tokenModal');
        modal.classList.remove('hidden');
        modal.classList.add('show');

        // Render token list
        this.renderTokenList();

        // Setup search
        const searchInput = document.getElementById('tokenSearch');
        searchInput.value = '';
        searchInput.oninput = () => this.filterTokenList(searchInput.value);

        // Focus search
        setTimeout(() => searchInput.focus(), 100);
    }

    closeTokenModal() {
        const modal = document.getElementById('tokenModal');
        modal.classList.remove('show');
        setTimeout(() => modal.classList.add('hidden'), 200);
        this.tokenModalDirection = null;
    }

    renderTokenList(filter = '') {
        const tokenList = document.getElementById('tokenList');
        if (!tokenList) return;

        const tokens = Object.keys(this.tokens).filter(symbol => {
            if (!filter) return true;
            const token = this.tokens[symbol];
            return token.name.toLowerCase().includes(filter.toLowerCase()) ||
                token.symbol.toLowerCase().includes(filter.toLowerCase());
        });

        tokenList.innerHTML = tokens.map(symbol => {
            const token = this.tokens[symbol];
            const balance = this.userState.balances[symbol] || 0;
            const usdValue = (balance * token.price).toFixed(2);

            // Disable if it's the opposite token in current swap
            const isDisabled = (this.tokenModalDirection === 'from' && symbol === this.swapState.toToken) ||
                (this.tokenModalDirection === 'to' && symbol === this.swapState.fromToken);

            return `
                <button onclick="DexEngine.selectToken('${symbol}')" 
                    class="w-full flex items-center justify-between p-4 rounded-lg hover:bg-surface-dark-lighter transition-all ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02]'}"
                    ${isDisabled ? 'disabled' : ''}>
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full ${token.color} flex items-center justify-center text-lg font-bold">
                            ${symbol.substring(0, 1)}
                        </div>
                        <div class="text-left">
                            <div class="font-bold text-white">${token.name}</div>
                            <div class="text-xs text-text-muted">${symbol}</div>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="font-mono font-bold text-white">${balance.toLocaleString()}</div>
                        <div class="text-xs text-text-muted">$${usdValue}</div>
                    </div>
                </button>
            `;
        }).join('');
    }

    filterTokenList(query) {
        this.renderTokenList(query);
    }

    selectToken(symbol) {
        if (!this.tokenModalDirection) return;

        // Check if trying to select same token as opposite side
        if ((this.tokenModalDirection === 'from' && symbol === this.swapState.toToken) ||
            (this.tokenModalDirection === 'to' && symbol === this.swapState.fromToken)) {
            return;
        }

        // Update swap state
        if (this.tokenModalDirection === 'from') {
            this.swapState.fromToken = symbol;
            this.updateTokenDisplay('from', symbol);
            document.getElementById('fromBalance').textContent = this.userState.balances[symbol]?.toLocaleString() || '0';
        } else {
            this.swapState.toToken = symbol;
            this.updateTokenDisplay('to', symbol);
            document.getElementById('toBalance').textContent = this.userState.balances[symbol]?.toLocaleString() || '0';
        }

        // Recalculate swap
        this.updateSwapCalculation();

        // Close modal
        this.closeTokenModal();
    }

    // ============================================
    // SWAP HISTORY
    // ============================================

    saveSwapHistory(swap) {
        let history = JSON.parse(localStorage.getItem('dex_swap_history') || '[]');
        history.unshift(swap); // Add to beginning

        // Keep only last 20 swaps
        if (history.length > 20) {
            history = history.slice(0, 20);
        }

        localStorage.setItem('dex_swap_history', JSON.stringify(history));
    }

    renderSwapHistory() {
        const tbody = document.getElementById('swapHistoryTable');
        const emptyState = document.getElementById('emptySwapHistory');

        if (!tbody) return;

        const history = JSON.parse(localStorage.getItem('dex_swap_history') || '[]');

        if (history.length === 0) {
            if (emptyState) emptyState.style.display = 'table-row';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        tbody.innerHTML = history.map(swap => {
            const time = new Date(swap.timestamp);
            const timeStr = time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

            return `
                <tr class="hover:bg-surface-dark-lighter transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-white">${timeStr}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                            Swap
                        </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-mono font-bold text-white">${swap.fromAmount} ${swap.fromToken}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm font-mono font-bold text-white">${swap.toAmount.toFixed(4)} ${swap.toToken}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-text-muted">1 ${swap.fromToken} = ${swap.rate} ${swap.toToken}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="inline-flex items-center gap-1 text-emerald-400 text-sm">
                            <span class="material-symbols-outlined text-[16px]">check_circle</span>
                            Completed
                        </span>
                    </td>
                </tr>
            `;
        }).join('');
    }

    clearSwapHistory() {
        if (confirm('Are you sure you want to clear all swap history?')) {
            localStorage.removeItem('dex_swap_history');
            this.renderSwapHistory();
        }
    }

    showSuccessToast(message) {
        // Create toast if doesn't exist
        let toast = document.getElementById('swapSuccessToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'swapSuccessToast';
            toast.className = 'fixed top-20 right-4 z-50 hidden';
            toast.innerHTML = `
                <div class="bg-emerald-500 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 animate-slide-in">
                    <span class="material-symbols-outlined text-2xl">check_circle</span>
                    <div>
                        <div class="font-bold">Swap Successful!</div>
                        <div class="text-sm opacity-90" id="toastSwapMessage"></div>
                    </div>
                </div>
            `;
            document.body.appendChild(toast);
        }

        document.getElementById('toastSwapMessage').textContent = message;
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
}

// ============================================
// GLOBAL INSTANCE
// ============================================

window.DexEngine = new DexDummyEngine();

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🔧 DEX Interface Initialized');

    // Render liquidity pools
    DexEngine.renderLiquidityPools();

    // Render swap history
    DexEngine.renderSwapHistory();

    // Setup amount input listener
    const fromAmountInput = document.getElementById('fromAmount');
    if (fromAmountInput) {
        fromAmountInput.addEventListener('input', () => {
            DexEngine.updateSwapCalculation();
        });
    }

    // Setup dummy mode toggle
    const toggleBtn = document.getElementById('dummyModeToggle');
    const banner = document.getElementById('dummyModeBanner');

    if (toggleBtn) {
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
            if (DexEngine.userState.walletConnected) {
                DexEngine.disconnectWallet();
                btnText.textContent = 'Connect Wallet';
                connectBtn.classList.remove('bg-emerald-500', 'hover:bg-emerald-600');
                connectBtn.classList.add('bg-primary', 'hover:bg-primary-hover');
            } else {
                const wallet = DexEngine.connectWallet();
                btnText.textContent = DexEngine.formatAddress(wallet.address);
                connectBtn.classList.remove('bg-primary', 'hover:bg-primary-hover');
                connectBtn.classList.add('bg-emerald-500', 'hover:bg-emerald-600');
            }
        });
    }
});

console.log('✅ DEX Dummy Engine loaded');
