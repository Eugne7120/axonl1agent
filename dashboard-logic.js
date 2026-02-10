/**
 * Dashboard Logic with Charts & Animations
 * Provides real-time data visualization and counting animations
 */

class DashboardEngine {
    constructor() {
        // Dashboard data
        this.data = {
            tvl: 45200000,
            tps: 845,
            validators: 62,
            volume24h: 8400000,
            blockHeight: 1204567
        };

        // User portfolio
        this.portfolio = [];
        this.walletConnected = false;

        // Charts
        this.charts = {};

        // Update intervals
        this.updateIntervals = [];

        // Historical data for charts
        this.tpsHistory = [];
        this.volumeHistory = [];
        this.timeLabels = [];

        // Initialize historical data
        this.initializeHistoricalData();
    }

    // ============================================
    // INITIALIZATION
    // ============================================

    initializeHistoricalData() {
        const now = new Date();

        // Generate 60 data points (last hour)
        for (let i = 59; i >= 0; i--) {
            const time = new Date(now - i * 60000); // Every minute
            this.timeLabels.push(this.formatTime(time));
            this.tpsHistory.push(this.randomInRange(400, 1000));
            this.volumeHistory.push(this.randomInRange(100000, 500000));
        }
    }

    formatTime(date) {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    }

    // ============================================
    // ANIMATED COUNTERS
    // ============================================

    animateCounter(element, start, end, duration = 2000, prefix = '', suffix = '') {
        const range = end - start;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = start + (range * easeOut);

            // Format number
            let displayValue;
            if (end >= 1000000) {
                displayValue = prefix + (current / 1000000).toFixed(1) + 'M' + suffix;
            } else if (end >= 1000) {
                displayValue = prefix + (current / 1000).toFixed(1) + 'K' + suffix;
            } else {
                displayValue = prefix + Math.floor(current).toLocaleString() + suffix;
            }

            element.textContent = displayValue;

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    updateCounters() {
        // TVL Counter
        const tvlEl = document.getElementById('tvlCounter');
        if (tvlEl) {
            this.animateCounter(tvlEl, 0, this.data.tvl, 2000, '$');
        }

        // TPS Counter
        const tpsEl = document.getElementById('tpsCounter');
        if (tpsEl) {
            this.animateCounter(tpsEl, 0, this.data.tps, 1500);
        }

        // Validators Counter
        const validatorsEl = document.getElementById('validatorsCounter');
        if (validatorsEl) {
            this.animateCounter(validatorsEl, 0, this.data.validators, 1800);
        }

        // Volume Counter
        const volumeEl = document.getElementById('volumeCounter');
        if (volumeEl) {
            this.animateCounter(volumeEl, 0, this.data.volume24h, 2200, '$');
        }
    }

    // ============================================
    // CHARTS INITIALIZATION
    // ============================================

    initializeCharts() {
        // TPS Chart
        const tpsCtx = document.getElementById('tpsChart');
        if (tpsCtx) {
            this.charts.tps = new Chart(tpsCtx, {
                type: 'line',
                data: {
                    labels: this.timeLabels,
                    datasets: [{
                        label: 'Transactions per Second',
                        data: this.tpsHistory,
                        borderColor: '#c7ff2e',
                        backgroundColor: 'rgba(199, 255, 46, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHoverRadius: 6,
                        pointHoverBackgroundColor: '#c7ff2e',
                        pointHoverBorderColor: '#fff',
                        pointHoverBorderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                            backgroundColor: 'rgba(22, 26, 13, 0.95)',
                            borderColor: '#c7ff2e',
                            borderWidth: 1,
                            titleColor: '#c7ff2e',
                            bodyColor: '#fff',
                            padding: 12,
                            cornerRadius: 8
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                color: 'rgba(45, 54, 23, 0.3)',
                                drawBorder: false
                            },
                            ticks: {
                                color: '#bdce8d',
                                maxTicksLimit: 12
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(45, 54, 23, 0.3)',
                                drawBorder: false
                            },
                            ticks: {
                                color: '#bdce8d',
                                callback: function (value) {
                                    return value + ' TPS';
                                }
                            },
                            beginAtZero: true,
                            max: 1200
                        }
                    },
                    interaction: {
                        mode: 'nearest',
                        axis: 'x',
                        intersect: false
                    }
                }
            });
        }

        // Volume Chart (Bar)
        const volumeCtx = document.getElementById('volumeChart');
        if (volumeCtx) {
            this.charts.volume = new Chart(volumeCtx, {
                type: 'bar',
                data: {
                    labels: this.timeLabels,
                    datasets: [{
                        label: 'Trading Volume ($)',
                        data: this.volumeHistory,
                        backgroundColor: 'rgba(199, 255, 46, 0.6)',
                        borderColor: '#c7ff2e',
                        borderWidth: 1,
                        borderRadius: 4,
                        hoverBackgroundColor: 'rgba(199, 255, 46, 0.8)'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            mode: 'index',
                            intersect: false,
                            backgroundColor: 'rgba(22, 26, 13, 0.95)',
                            borderColor: '#c7ff2e',
                            borderWidth: 1,
                            titleColor: '#c7ff2e',
                            bodyColor: '#fff',
                            padding: 12,
                            cornerRadius: 8,
                            callbacks: {
                                label: function (context) {
                                    return '$' + context.parsed.y.toLocaleString();
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                display: false,
                                drawBorder: false
                            },
                            ticks: {
                                color: '#bdce8d',
                                maxTicksLimit: 12
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(45, 54, 23, 0.3)',
                                drawBorder: false
                            },
                            ticks: {
                                color: '#bdce8d',
                                callback: function (value) {
                                    return '$' + (value / 1000).toFixed(0) + 'K';
                                }
                            },
                            beginAtZero: true
                        }
                    }
                }
            });
        }
    }

    // ============================================
    // LIVE DATA UPDATES
    // ============================================

    startLiveUpdates() {
        // Update TPS every 3 seconds
        const tpsInterval = setInterval(() => {
            // Random TPS fluctuation
            this.data.tps = this.randomInRange(400, 1100);

            // Update counter with animation
            const tpsEl = document.getElementById('tpsCounter');
            if (tpsEl) {
                const currentVal = parseInt(tpsEl.textContent) || 0;
                this.animateCounter(tpsEl, currentVal, this.data.tps, 500);
            }

            // Update chart
            if (this.charts.tps) {
                this.tpsHistory.shift();
                this.tpsHistory.push(this.data.tps);
                this.timeLabels.shift();
                this.timeLabels.push(this.formatTime(new Date()));

                this.charts.tps.data.labels = this.timeLabels;
                this.charts.tps.data.datasets[0].data = this.tpsHistory;
                this.charts.tps.update('none'); // Update without animation for smooth transition
            }
        }, 3000);

        // Update Volume every 10 seconds
        const volumeInterval = setInterval(() => {
            const newVolume = this.randomInRange(100000, 500000);

            if (this.charts.volume) {
                this.volumeHistory.shift();
                this.volumeHistory.push(newVolume);

                this.charts.volume.data.labels = this.timeLabels;
                this.charts.volume.data.datasets[0].data = this.volumeHistory;
                this.charts.volume.update('none');
            }
        }, 10000);

        // Update Block Height
        const blockInterval = setInterval(() => {
            this.data.blockHeight++;
            const blockEl = document.getElementById('blockHeight');
            if (blockEl) {
                blockEl.textContent = this.data.blockHeight.toLocaleString();
                blockEl.classList.add('counter-update');
                setTimeout(() => blockEl.classList.remove('counter-update'), 300);
            }
        }, 2100); // ~2.1s block time

        this.updateIntervals.push(tpsInterval, volumeInterval, blockInterval);
    }

    stopLiveUpdates() {
        this.updateIntervals.forEach(interval => clearInterval(interval));
        this.updateIntervals = [];
    }

    // ============================================
    // PORTFOLIO
    // ============================================

    loadPortfolio() {
        if (!this.walletConnected) return;

        this.portfolio = [
            { token: 'AXN', amount: 25000, staked: 15000, value: 12387.50, change: 12.5, color: 'primary' },
            { token: 'USDC', amount: 5000, staked: 0, value: 5000, change: 0, color: 'blue-400' },
            { token: 'ETH', amount: 2.5, staked: 0, value: 5626.25, change: -3.2, color: 'purple-400' },
            { token: 'ATOM', amount: 500, staked: 250, value: 6175, change: 8.7, color: 'indigo-400' }
        ];

        this.renderPortfolio();
    }

    renderPortfolio() {
        const container = document.getElementById('portfolioList');
        if (!container) return;

        if (this.portfolio.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12 text-text-muted">
                    <span class="material-symbols-outlined text-6xl mb-4">account_balance_wallet</span>
                    <p>Connect wallet to view portfolio</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.portfolio.map(item => `
            <div class="flex items-center justify-between p-4 bg-surface-dark-lighter border border-border-dark rounded-xl hover:border-primary/30 transition-all group">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-full bg-${item.color}/20 flex items-center justify-center">
                        <span class="text-${item.color} font-bold">${item.token}</span>
                    </div>
                    <div>
                        <div class="text-white font-bold">${item.token}</div>
                        <div class="text-sm text-text-muted">${item.amount.toLocaleString()} ${item.staked > 0 ? `(${item.staked.toLocaleString()} staked)` : ''}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="text-white font-bold font-mono">$${item.value.toLocaleString()}</div>
                    <div class="text-sm ${item.change >= 0 ? 'text-emerald-400' : 'text-red-400'} flex items-center gap-1 justify-end">
                        <span class="material-symbols-outlined text-[14px]">${item.change >= 0 ? 'trending_up' : 'trending_down'}</span>
                        ${Math.abs(item.change)}%
                    </div>
                </div>
            </div>
        `).join('');
    }

    // ============================================
    // UTILITIES
    // ============================================

    randomInRange(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
}

// ============================================
// GLOBAL INSTANCE
// ============================================

window.Dashboard = new DashboardEngine();

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('📊 Dashboard Initialized');

    // Animate counters on load
    setTimeout(() => {
        Dashboard.updateCounters();
    }, 300);

    // Initialize charts
    setTimeout(() => {
        Dashboard.initializeCharts();
    }, 500);

    // Start live updates
    setTimeout(() => {
        Dashboard.startLiveUpdates();
    }, 1000);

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
            if (Dashboard.walletConnected) {
                Dashboard.walletConnected = false;
                Dashboard.portfolio = [];
                Dashboard.renderPortfolio();
                btnText.textContent = 'Connect Wallet';
                connectBtn.classList.remove('bg-emerald-500', 'hover:bg-emerald-600');
                connectBtn.classList.add('bg-primary', 'hover:bg-primary-hover');
            } else {
                Dashboard.walletConnected = true;
                const address = 'axon1' + Math.random().toString(36).substring(2, 15);
                btnText.textContent = address.substring(0, 10) + '...' + address.substring(address.length - 6);
                connectBtn.classList.remove('bg-primary', 'hover:bg-primary-hover');
                connectBtn.classList.add('bg-emerald-500', 'hover:bg-emerald-600');

                // Load portfolio
                Dashboard.loadPortfolio();
            }
        });
    }
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    Dashboard.stopLiveUpdates();
});

console.log('✅ Dashboard Logic loaded');
