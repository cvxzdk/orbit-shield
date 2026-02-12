<script>
    import { onMount } from 'svelte';
    import Scene3D from '$lib/components/Scene3D.svelte';
    import ControlPanel from '$lib/components/ControlPanel.svelte';
    import StatsOverlay from '$lib/components/StatsOverlay.svelte';
    import ResultNotification from '$lib/components/ResultNotification.svelte';
    import { satellites } from '$lib/utils/satelliteStore';
    import { fetchStarlinkTLEs } from '$lib/utils/tleParser';
    import { checkInitialCollisionRisks } from '$lib/utils/collisionDetector';

    let sceneComponent;
    let controlPanelComponent;
    let loading = true;
    let error = null;
    let retryCount = 0;
    const MAX_RETRIES = 3;

    onMount(async () => {
        await loadSatellites();
    });

    async function loadSatellites() {
        try {
            loading = true;
            error = null;
            
            const sats = await fetchStarlinkTLEs();
            
            if (sats.length === 0) {
                throw new Error('No satellites loaded');
            }
            
            const satsWithRisk = checkInitialCollisionRisks(sats);
            satellites.set(satsWithRisk);

            if (controlPanelComponent && sceneComponent) {
                controlPanelComponent.setSceneRef(sceneComponent);
            }
            
            loading = false;
        } catch (err) {
            console.error('Failed to load satellites:', err);
            error = err.message;
            loading = false;
            
            if (retryCount < MAX_RETRIES) {
                retryCount++;
                setTimeout(() => loadSatellites(), 2000 * retryCount);
            }
        }
    }
</script>

<svelte:head>
    <title>Satellite Collision Detector</title>
</svelte:head>

{#if loading}
    <div class="loading-overlay">
        <div class="loading-content">
            <div class="spinner"></div>
            <p class="loading-text">Loading satellite data{retryCount > 0 ? ` (Retry ${retryCount}/${MAX_RETRIES})` : ''}...</p>
        </div>
    </div>
{:else if error}
    <div class="error-overlay">
        <div class="error-content">
            <div class="error-icon">⚠️</div>
            <h2>Failed to Load Satellites</h2>
            <p>{error}</p>
            <button class="retry-button" on:click={() => { retryCount = 0; loadSatellites(); }}>
                Retry
            </button>
        </div>
    </div>
{:else}
    <div class="app-container">
        <div class="scene-wrapper">
            <Scene3D bind:this={sceneComponent} />
            <StatsOverlay />
        </div>
        
        <div class="panel-wrapper">
            <ControlPanel bind:this={controlPanelComponent} />
        </div>
    </div>

    <ResultNotification />
{/if}

<style>
    :global(body) {
        margin: 0;
        padding: 0;
        overflow: hidden;
        background: linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    }

    .app-container {
        display: grid;
        grid-template-columns: 1fr 380px;
        height: 100vh;
        width: 100vw;
    }

    .scene-wrapper {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
    }

    .panel-wrapper {
        height: 100%;
        overflow: hidden;
    }

    .loading-overlay,
    .error-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%);
        z-index: 9999;
    }

    .loading-content,
    .error-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 40px;
    }

    .spinner {
        width: 50px;
        height: 50px;
        border: 4px solid rgba(255, 255, 255, 0.1);
        border-top-color: #6496ff;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 20px;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    .loading-text {
        color: rgba(255, 255, 255, 0.7);
        font-size: 16px;
        margin: 0;
    }

    .error-content {
        text-align: center;
        max-width: 500px;
    }

    .error-icon {
        font-size: 64px;
        margin-bottom: 20px;
    }

    .error-overlay h2 {
        margin: 0 0 10px 0;
        color: #ff4d4d;
        font-size: 24px;
    }

    .error-overlay p {
        color: rgba(255, 255, 255, 0.7);
        margin: 0 0 20px 0;
        font-size: 14px;
    }

    .retry-button {
        margin-top: 20px;
        padding: 12px 24px;
        background: #6496ff;
        border: none;
        border-radius: 8px;
        color: white;
        font-size: 16px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
    }

    .retry-button:hover {
        background: #5080e6;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(100, 150, 255, 0.3);
    }

    .retry-button:active {
        transform: translateY(0);
    }
</style>