<script>
    import { onMount, onDestroy } from 'svelte';
    import Scene3D from '$lib/components/Scene3D.svelte';
    import FloatingControls from '$lib/components/FloatingControls.svelte';
    import VisualizationPanel from '$lib/components/panels/VisualizationPanel.svelte';
    import TimerPanel from '$lib/components/panels/TimerPanel.svelte';
    import SearchPanel from '$lib/components/panels/SearchPanel.svelte';
    import { rawSatellites } from '$lib/utils/satelliteStore';
    import { fetchStarlinkTLEs } from '$lib/utils/tleParser';
    import { stopMonitoring } from '$lib/utils/alertSystem';

    let loading = true;
    let error = null;
    let loadingProgress = 0;
    let isPanelOpen = false;

    onMount(async () => {
        try {
            loading = true;
            error = null;
            
            const progressInterval = setInterval(() => {
                loadingProgress = Math.min(loadingProgress + Math.random() * 15, 90);
            }, 200);
            
            const data = await fetchStarlinkTLEs();
            rawSatellites.set(data);
            
            clearInterval(progressInterval);
            loadingProgress = 100;
            
            setTimeout(() => {
                loading = false;
            }, 300);
            
        } catch (e) {
            console.error("Failed to load satellites", e);
            error = e.message;
            loading = false;
        }
    });

    onDestroy(() => {
        stopMonitoring();
    });
    
    function handlePanelStateChange(isOpen) {
        isPanelOpen = isOpen;
    }
</script>

<div class="monitor-page" class:panel-open={isPanelOpen}>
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
            <div class="error-icon">⚠️</div>
            <div class="error-text">Connection Failed</div>
            <div class="error-detail">{error}</div>
            <button class="retry-btn" on:click={() => window.location.reload()}>
                ↻ Retry Connection
            </button>
        </div>
    {/if}
    
    <Scene3D {isPanelOpen} />
    
    <FloatingControls onPanelStateChange={handlePanelStateChange}>
        <VisualizationPanel slot="visualization" />
        <TimerPanel slot="timer" />
        <SearchPanel slot="search" />
    </FloatingControls>
</div>

<style>
    .monitor-page {
        width: 100%;
        height: 100%;
        position: relative;
        background: radial-gradient(ellipse at bottom, #0a1628 0%, #02040a 100%);
    }
    
    .loading-overlay, .error-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #0a0e1a 0%, #050810 100%);
        z-index: 1000;
    }
    
    .loading-content, .error-overlay {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 24px;
    }
    
    .logo-animation {
        width: 120px;
        height: 120px;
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
    
    .error-icon {
        font-size: 80px;
        filter: drop-shadow(0 4px 12px rgba(255, 71, 87, 0.5));
    }
    
    .error-text {
        font-size: 28px;
        font-weight: 700;
        color: #ffffff;
    }
    
    .error-detail {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.5);
        max-width: 400px;
        text-align: center;
    }
    
    .retry-btn {
        padding: 14px 32px;
        background: linear-gradient(135deg, #4a90ff 0%, #00c6ff 100%);
        border: none;
        border-radius: 12px;
        color: white;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: all var(--transition-base);
        box-shadow: 0 4px 20px rgba(74, 144, 255, 0.4);
    }
    
    .retry-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 30px rgba(74, 144, 255, 0.6);
    }
</style>