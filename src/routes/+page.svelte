<script>
    import { onMount, onDestroy } from 'svelte';
    import Scene3D from '../lib/components/Scene3D.svelte';
    import MainPanel from '../lib/components/MainPanel.svelte';
    import { rawSatellites } from '../lib/utils/satelliteStore';
    import { fetchStarlinkTLEs } from '../lib/utils/tleParser';
    import { initKeyboardShortcuts } from '../lib/utils/keyboardShortcuts';
    import { stopMonitoring } from '../lib/utils/alertSystem';

    let loading = true;
    let error = null;
    let cleanupKeyboard = null;
    let loadingProgress = 0;

    onMount(async () => {
        try {
            loading = true;
            error = null;
            
            // Simulate loading progress
            const progressInterval = setInterval(() => {
                loadingProgress = Math.min(loadingProgress + Math.random() * 15, 90);
            }, 200);
            
            const data = await fetchStarlinkTLEs();
            rawSatellites.set(data);
            
            clearInterval(progressInterval);
            loadingProgress = 100;
            
            setTimeout(() => {
                cleanupKeyboard = initKeyboardShortcuts();
                loading = false;
            }, 300);
            
        } catch (e) {
            console.error("Failed to load satellites", e);
            error = e.message;
            loading = false;
        }
    });

    onDestroy(() => {
        if (cleanupKeyboard) cleanupKeyboard();
        stopMonitoring();
    });
</script>

<div class="app-container">
    {#if loading}
        <div class="loading-overlay">
            <div class="loading-content">
                <div class="logo-animation">
                    <svg class="orbit-icon" viewBox="0 0 100 100" fill="none" stroke="currentColor">
                        <circle cx="50" cy="50" r="15" stroke-width="2"/>
                        <ellipse cx="50" cy="50" rx="45" ry="18" stroke-width="1.5" transform="rotate(60 50 50)"/>
                        <ellipse cx="50" cy="50" rx="45" ry="18" stroke-width="1.5" transform="rotate(120 50 50)"/>
                        <circle cx="85" cy="35" r="4" fill="currentColor"/>
                    </svg>
                </div>
                <div class="loading-text">Initializing Orbital Network</div>
                <div class="loading-subtext">Loading satellite telemetry data...</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: {loadingProgress}%"></div>
                </div>
                <div class="progress-text">{Math.round(loadingProgress)}%</div>
            </div>
        </div>
    {:else if error}
        <div class="error-overlay">
            <div class="error-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
            </div>
            <div class="error-text">Connection Failed</div>
            <div class="error-detail">{error}</div>
            <button class="retry-btn" on:click={() => window.location.reload()}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                </svg>
                Retry Connection
            </button>
        </div>
    {/if}
    
    <Scene3D />
    <MainPanel />
</div>

<style>
    :global(*) {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
    }

    :global(body) { 
        margin: 0; 
        background: #02040a; 
        overflow: hidden; 
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
    }
    
    .app-container { 
        width: 100vw; 
        height: 100vh; 
        position: relative;
        background: radial-gradient(ellipse at bottom, #0a1628 0%, #02040a 100%);
    }
    
    /* Loading Overlay */
    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #0a0e1a 0%, #050810 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        animation: fadeIn 0.5s ease;
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    .loading-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 24px;
    }

    .logo-animation {
        width: 120px;
        height: 120px;
        position: relative;
    }

    .orbit-icon {
        width: 100%;
        height: 100%;
        color: #64a0ff;
        animation: orbit-pulse 3s ease-in-out infinite;
    }

    @keyframes orbit-pulse {
        0%, 100% { 
            transform: scale(1);
            filter: drop-shadow(0 0 20px rgba(100, 160, 255, 0.5));
        }
        50% { 
            transform: scale(1.05);
            filter: drop-shadow(0 0 40px rgba(100, 160, 255, 0.8));
        }
    }

    .loading-text {
        font-size: 24px;
        font-weight: 700;
        color: #ffffff;
        letter-spacing: 2px;
    }

    .loading-subtext {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.5);
    }

    .progress-bar {
        width: 280px;
        height: 4px;
        background: rgba(100, 150, 255, 0.15);
        border-radius: 2px;
        overflow: hidden;
        margin-top: 8px;
    }

    .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #4a90ff 0%, #00c6ff 100%);
        border-radius: 2px;
        transition: width 0.3s ease;
        box-shadow: 0 0 10px rgba(74, 144, 255, 0.5);
    }

    .progress-text {
        font-size: 12px;
        color: #64a0ff;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
    }
    
    /* Error Overlay */
    .error-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(135deg, #1a0a0a 0%, #0a0505 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        color: white;
        animation: shake 0.5s ease;
    }

    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    
    .error-icon {
        width: 80px;
        height: 80px;
        color: #ff4757;
        margin-bottom: 24px;
        animation: error-pulse 2s ease-in-out infinite;
    }

    @keyframes error-pulse {
        0%, 100% { 
            transform: scale(1);
            filter: drop-shadow(0 0 20px rgba(255, 71, 87, 0.5));
        }
        50% { 
            transform: scale(1.1);
            filter: drop-shadow(0 0 40px rgba(255, 71, 87, 0.8));
        }
    }
    
    .error-text {
        font-size: 28px;
        font-weight: 700;
        margin-bottom: 12px;
        color: #ffffff;
    }
    
    .error-detail {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.5);
        margin-bottom: 32px;
        max-width: 400px;
        text-align: center;
        line-height: 1.6;
    }
    
    .retry-btn {
        background: linear-gradient(135deg, #4a90ff 0%, #00c6ff 100%);
        border: none;
        color: white;
        padding: 14px 32px;
        border-radius: 12px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        gap: 10px;
        box-shadow: 0 4px 20px rgba(74, 144, 255, 0.4);
    }

    .retry-btn svg {
        width: 20px;
        height: 20px;
    }
    
    .retry-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 30px rgba(74, 144, 255, 0.6);
    }

    .retry-btn:active {
        transform: translateY(0);
    }
</style>