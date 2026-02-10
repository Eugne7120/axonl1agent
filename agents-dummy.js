
// agents-dummy.js - Simulates Hybrid AxonL1 x OpenClaw Architecture

// --- Configuration ---
const AGENT_MANIFESTS = [
    {
        id: "strat-dca-btc",
        name: "Bitcoin DCA Accumulator",
        description: "Buys $BTC automatically every 24h, regardless of price.",
        risk: "Low",
        tools: ["Clock", "DEX Swap"],
        performance: "+12.4% last 30d",
        users: 1420,
        riskBadges: ["Audited", "No Withdraw"],
        socialTags: ["Top Rated"],
        logic: [
            { type: "trigger", name: "Time Trigger", desc: "Every 24 hours" },
            { type: "action", name: "Check Balance", desc: "Ensure > 100 USDC in wallet" },
            { type: "action", name: "DEX Swap", desc: "Swap 100 USDC to BTC" }
        ],
        chartData: [100, 102, 101, 105, 108, 110, 112]
    },
    {
        id: "strat-arb-stable",
        name: "Stablecoin Arb Scanner",
        description: "Monitors USDT/USDC pools for >0.5% spread and executes arbitrage.",
        risk: "Medium",
        tools: ["OpenClaw Browser", "CEX Price Feed"],
        performance: "+4.1% last 30d",
        users: 859,
        riskBadges: ["Audited"],
        socialTags: ["Trending"],
        logic: [
            { type: "trigger", name: "Price Feed", desc: "USDT/USDC Spread > 0.5%" },
            { type: "check", name: "Liquidity Check", desc: "Pool Depth > $10k" },
            { type: "action", name: "Flash Loan", desc: "Borrow 10k USDC" },
            { type: "action", name: "Arb Swap", desc: "Execute Cycle" }
        ],
        chartData: [100, 100.5, 100.2, 101, 101.5, 103, 104]
    },
    {
        id: "strat-yield-max",
        name: "Yield Maximizer v3",
        description: "Auto-compounds staking rewards and moves funds to highest APY pool.",
        performance: "+18.2% APY",
        risk: "High",
        tools: ["Staking Module", "Governance Voter"],
        users: 2103,
        riskBadges: [],
        socialTags: ["High Yield"],
        logic: [
            { type: "trigger", name: "Epoch End", desc: "Daily at 00:00 UTC" },
            { type: "action", name: "Claim Rewards", desc: "Claim AXN from validators" },
            { type: "check", name: "API Fetch", desc: "Find highest APY Validator" },
            { type: "action", name: "Re-Stake", desc: "Delegate to new validator" }
        ],
        chartData: [100, 100.1, 100.3, 100.5, 101, 101.5, 102]
    },
    {
        id: "strat-agent-trader",
        name: "Alpha Agent Trader",
        description: "Fully autonomous trading bot. Configurable risk, stop-loss, and profit targets. Trades ETH/USDC pairs.",
        performance: "+32.5% APY",
        risk: "Variable",
        tools: ["Risk Manager", "Sentiment Analysis", "Trend Spotter"],
        users: 512,
        riskBadges: ["Pro", "High Risk"],
        socialTags: ["New Release", "AI Powered"],
        logic: [
            { type: "trigger", name: "Market Scan", desc: "Continuous 15s interval" },
            { type: "check", name: "Risk Assessment", desc: "Evaluate Volatility vs Config" },
            { type: "action", name: "Open Position", desc: "Long/Short ETH based on signal" },
            { type: "check", name: "Stop Loss Check", desc: "Monitor PnL in real-time" }
        ],
        chartData: [100, 101, 100.5, 102, 101.8, 103.5, 104.2]
    }
];

// --- State Management with localStorage ---
const STORAGE_KEY = 'axonl1_agents';
const TX_HISTORY_KEY = 'axonl1_tx_history';
const WALLETS_KEY = 'axonl1_wallets';
let activeAgents = loadAgentsFromStorage();
let transactionHistory = loadTransactionHistory();
let connectedWallets = loadWallets();
let jobIdCounter = 1000;
let analyticsChartInstance = null;
let scheduledIntervals = {};
let editingAgentId = null;

// --- Toast Notification System ---
window.showToast = (message, type = 'info', duration = 5000) => {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = {
        success: 'check_circle',
        error: 'error',
        warning: 'warning',
        info: 'info'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="material-symbols-outlined">${icons[type]}</span>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, duration);
}

// --- Loading Overlay ---
window.showLoading = (text = 'Processing...') => {
    const overlay = document.getElementById('loadingOverlay');
    const textEl = document.getElementById('loadingText');
    if (overlay) {
        overlay.classList.add('active');
        if (textEl) textEl.innerText = text;
    }
}

window.hideLoading = () => {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.classList.remove('active');
}

// --- Transaction History ---
function loadTransactionHistory() {
    try {
        const stored = localStorage.getItem(TX_HISTORY_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error('Error loading tx history:', e);
        return [];
    }
}

function saveTransactionHistory() {
    try {
        localStorage.setItem(TX_HISTORY_KEY, JSON.stringify(transactionHistory));
    } catch (e) {
        console.error('Error saving tx history:', e);
    }
}

window.addTransaction = (txHash, agentId, type, amount, status = 'confirmed') => {
    const tx = {
        hash: txHash,
        agentId: agentId,
        type: type,
        amount: amount,
        status: status,
        timestamp: Date.now(),
        network: 'Base Mainnet'
    };
    transactionHistory.unshift(tx);
    if (transactionHistory.length > 100) transactionHistory.pop(); // Keep last 100
    saveTransactionHistory();
    showToast(`Transaction ${status}: ${txHash.substring(0, 10)}...`, status === 'confirmed' ? 'success' : 'error');
}

window.showTransactionHistory = () => {
    const content = document.getElementById('historyContent');
    if (!content) return;

    if (transactionHistory.length === 0) {
        content.innerHTML = '<div class="text-center py-8 text-gray-500">No transactions yet</div>';
    } else {
        content.innerHTML = transactionHistory.map(tx => `
            <div class="flex items-center justify-between p-3 bg-black/30 rounded-lg mb-2 border border-border-dark">
                <div class="flex items-center gap-3">
                    <div class="p-2 rounded-lg ${tx.status === 'confirmed' ? 'bg-green-500/10' : 'bg-red-500/10'}">
                        <span class="material-symbols-outlined ${tx.status === 'confirmed' ? 'text-green-400' : 'text-red-400'}">
                            ${tx.status === 'confirmed' ? 'check_circle' : 'error'}
                        </span>
                    </div>
                    <div>
                        <div class="font-mono text-sm text-white">${tx.hash.substring(0, 16)}...</div>
                        <div class="text-xs text-gray-500">${tx.type} | ${tx.amount} ETH | ${new Date(tx.timestamp).toLocaleString()}</div>
                    </div>
                </div>
                <a href="https://basescan.org/tx/${tx.hash}" target="_blank" class="text-claw-blue hover:text-blue-400 text-xs flex items-center gap-1">
                    <span class="material-symbols-outlined text-sm">open_in_new</span>View
                </a>
            </div>
        `).join('');
    }

    window.openModal('historyModal');
}

// --- Edit Agent ---
window.editAgent = (agentId) => {
    const agent = activeAgents.find(a => a.id === agentId);
    if (!agent) return;

    editingAgentId = agentId;
    document.getElementById('editAgentId').innerText = agentId;
    document.getElementById('editAmountInput').value = agent.amount || '0.001';
    document.getElementById('editFrequencySelect').value = agent.frequency || 'once';

    window.openModal('editAgentModal');
}

window.saveAgentEdit = () => {
    if (!editingAgentId) return;

    const agent = activeAgents.find(a => a.id === editingAgentId);
    if (!agent) return;

    const newAmount = document.getElementById('editAmountInput').value;
    const newFrequency = document.getElementById('editFrequencySelect').value;

    // Update agent
    agent.amount = newAmount;
    agent.frequency = newFrequency;

    // Handle scheduled execution changes
    if (scheduledIntervals[editingAgentId]) {
        clearInterval(scheduledIntervals[editingAgentId]);
        delete scheduledIntervals[editingAgentId];
    }

    if (agent.status === 'Running' && newFrequency !== 'once') {
        startScheduledExecution(agent);
    }

    saveAgentsToStorage();
    renderMyAgents();

    window.closeModal('editAgentModal');
    showToast(`Agent ${editingAgentId} updated successfully`, 'success');
    logConsole(`[System] Agent ${editingAgentId} updated: ${newAmount} ETH | ${newFrequency}`, 'log-axon');

    editingAgentId = null;
}

// --- Export/Import Config ---
window.exportConfig = () => {
    const config = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        agents: activeAgents,
        transactions: transactionHistory,
        wallets: connectedWallets
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `axonl1-agents-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    showToast('Configuration exported successfully', 'success');
}

window.importConfig = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const config = JSON.parse(e.target.result);

            if (config.agents) {
                activeAgents = config.agents;
                saveAgentsToStorage();
            }
            if (config.transactions) {
                transactionHistory = config.transactions;
                saveTransactionHistory();
            }
            if (config.wallets) {
                connectedWallets = config.wallets;
                saveWallets();
            }

            renderMyAgents();
            showToast('Configuration imported successfully', 'success');
            logConsole('[System] Configuration restored from backup', 'log-axon');

            // Restart scheduled agents
            activeAgents.forEach(agent => {
                if (agent.status === 'Running' && agent.frequency !== 'once') {
                    startScheduledExecution(agent);
                }
            });

        } catch (err) {
            showToast('Failed to import configuration', 'error');
            console.error('Import error:', err);
        }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input
}

// --- Multi-wallet Support ---
function loadWallets() {
    try {
        const stored = localStorage.getItem(WALLETS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
}

function saveWallets() {
    try {
        localStorage.setItem(WALLETS_KEY, JSON.stringify(connectedWallets));
    } catch (e) {
        console.error('Error saving wallets:', e);
    }
}

window.addConnectedWallet = (address, label = 'Wallet') => {
    const existing = connectedWallets.find(w => w.address.toLowerCase() === address.toLowerCase());
    if (!existing) {
        connectedWallets.push({
            address: address,
            label: label,
            connectedAt: Date.now()
        });
        saveWallets();
        showToast(`Wallet ${address.substring(0, 8)}... added`, 'success');
    }
}

window.getConnectedWallets = () => connectedWallets;

window.switchWallet = async (address) => {
    if (window.ethereum) {
        try {
            // Request to switch to a specific account
            showLoading('Switching wallet...');
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            hideLoading();

            if (accounts[0].toLowerCase() !== address.toLowerCase()) {
                showToast('Please switch wallet in MetaMask', 'warning');
            } else {
                showToast(`Switched to ${address.substring(0, 8)}...`, 'success');
            }
        } catch (e) {
            hideLoading();
            showToast('Failed to switch wallet', 'error');
        }
    }
}

// Load agents from localStorage
function loadAgentsFromStorage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error('Error loading agents:', e);
        return [];
    }
}

// Save agents to localStorage
function saveAgentsToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(activeAgents));
    } catch (e) {
        console.error('Error saving agents:', e);
    }
}

// Pause/Resume agent
window.toggleAgentStatus = (agentId) => {
    const agent = activeAgents.find(a => a.id === agentId);
    if (agent) {
        agent.status = agent.status === 'Running' ? 'Paused' : 'Running';

        // Clear scheduled interval if paused
        if (agent.status === 'Paused' && scheduledIntervals[agentId]) {
            clearInterval(scheduledIntervals[agentId]);
            delete scheduledIntervals[agentId];
        }

        // Restart scheduled execution if resumed
        if (agent.status === 'Running' && agent.frequency !== 'once') {
            startScheduledExecution(agent);
        }

        saveAgentsToStorage();
        renderMyAgents();
        logConsole(`[System] Agent ${agentId} ${agent.status === 'Running' ? 'resumed' : 'paused'}`, 'log-axon');
    }
}

// Stop and remove agent
window.stopAgent = (agentId) => {
    const index = activeAgents.findIndex(a => a.id === agentId);
    if (index > -1) {
        // Clear scheduled interval
        if (scheduledIntervals[agentId]) {
            clearInterval(scheduledIntervals[agentId]);
            delete scheduledIntervals[agentId];
        }

        activeAgents.splice(index, 1);
        saveAgentsToStorage();
        renderMyAgents();
        logConsole(`[System] Agent ${agentId} stopped and removed`, 'log-axon');
    }
}

// Refresh agent status
window.refreshAgentStatus = () => {
    logConsole(`[System] Refreshing agent statuses...`, 'log-axon');
    renderMyAgents();

    // Also refresh balances if connected
    if (window.fetchUserBalances) {
        window.fetchUserBalances();
    }
}

// Search/Filter marketplace
window.filterMarketplace = (query) => {
    const grid = document.getElementById('marketplaceGrid');
    const cards = grid.querySelectorAll(':scope > div');

    cards.forEach((card, index) => {
        const manifest = AGENT_MANIFESTS[index];
        const searchText = `${manifest.name} ${manifest.description} ${manifest.tools.join(' ')}`.toLowerCase();

        if (searchText.includes(query.toLowerCase())) {
            card.style.display = 'block';
        } else {
            card.style.display = query ? 'none' : 'block';
        }
    });
}

// Scheduled execution handler
function startScheduledExecution(agent) {
    const intervals = {
        'daily': 24 * 60 * 60 * 1000, // 24 hours (demo: use shorter for testing)
        'weekly': 7 * 24 * 60 * 60 * 1000
    };

    // For demo purposes, use shorter intervals (every 30s for daily, 60s for weekly)
    const demoIntervals = {
        'daily': 30000,  // 30 seconds for demo
        'weekly': 60000  // 60 seconds for demo
    };

    if (agent.frequency && agent.frequency !== 'once') {
        const interval = demoIntervals[agent.frequency] || 30000;

        scheduledIntervals[agent.id] = setInterval(() => {
            if (agent.status === 'Running') {
                logConsole(`[Scheduler] ⏰ Executing scheduled job for ${agent.id}`, 'log-axon');
                triggerRealJob(agent.id, agent.manifestId, agent.amount || "0.001");
            }
        }, interval);

        logConsole(`[Scheduler] Agent ${agent.id} scheduled: ${agent.frequency}`, 'log-claw');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderMarketplace();
    renderMyAgents(); // Render saved agents on load
    startEventSimulation();
    initSearchFilter();


    // Resume scheduled agents & Traders
    activeAgents.forEach(agent => {
        if (agent.status === 'Running') {
            if (agent.type === 'trader') {
                startTraderLoop(agent);
            } else if (agent.frequency !== 'once') {
                startScheduledExecution(agent);
            }
        }
    });
});

// --- Trader Agent Logic ---
function startTraderLoop(agent) {
    // Prevent duplicate intervals
    if (scheduledIntervals[agent.id]) clearInterval(scheduledIntervals[agent.id]);

    const intervalTime = 10000; // Check every 10s for simulation

    scheduledIntervals[agent.id] = setInterval(() => {
        if (agent.status !== 'Running') return;

        // 1. Check Day Reset (Simulation: random chance to reset daily pnL or just keep running)

        // 2. Risk Logic
        const volatility = Math.random();
        let tradeChance = 0.1; // Default
        let riskMultiplier = 1;

        switch (agent.config.risk) {
            case 'Low': tradeChance = 0.1; riskMultiplier = 0.5; break;
            case 'Medium': tradeChance = 0.2; riskMultiplier = 1.0; break;
            case 'High': tradeChance = 0.4; riskMultiplier = 2.0; break;
            case 'Degen': tradeChance = 0.7; riskMultiplier = 4.0; break;
        }

        // 3. Status Check
        if (agent.config.dailyPnL <= -agent.config.maxDailyLoss) {
            logConsole(`[Risk Manager] 🛑 Max Daily Loss Hit for ${agent.id}. Pausing Agent.`, 'log-claw');
            toggleAgentStatus(agent.id); // Auto pause
            showToast(`Agent ${agent.id} stopped: Max Daily Loss`, 'error');
            return;
        }

        if (agent.config.dailyPnL >= agent.config.takeProfit) {
            logConsole(`[Profit Taker] 💰 Daily Target Hit for ${agent.id}. Pausing Agent.`, 'log-axon');
            toggleAgentStatus(agent.id);
            showToast(`Agent ${agent.id} stopped: Profit Target Hit!`, 'success');
            return;
        }

        // 4. Trade Execution Simulation
        // If no position, try to open
        if (!agent.config.openPosition) {
            if (volatility < tradeChance) {
                // Open Position
                const isLong = Math.random() > 0.4; // Slight long bias
                agent.config.openPosition = {
                    type: isLong ? 'LONG' : 'SHORT',
                    entryPrice: 3000 + (Math.random() * 50 - 25),
                    size: agent.config.currentCapital * 0.1 // Use 10% of capital per trade
                };
                logConsole(`[Trader] 🟢 Opened ${isLong ? 'LONG' : 'SHORT'} ETH @ $${agent.config.openPosition.entryPrice.toFixed(2)}`, 'log-claw');
                renderMyAgents(); // Refresh UI to show status? (Optional: add indicator)
            }
        } else {
            // Manage Existing Position
            const currentPrice = 3000 + (Math.random() * 100 - 50); // Volatile price
            const entry = agent.config.openPosition.entryPrice;
            let pnlPct = 0;

            if (agent.config.openPosition.type === 'LONG') {
                pnlPct = (currentPrice - entry) / entry;
            } else {
                pnlPct = (entry - currentPrice) / entry;
            }

            // Real-time PnL update logic would go here

            // Close condition (Random or Stop Loss/Take Profit logic)
            const slHit = pnlPct <= -(agent.config.stopLossPct / 100);
            const tpHit = pnlPct >= 0.02 * riskMultiplier; // Dynamic internal TP per trade

            if (slHit || tpHit || Math.random() > 0.8) {
                // Close Position
                const pnlAmount = agent.config.openPosition.size * pnlPct;
                agent.config.dailyPnL += pnlAmount;
                agent.config.currentCapital += pnlAmount;

                const win = pnlAmount > 0;
                logConsole(`[Trader] 🔴 Closed ${agent.config.openPosition.type} ETH. PnL: ${pnlAmount.toFixed(4)} ETH (${(pnlPct * 100).toFixed(2)}%)`, win ? 'log-axon' : 'log-claw');

                agent.config.openPosition = null;
                saveAgentsToStorage();
                renderMyAgents();
            }
        }

    }, intervalTime);

    logConsole(`[System] Agent Trader ${agent.id} simulation loop started.`, 'log-axon');
}
function initSearchFilter() {
    const searchInput = document.querySelector('input[placeholder="Search strategies..."]');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            filterMarketplace(e.target.value);
        });
    }
}

// --- UI Rendering ---
function renderMarketplace() {
    const grid = document.getElementById('marketplaceGrid');
    grid.innerHTML = AGENT_MANIFESTS.map(m => {
        // Badges HTML
        const badgesHtml = m.riskBadges.map(b =>
            `<span class="flex items-center gap-1 text-[10px] bg-green-500/10 text-green-400 px-2 py-0.5 rounded border border-green-500/20"><span class="material-symbols-outlined text-[12px]">shield</span>${b}</span>`
        ).join('');

        const socialHtml = m.socialTags.map(t =>
            `<span class="flex items-center gap-1 text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded border border-purple-500/20"><span class="material-symbols-outlined text-[12px]">local_fire_department</span>${t}</span>`
        ).join('');

        return `
        <div class="bg-surface-dark border border-border-dark rounded-xl p-6 hover:border-primary/50 transition-all hover:shadow-[0_0_20px_rgba(199,255,46,0.1)] group flex flex-col h-full">
            <div class="flex justify-between items-start mb-4">
                <div class="p-3 bg-primary/10 rounded-lg text-primary group-hover:scale-110 transition-transform">
                    <span class="material-symbols-outlined text-2xl">smart_toy</span>
                </div>
                <div class="flex flex-col items-end gap-2">
                     <div class="flex gap-1">${badgesHtml}${socialHtml}</div>
                     <div class="text-xs font-bold px-2 py-1 bg-gray-800 rounded border border-gray-700 text-gray-400">
                        Risk: ${m.risk}
                    </div>
                </div>
            </div>
            <h3 class="text-xl font-bold text-white mb-2">${m.name}</h3>
            <p class="text-gray-400 text-sm mb-4 h-12 overflow-hidden">${m.description}</p>
            
            <div class="flex flex-wrap gap-2 mb-4 mt-auto">
                ${m.tools.map(t => `<span class="text-[10px] bg-claw-blue/10 text-claw-blue px-2 py-0.5 rounded border border-claw-blue/20">${t}</span>`).join('')}
            </div>

            <div class="flex justify-between items-end pt-4 border-t border-border-dark">
                <div>
                    <div class="text-[10px] text-gray-500 uppercase">Users</div>
                    <div class="text-sm font-mono font-bold text-gray-300">${m.users.toLocaleString()}</div>
                </div>
                <button onclick="deployAgent('${m.id}')" class="bg-primary hover:bg-primary-hover text-background-dark font-bold py-2 px-4 rounded-lg text-sm transition-colors">
                    Deploy
                </button>
            </div>
        </div>
    `}).join('');
}

function renderMyAgents() {
    const table = document.getElementById('myAgentsTable');
    if (activeAgents.length === 0) {
        table.innerHTML = `<tr><td colspan="6" class="py-12 text-center text-gray-500">No active agents. Deploy one from the Marketplace!</td></tr>`;
        document.getElementById('myAgentsCount').innerText = '0';
        return;
    }

    table.innerHTML = activeAgents.map(a => {
        const manifest = AGENT_MANIFESTS.find(m => m.id === a.manifestId);
        const statusColor = a.status === 'Running' ? 'text-green-400' : (a.status === 'Paused' ? 'text-yellow-400' : 'text-red-400');
        const dotColor = a.status === 'Running' ? 'bg-green-500 animate-pulse' : (a.status === 'Paused' ? 'bg-yellow-500' : 'bg-red-500');
        const pauseLabel = a.status === 'Running' ? 'Pause' : 'Resume';
        const pauseIcon = a.status === 'Running' ? 'pause' : 'play_arrow';

        return `
            <tr class="border-b border-gray-800 hover:bg-white/5 transition-colors">
                <td class="px-6 py-4">
                    <div class="font-mono text-xs text-gray-400">${a.id}</div>
                    <div class="text-[10px] text-gray-600">${a.amount || '0.001'} ETH | ${a.frequency || 'once'}</div>
                </td>
                <td class="px-6 py-4 font-bold text-white">${manifest ? manifest.name : 'Unknown'}</td>
                <td class="px-6 py-4">
                    <span class="flex items-center gap-2 text-xs font-bold uppercase ${statusColor}">
                        <span class="size-2 rounded-full ${dotColor}"></span>
                        ${a.status}
                    </span>
                </td>
                <td class="px-6 py-4 text-right text-xs text-gray-400 font-mono">Block #${jobIdCounter}</td>
                <td class="px-6 py-4 text-right font-bold text-green-400">+${(Math.random() * 5).toFixed(2)}%</td>
                <td class="px-6 py-4 text-right">
                    <div class="flex justify-end gap-2 flex-wrap">
                        <button onclick="editAgent('${a.id}')" class="text-xs font-bold text-white bg-gray-600/50 px-2 py-1 rounded hover:bg-gray-500/50 flex items-center gap-1">
                            <span class="material-symbols-outlined text-[14px]">edit</span>Edit
                        </button>
                        <button onclick="showLogic('${a.manifestId}')" class="text-xs font-bold text-claw-blue bg-claw-blue/10 px-2 py-1 rounded hover:bg-claw-blue/20">Logic</button>
                        <button onclick="showAnalytics('${a.manifestId}')" class="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded hover:bg-primary/20">Chart</button>
                        <button onclick="toggleAgentStatus('${a.id}')" class="text-xs font-bold text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded hover:bg-yellow-500/20 flex items-center gap-1">
                            <span class="material-symbols-outlined text-[14px]">${pauseIcon}</span>${pauseLabel}
                        </button>
                        <button onclick="stopAgent('${a.id}')" class="text-xs font-bold text-red-400 bg-red-500/10 px-2 py-1 rounded hover:bg-red-500/20 flex items-center gap-1">
                            <span class="material-symbols-outlined text-[14px]">stop</span>Stop
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    // Update Counters
    const runningCount = activeAgents.filter(a => a.status === 'Running').length;
    document.getElementById('activeJobsCount').innerText = runningCount;
    document.getElementById('myAgentsCount').innerText = activeAgents.length;
}

// --- Interaction Logic ---
let pendingManifestId = null;

// Show deploy modal instead of immediately deploying
window.deployAgent = (manifestId) => {
    pendingManifestId = manifestId;
    const manifest = AGENT_MANIFESTS.find(m => m.id === manifestId);

    // Update modal content
    document.getElementById('deployModalTitle').innerText = `Deploy ${manifest.name}`;
    document.getElementById('deployModalDesc').innerText = manifest.description;

    // Reset input
    document.getElementById('deployAmountInput').value = "0.001";

    // Check if it's the Agent Trader
    if (manifestId === 'strat-agent-trader') {
        window.openModal('deployTraderModal');
        return;
    }

    // Show modal
    window.openModal('deployModal');
}

// Confirm Agent Trader Deployment
window.confirmDeployTrader = async () => {
    const initialCapital = document.getElementById('traderInitialCapital').value;
    const risk = document.querySelector('input[name="traderRisk"]:checked').value;
    const stopLoss = document.getElementById('traderStopLoss').value;
    const maxDailyLoss = document.getElementById('traderMaxDailyLoss').value;
    const takeProfit = document.getElementById('traderTakeProfit').value;

    if (!initialCapital || initialCapital <= 0) {
        showToast("Invalid Initial Capital", "error");
        return;
    }

    // Close modal
    window.closeModal('deployTraderModal');

    // Simulate Wallet Check
    if (window.connectBaseWallet && typeof window.ethereum !== 'undefined') {
        if (!window.isBaseConnected || !window.isBaseConnected()) {
            const connected = await window.connectBaseWallet();
            if (!connected) return;
        }
    }

    const manifestId = 'strat-agent-trader';
    const newAgent = {
        id: `trader-${Math.floor(Math.random() * 9000) + 1000}`,
        manifestId: manifestId,
        status: 'Running',
        type: 'trader',
        config: {
            initialCapital: parseFloat(initialCapital),
            currentCapital: parseFloat(initialCapital),
            risk: risk,
            stopLossPct: parseFloat(stopLoss),
            maxDailyLoss: parseFloat(maxDailyLoss),
            takeProfit: parseFloat(takeProfit),
            dailyPnL: 0,
            openPosition: null
        },
        amount: initialCapital, // for table display compatibility
        frequency: 'Continuous',
        logs: []
    };

    activeAgents.push(newAgent);
    saveAgentsToStorage();

    // Start Trader Loop
    startTraderLoop(newAgent);

    const mineTab = document.getElementById('tabMyAgents');
    if (mineTab) mineTab.click();

    renderMyAgents();
    logConsole(`[System] 🤖 Agent Trader Activated! Risk: ${risk} | Cap: ${initialCapital} ETH`, 'log-axon');
    showToast('Agent Trader Deployed Successfully', 'success');
}

// Confirm deployment with user-specified amount
window.confirmDeploy = async () => {
    const amount = document.getElementById('deployAmountInput').value;
    const frequency = document.getElementById('deployFrequencySelect').value;

    if (!amount || parseFloat(amount) < 0.0001) {
        alert("Please enter a valid amount (min 0.0001 ETH)");
        return;
    }

    // Close modal
    window.closeModal('deployModal');

    // Check if wallet is connected
    if (window.connectBaseWallet && typeof window.ethereum !== 'undefined') {
        if (!window.isBaseConnected || !window.isBaseConnected()) {
            logConsole(`[System] Wallet connection required. Connecting...`, 'log-axon');
            const connected = await window.connectBaseWallet();
            if (!connected) {
                logConsole(`[Error] Wallet connection failed. Cannot deploy.`, 'log-claw');
                return;
            }
        }
    } else if (typeof window.ethereum === 'undefined') {
        alert("MetaMask or Rabby wallet required to deploy agents on Base Network!");
        return;
    }

    const manifestId = pendingManifestId;
    const newAgent = {
        id: `agent-${Math.floor(Math.random() * 9000) + 1000}`,
        manifestId: manifestId,
        status: 'Running',
        amount: amount,
        frequency: frequency,
        logs: []
    };

    activeAgents.push(newAgent);
    saveAgentsToStorage(); // Persist to localStorage

    // Start scheduled execution if not "once"
    if (frequency !== 'once') {
        startScheduledExecution(newAgent);
    }

    // Switch to status tab
    const mineTab = document.getElementById('tabMyAgents');
    if (mineTab) mineTab.click();

    renderMyAgents();
    logConsole(`[System] ✅ Agent Deployed: ${newAgent.id} | Amount: ${amount} ETH | Freq: ${frequency}`, 'log-axon');

    // Trigger real job based on strategy with user amount
    setTimeout(() => {
        triggerRealJobWithAmount(newAgent.id, manifestId, amount);
    }, 1500);
}

// Initialize confirm button listener
document.addEventListener('DOMContentLoaded', () => {
    const confirmBtn = document.getElementById('confirmDeployBtn');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', confirmDeploy);
    }
});

// Modal Logics
window.showLogic = (manifestId) => {
    const manifest = AGENT_MANIFESTS.find(m => m.id === manifestId);
    const container = document.getElementById('logicModalContent');

    container.innerHTML = `
        <div class="relative pl-8 border-l-2 border-dashed border-gray-700 space-y-8">
            ${manifest.logic.map((step, idx) => `
                <div class="relative">
                    <div class="absolute -left-[39px] top-0 size-5 rounded-full ${step.type === 'trigger' ? 'bg-primary' : step.type === 'check' ? 'bg-claw-blue' : 'bg-green-500'} border-4 border-background-dark"></div>
                    <div class="bg-black/40 p-4 rounded-lg border border-border-dark">
                        <div class="text-xs font-bold uppercase ${step.type === 'trigger' ? 'text-primary' : step.type === 'check' ? 'text-claw-blue' : 'text-green-400'} mb-1">${step.type}</div>
                        <h4 class="text-white font-bold">${step.name}</h4>
                        <p class="text-gray-400 text-sm">${step.desc}</p>
                    </div>
                </div>
            `).join('')}
        </div>
    `;

    window.openModal('logicModal');
}

window.showAnalytics = (manifestId) => {
    const manifest = AGENT_MANIFESTS.find(m => m.id === manifestId);
    const ctx = document.getElementById('analyticsChart').getContext('2d');

    if (analyticsChartInstance) analyticsChartInstance.destroy(); // Cleanup previous chart

    analyticsChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
            datasets: [{
                label: 'Portfolio Value (USDT)',
                data: manifest.chartData,
                borderColor: '#c7ff2e',
                backgroundColor: 'rgba(199, 255, 46, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { grid: { color: '#2d3617' } },
                x: { grid: { display: false } }
            }
        }
    });

    window.openModal('analyticsModal');
}

// --- Real Execution Engine ---
function startEventSimulation() {
    // Only run simulation for demo purposes if no wallet connected
    setInterval(() => {
        if (activeAgents.length > 0 && Math.random() > 0.8) {
            const randomAgent = activeAgents[Math.floor(Math.random() * activeAgents.length)];
            // Only show log updates, don't execute real tx automatically
            showAgentActivity(randomAgent.id, randomAgent.manifestId);
        }
    }, 8000); // Check every 8s
}

// Show activity in console without executing transactions
function showAgentActivity(agentId, stratId) {
    const jobId = `job-${jobIdCounter++}`;

    logConsole(`[Base] 📡 Monitoring: Block #${jobIdCounter}`, 'log-axon');

    setTimeout(() => {
        if (stratId.includes('dca')) {
            logConsole(`[Agent] ⏰ DCA Timer: Next execution in 23h 45m`, 'log-claw');
        } else if (stratId.includes('arb')) {
            logConsole(`[Agent] 🔍 Scanning USDC/USDbC spread...`, 'log-claw');
            if (window.checkArbitrage) {
                window.checkArbitrage();
            }
        } else {
            logConsole(`[Agent] 📊 Checking yield opportunities...`, 'log-claw');
        }
    }, 1000);
}

// Execute REAL transactions when user deploys an agent
async function triggerRealJob(agentId, stratId, amount = "0.001") {
    const jobId = `job-${jobIdCounter++}`;

    logConsole(`[Base] 🚀 Executing Real Job: ${jobId}`, 'log-axon');
    logConsole(`[Agent] Target: ${agentId} | Amount: ${amount} ETH`, 'log-axon');

    try {
        if (stratId.includes('dca')) {
            // DCA Strategy: Execute ETH -> USDC swap
            logConsole(`[OpenClaw] 📋 DCA Strategy: Swapping ${amount} ETH -> USDC`, 'log-claw');
            if (window.executeRealStrategy) {
                await window.executeRealStrategy(amount);
            }
        } else if (stratId.includes('arb')) {
            // Arbitrage Strategy: Check for opportunities
            logConsole(`[OpenClaw] 🔍 Scanning for arbitrage opportunities...`, 'log-claw');
            if (window.checkArbitrage) {
                const result = await window.checkArbitrage();
                if (result && result.profit > 0.5) {
                    logConsole(`[OpenClaw] 💰 Profitable arb found! Consider executing manually.`, 'log-claw');
                }
            }
        } else if (stratId.includes('yield')) {
            // Yield Strategy: Wrap ETH as first step
            logConsole(`[OpenClaw] 📋 Yield Strategy: Wrapping ${amount} ETH to WETH`, 'log-claw');
            if (window.executeWrapETH) {
                await window.executeWrapETH(amount);
            }
        }
    } catch (e) {
        logConsole(`[Error] Job execution failed: ${e.message}`, 'log-claw');
    }
}

// Alias for backward compatibility
async function triggerRealJobWithAmount(agentId, stratId, amount) {
    await triggerRealJob(agentId, stratId, amount);
}

// Legacy simulation function (kept for backwards compatibility)
function triggerOpenClawJob(agentId, stratId) {
    triggerRealJob(agentId, stratId);
}

function logConsole(msg, styleClass) {
    const consoleDiv = document.getElementById('liveConsoleLog');
    if (!consoleDiv) return;

    const entry = document.createElement('div');
    entry.className = `log-entry ${styleClass}`;
    entry.innerHTML = `<span class="opacity-50 mr-2">[${new Date().toLocaleTimeString()}]</span> ${msg}`;

    consoleDiv.appendChild(entry);
    consoleDiv.scrollTop = consoleDiv.scrollHeight;

    // Keep only last 50 log entries
    while (consoleDiv.children.length > 50) {
        consoleDiv.removeChild(consoleDiv.firstChild);
    }
}
