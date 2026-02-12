<script>
    import { selectedSatellite, pinnedSatellites } from '../utils/satelliteStore';
    
    function close() {
        selectedSatellite.set(null);
    }
    
    function togglePin() {
        const isPinned = $pinnedSatellites.some(p => p.noradId === $selectedSatellite.noradId);
        if (isPinned) {
            pinnedSatellites.update(p => p.filter(s => s.noradId !== $selectedSatellite.noradId));
        } else {
            pinnedSatellites.update(p => [...p, $selectedSatellite]);
        }
    }
    
    $: isPinned = $selectedSatellite && $pinnedSatellites.some(p => p.noradId === $selectedSatellite.noradId);
</script>

{#if $selectedSatellite}
    <div class="info-panel">
        <div class="header">
            <h3>{$selectedSatellite.name}</h3>
            <button class="close" on:click={close}>✕</button>
        </div>
        
        <div class="content">
            <div class="row">
                <span class="label">NORAD ID:</span>
                <span class="value">{$selectedSatellite.noradId}</span>
            </div>
            <div class="row">
                <span class="label">Altitude:</span>
                <span class="value">{$selectedSatellite.altitude.toFixed(2)} km</span>
            </div>
            <div class="row">
                <span class="label">Inclination:</span>
                <span class="value">{$selectedSatellite.inclination.toFixed(2)}°</span>
            </div>
            <div class="row">
                <span class="label">Period:</span>
                <span class="value">{$selectedSatellite.period.toFixed(2)} min</span>
            </div>
            <div class="row">
                <span class="label">Eccentricity:</span>
                <span class="value">{$selectedSatellite.eccentricity.toFixed(6)}</span>
            </div>
            <div class="row">
                <span class="label">Launch:</span>
                <span class="value">{$selectedSatellite.launchDate || 'Unknown'}</span>
            </div>
        </div>
        
        <button class="pin-btn" class:pinned={isPinned} on:click={togglePin}>
            {isPinned ? '📌 Unpin' : '📍 Pin Satellite'}
        </button>
    </div>
{/if}

<style>
    .info-panel {
        position: absolute;
        top: 80px;
        left: 20px;
        background: rgba(0, 0, 0, 0.9);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(100, 150, 255, 0.3);
        border-radius: 8px;
        padding: 15px;
        min-width: 280px;
        color: white;
        z-index: 200;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
    }
    
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
        padding-bottom: 10px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .header h3 {
        margin: 0;
        font-size: 14px;
        color: #6496ff;
        font-weight: bold;
    }
    
    .close {
        background: none;
        border: none;
        color: #888;
        cursor: pointer;
        font-size: 18px;
        padding: 0;
        width: 24px;
        height: 24px;
    }
    
    .close:hover {
        color: #fff;
    }
    
    .content {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-bottom: 15px;
    }
    
    .row {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
    }
    
    .label {
        color: #888;
    }
    
    .value {
        color: #fff;
        font-family: monospace;
    }
    
    .pin-btn {
        width: 100%;
        background: #333;
        border: 1px solid #555;
        color: white;
        padding: 8px;
        cursor: pointer;
        border-radius: 4px;
        font-size: 12px;
    }
    
    .pin-btn:hover {
        background: #444;
    }
    
    .pin-btn.pinned {
        background: #6496ff;
        border-color: #6496ff;
    }
</style>