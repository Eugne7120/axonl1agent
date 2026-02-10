
// agents-base.js - Real Base Network Integration (Production Ready)

// --- Constants ---
const BASE_CHAIN_ID = 8453; // Base Mainnet
const BASE_RPC_URL = "https://mainnet.base.org";

// Base Token Addresses
const TOKENS = {
    WETH: "0x4200000000000000000000000000000000000006",
    USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    USDbC: "0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA",
    cbETH: "0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22"
};

// Aerodrome (Main DEX on Base)
const AERODROME_ROUTER = "0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43";
const AERODROME_ROUTER_ABI = [
    "function swapExactETHForTokens(uint amountOutMin, (address from, address to, bool stable)[] calldata routes, address to, uint deadline) external payable returns (uint[] memory amounts)",
    "function getAmountsOut(uint amountIn, (address from, address to, bool stable)[] calldata routes) external view returns (uint[] memory amounts)"
];

// ERC20 ABI
const ERC20_ABI = [
    "function balanceOf(address owner) view returns (uint256)",
    "function decimals() view returns (uint8)",
    "function symbol() view returns (string)",
    "function approve(address spender, uint256 amount) returns (bool)"
];

// --- State ---
let provider, signer, userAddress;
let isConnected = false;
let publicProvider;

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initWalletButton();
    initPublicProvider();
    fetchBaseData();
});

function initPublicProvider() {
    publicProvider = new ethers.JsonRpcProvider(BASE_RPC_URL);
}

function initWalletButton() {
    const btn = document.getElementById('connectWalletBtn');
    if (btn) {
        btn.addEventListener('click', connectWallet);
    }
}

// --- Wallet Logic ---
async function connectWallet() {
    if (typeof window.ethereum === 'undefined') {
        alert("Please install MetaMask or Rabby Wallet to use this feature!");
        return false;
    }

    try {
        provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        userAddress = accounts[0];
        signer = await provider.getSigner();

        // Check Network
        const network = await provider.getNetwork();
        if (Number(network.chainId) !== BASE_CHAIN_ID) {
            const switched = await switchNetwork();
            if (!switched) return false;
        }

        isConnected = true;
        updateUIConnected();
        logConsole(`[Base] ✅ Wallet Connected: ${userAddress.substring(0, 6)}...${userAddress.substring(38)}`, 'log-axon');

        // Fetch balances
        await fetchUserBalances();
        return true;

    } catch (error) {
        console.error(error);
        logConsole(`[Error] Connection Failed: ${error.message}`, 'log-claw');
        return false;
    }
}

async function switchNetwork() {
    try {
        await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x2105' }], // 8453 in hex
        });
        return true;
    } catch (switchError) {
        if (switchError.code === 4902) {
            // Add Base Network
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [{
                        chainId: '0x2105',
                        chainName: 'Base',
                        nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                        rpcUrls: ['https://mainnet.base.org'],
                        blockExplorerUrls: ['https://basescan.org']
                    }]
                });
                return true;
            } catch (addError) {
                logConsole(`[Error] Failed to add Base Network`, 'log-claw');
                return false;
            }
        }
        return false;
    }
}

function updateUIConnected() {
    const btn = document.getElementById('connectWalletBtn');
    const textEl = document.getElementById('walletBtnText');
    if (textEl) {
        textEl.innerText = `${userAddress.substring(0, 6)}...${userAddress.substring(38)}`;
    }
    btn.classList.add('bg-green-500');
    btn.classList.remove('bg-primary');
}

// --- Real Data Fetching ---
async function fetchBaseData() {
    try {
        const blockNumber = await publicProvider.getBlockNumber();
        const feeData = await publicProvider.getFeeData();
        const gasPriceGwei = ethers.formatUnits(feeData.gasPrice, 'gwei');

        console.log(`[Base] Block: ${blockNumber} | Gas: ${parseFloat(gasPriceGwei).toFixed(2)} Gwei`);

        // Update Gateway Status
        const statusElements = document.querySelectorAll('.font-mono.text-xs .flex.justify-between');
        if (statusElements.length > 0) {
            const latencySpan = statusElements[0].querySelector('span:last-child');
            if (latencySpan) latencySpan.innerText = `${parseFloat(gasPriceGwei).toFixed(2)} Gwei`;
        }

        // Update Active Jobs Count
        const activeJobsEl = document.getElementById('activeJobsCount');
        if (activeJobsEl) activeJobsEl.innerText = blockNumber.toString().slice(-3);

    } catch (e) {
        console.error("Error fetching Base data", e);
    }
}

async function fetchUserBalances() {
    if (!isConnected) return;

    try {
        const ethBalance = await provider.getBalance(userAddress);
        const ethFormatted = parseFloat(ethers.formatEther(ethBalance)).toFixed(4);
        logConsole(`[Base] ETH Balance: ${ethFormatted} ETH`, 'log-axon');

        // Update ETH display in UI
        const ethDisplay = document.getElementById('ethBalanceDisplay');
        const ethMobile = document.getElementById('ethBalanceMobile');
        if (ethDisplay) ethDisplay.innerText = ethFormatted;
        if (ethMobile) ethMobile.innerText = ethFormatted;

        // Fetch USDC Balance
        const usdcContract = new ethers.Contract(TOKENS.USDC, ERC20_ABI, publicProvider);
        const usdcBalance = await usdcContract.balanceOf(userAddress);
        const usdcDecimals = await usdcContract.decimals();
        const usdcFormatted = parseFloat(ethers.formatUnits(usdcBalance, usdcDecimals)).toFixed(2);
        logConsole(`[Base] USDC Balance: ${usdcFormatted} USDC`, 'log-axon');

        // Update USDC display in UI
        const usdcDisplay = document.getElementById('usdcBalanceDisplay');
        const usdcMobile = document.getElementById('usdcBalanceMobile');
        if (usdcDisplay) usdcDisplay.innerText = usdcFormatted;
        if (usdcMobile) usdcMobile.innerText = usdcFormatted;

        // Show balance display panel
        const balancePanel = document.getElementById('balanceDisplay');
        if (balancePanel) balancePanel.classList.remove('hidden');

    } catch (e) {
        console.error("Error fetching balances", e);
    }
}

// --- Real Transaction Builders ---

// Strategy 1: ETH DCA - Swap ETH for USDC
async function executeETHtoUSDCSwap(ethAmount = "0.001") {
    if (!isConnected) {
        const connected = await connectWallet();
        if (!connected) return;
    }

    try {
        logConsole(`[OpenClaw] 🟢 Initiating ETH -> USDC Swap on Aerodrome...`, 'log-claw');

        const router = new ethers.Contract(AERODROME_ROUTER, AERODROME_ROUTER_ABI, signer);
        const amountIn = ethers.parseEther(ethAmount);

        // Define route: WETH -> USDC (stable = false for volatile pair)
        const routes = [{ from: TOKENS.WETH, to: TOKENS.USDC, stable: false }];

        // Get quote first
        logConsole(`[OpenClaw] 🧠 Fetching quote from Aerodrome...`, 'log-claw');
        const amounts = await router.getAmountsOut(amountIn, routes);
        const expectedOut = amounts[amounts.length - 1];
        const minOut = expectedOut * 95n / 100n; // 5% slippage tolerance

        const expectedUSDC = parseFloat(ethers.formatUnits(expectedOut, 6)).toFixed(2);
        logConsole(`[OpenClaw] 📊 Expected: ${expectedUSDC} USDC (5% slippage)`, 'log-claw');

        // Execute swap
        logConsole(`[OpenClaw] 📋 Requesting wallet signature...`, 'log-claw');
        const deadline = Math.floor(Date.now() / 1000) + 300; // 5 minutes

        const tx = await router.swapExactETHForTokens(
            minOut,
            routes,
            userAddress,
            deadline,
            { value: amountIn }
        );

        logConsole(`[Base] 🚀 Tx Sent: ${tx.hash}`, 'log-tx');
        logConsole(`[Base] ⏳ Waiting for confirmation...`, 'log-axon');

        const receipt = await tx.wait();
        logConsole(`[Base] ✅ Swap Confirmed! Block: ${receipt.blockNumber}`, 'log-axon');

        // Refresh balances
        await fetchUserBalances();

        return receipt;

    } catch (e) {
        console.error(e);
        logConsole(`[Error] Swap Failed: ${e.reason || e.message}`, 'log-claw');
        return null;
    }
}

// Strategy 2: Wrap/Unwrap ETH
async function executeWrapETH(amount = "0.001") {
    if (!isConnected) {
        const connected = await connectWallet();
        if (!connected) return;
    }

    try {
        logConsole(`[OpenClaw] 🟢 Wrapping ${amount} ETH to WETH...`, 'log-claw');

        const tx = {
            to: TOKENS.WETH,
            value: ethers.parseEther(amount),
            data: "0xd0e30db0" // deposit() function selector
        };

        logConsole(`[OpenClaw] 📋 Requesting wallet signature...`, 'log-claw');

        const txResponse = await signer.sendTransaction(tx);
        logConsole(`[Base] 🚀 Tx Sent: ${txResponse.hash}`, 'log-tx');

        const receipt = await txResponse.wait();
        logConsole(`[Base] ✅ Wrap Complete! Block: ${receipt.blockNumber}`, 'log-axon');

        await fetchUserBalances();
        return receipt;

    } catch (e) {
        logConsole(`[Error] ${e.reason || e.message}`, 'log-claw');
        return null;
    }
}

// Strategy 3: Stablecoin Arbitrage Check (Read-Only)
async function checkStablecoinArbitrage() {
    try {
        logConsole(`[OpenClaw] 🔍 Scanning USDC/USDbC arbitrage...`, 'log-claw');

        const router = new ethers.Contract(AERODROME_ROUTER, AERODROME_ROUTER_ABI, publicProvider);
        const testAmount = ethers.parseUnits("100", 6); // 100 USDC

        // Route 1: USDC -> USDbC (stable)
        const route1 = [{ from: TOKENS.USDC, to: TOKENS.USDbC, stable: true }];
        // Route 2: USDbC -> USDC (stable)
        const route2 = [{ from: TOKENS.USDbC, to: TOKENS.USDC, stable: true }];

        const out1 = await router.getAmountsOut(testAmount, route1);
        const out2 = await router.getAmountsOut(out1[1], route2);

        const finalAmount = parseFloat(ethers.formatUnits(out2[1], 6));
        const profit = finalAmount - 100;
        const profitPct = ((profit / 100) * 100).toFixed(4);

        if (profit > 0) {
            logConsole(`[OpenClaw] 💰 Arb Opportunity: +${profitPct}% profit!`, 'log-claw');
        } else {
            logConsole(`[OpenClaw] ❌ No profitable arb: ${profitPct}%`, 'log-claw');
        }

        return { profit, profitPct };

    } catch (e) {
        logConsole(`[Error] Arb Check Failed: ${e.message}`, 'log-claw');
        return null;
    }
}

// --- Expose to Window for Buttons ---
window.executeRealStrategy = executeETHtoUSDCSwap;
window.executeWrapETH = executeWrapETH;
window.checkArbitrage = checkStablecoinArbitrage;
window.connectBaseWallet = connectWallet;
window.fetchUserBalances = fetchUserBalances;
window.isBaseConnected = () => isConnected;
