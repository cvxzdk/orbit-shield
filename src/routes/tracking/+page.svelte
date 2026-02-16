<script>
    import { onMount } from 'svelte';
    import { rawSatellites, simulationTime, selectedSatellite, pinnedSatellites } from '$lib/utils/satelliteStore';
    import { propagate } from '$lib/utils/orbitalMath';
    
    let trackedSatellites = [];
    let searchQuery = '';
    let filteredResults = [];
    
    $: if (searchQuery) {
        filteredResults = $rawSatellites
            .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
            .slice(0, 20);
    } else {
        filteredResults = [];
    }
    
    $: {
        const toTrack = $pinnedSatellites.length > 0 ? $pinnedSatellites : 
                        $selectedSatellite ? [$selectedSatellite] : [];
        
        trackedSatellites = toTrack.map(sat => {
            const state = propagate(sat, $simulationTime);
            const r = Math.sqrt(state.position.x**2 + state.position.y**2 + state.position.z**2);
            const alt = r - 6371;
            const vel = Math.sqrt(state.velocity.x**2 + state.velocity.y**2 + state.velocity.z**2);
            
            return {
                ...sat,
                position: state.position,
                velocity: state.velocity,
                altitude: alt,
                speed: vel * 3600,
                lat: Math.asin(state.position.z / r) * 180 / Math.PI,
                lon: Math.atan2(state.position.y, state.position.x) * 180 / Math.PI
            };
        });
    }
    
    function addToTracking(sat) {
        pinnedSatellites.update(p => [...p, sat]);
        searchQuery = '';
    }
    
    function removeFromTracking(noradId) {
        pinnedSatellites.update(p => p.filter(s => s.noradId !== noradId));
    }
</script>

<div class="tracking-page">
    <div class="page-header">
        <h1 class="page-title gradient-text">Satellite Tracking</h1>
        <p class="page-subtitle">Real-time position and telemetry data</p>
    </div>
    
    <div class="tracking-container">
        <div class="search-section bg-glass">
            <h3>Add Satellite to Track</h3>
            <div class="search-box">
                <input 
                    type="text" 
                    placeholder="Search by name or NORAD ID..." 
                    bind:value={searchQuery}
                />
                {#if filteredResults.length > 0}
                    <div class="search-results">
                        {#each filteredResults as result}
                            <button 
                                class="search-result-item"
                                on:click={() => addToTracking(result)}
                            >
                                <span class="result-name">{result.name}</span>
                                <span class="result-id">{result.noradId}</span>
                            </button>
                        {/each}
                    </div>
                {/if}
            </div>
        </div>
        
        <div class="tracked-list">
            {#if trackedSatellites.length === 0}
                <div class="empty-state">
                    <div class="empty-icon">🛰️</div>
                    <div class="empty-text">No satellites tracked</div>
                    <div class="empty-hint">Search and add satellites to track their position</div>
                </div>
            {:else}
                {#each trackedSatellites as sat}
                    <div class="tracking-card bg-glass">
                        <div class="card-header">
                            <div class="sat-title">
                                <span class="sat-name">{sat.name}</span>
                                <span class="sat-id">NORAD {sat.noradId}</span>
                            </div>
                            <button 
                                class="remove-btn"
                                on:click={() => removeFromTracking(sat.noradId)}
                            >×</button>
                        </div>
                        
                        <div class="telemetry-grid">
                            <div class="telemetry-item">
                                <div class="telemetry-label">Altitude</div>
                                <div class="telemetry-value">{sat.altitude.toFixed(2)} km</div>
                            </div>
                            
                            <div class="telemetry-item">
                                <div class="telemetry-label">Speed</div>
                                <div class="telemetry-value">{sat.speed.toFixed(2)} km/h</div>
                            </div>
                            
                            <div class="telemetry-item">
                                <div class="telemetry-label">Latitude</div>
                                <div class="telemetry-value">{sat.lat.toFixed(4)}°</div>
                            </div>
                            
                            <div class="telemetry-item">
                                <div class="telemetry-label">Longitude</div>
                                <div class="telemetry-value">{sat.lon.toFixed(4)}°</div>
                            </div>
                            
                            <div class="telemetry-item">
                                <div class="telemetry-label">Inclination</div>
                                <div class="telemetry-value">{sat.inclination.toFixed(2)}°</div>
                            </div>
                            
                            <div class="telemetry-item">
                                <div class="telemetry-label">Eccentricity</div>
                                <div class="telemetry-value">{sat.eccentricity.toFixed(6)}</div>
                            </div>
                        </div>
                        
                        <div class="position-section">
                            <div class="position-title">ECI Position (km)</div>
                            <div class="position-coords">
                                <span>X: {sat.position.x.toFixed(2)}</span>
                                <span>Y: {sat.position.y.toFixed(2)}</span>
                                <span>Z: {sat.position.z.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                {/each}
            {/if}
        </div>
    </div>
</div>

<style>
    .tracking-page {
        height: 100%;
        overflow-y: auto;
        padding: var(--space-8);
        background: radial-gradient(ellipse at top, rgba(79, 172, 254, 0.05) 0%, transparent 50%);
    }
    
    .page-header {
        margin-bottom: var(--space-8);
        text-align: center;
    }
    
    .page-title {
        font-size: var(--font-size-4xl);
        font-weight: var(--font-weight-bold);
        margin-bottom: var(--space-2);
    }
    
    .page-subtitle {
        font-size: var(--font-size-lg);
        color: rgba(255, 255, 255, 0.6);
    }
    
    .tracking-container {
        max-width: 1400px;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        gap: var(--space-6);
    }
    
    .search-section {
        padding: var(--space-6);
        border-radius: var(--border-radius-xl);
    }
    
    .search-section h3 {
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-semibold);
        margin-bottom: var(--space-4);
    }
    
    .search-box {
        position: relative;
    }
    
    .search-box input {
        width: 100%;
        padding: var(--space-4);
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: var(--border-radius-md);
        color: white;
        font-size: var(--font-size-base);
    }
    
    .search-box input:focus {
        outline: none;
        border-color: var(--color-accent-500);
        box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.15);
    }
    
    .search-results {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        margin-top: var(--space-2);
        background: rgba(20, 20, 25, 0.95);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: var(--border-radius-md);
        max-height: 400px;
        overflow-y: auto;
        z-index: 10;
    }
    
    .search-result-item {
        width: 100%;
        padding: var(--space-3) var(--space-4);
        display: flex;
        justify-content: space-between;
        align-items: center;
        text-align: left;
        background: transparent;
        border: none;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        color: white;
        cursor: pointer;
        transition: background var(--transition-fast);
    }
    
    .search-result-item:hover {
        background: rgba(255, 255, 255, 0.08);
    }
    
    .result-name {
        font-weight: var(--font-weight-medium);
    }
    
    .result-id {
        font-size: var(--font-size-sm);
        color: rgba(255, 255, 255, 0.5);
    }
    
    .tracked-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(450px, 1fr));
        gap: var(--space-6);
    }
    
    .empty-state {
        grid-column: 1 / -1;
        padding: var(--space-12);
        text-align: center;
        color: rgba(255, 255, 255, 0.5);
    }
    
    .empty-icon {
        font-size: 80px;
        margin-bottom: var(--space-4);
        filter: drop-shadow(0 4px 12px rgba(100, 150, 255, 0.3));
    }
    
    .empty-text {
        font-size: var(--font-size-xl);
        font-weight: var(--font-weight-semibold);
        margin-bottom: var(--space-2);
    }
    
    .empty-hint {
        font-size: var(--font-size-sm);
    }
    
    .tracking-card {
        padding: var(--space-6);
        border-radius: var(--border-radius-xl);
        transition: all var(--transition-base);
    }
    
    .tracking-card:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-glow);
    }
    
    .card-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: var(--space-4);
        padding-bottom: var(--space-4);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .sat-title {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
    }
    
    .sat-name {
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-semibold);
    }
    
    .sat-id {
        font-size: var(--font-size-sm);
        color: rgba(255, 255, 255, 0.5);
    }
    
    .remove-btn {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--border-radius-sm);
        background: rgba(255, 59, 48, 0.1);
        border: 1px solid rgba(255, 59, 48, 0.3);
        color: var(--color-error);
        font-size: 24px;
        cursor: pointer;
        transition: all var(--transition-fast);
    }
    
    .remove-btn:hover {
        background: rgba(255, 59, 48, 0.2);
        transform: scale(1.1);
    }
    
    .telemetry-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: var(--space-4);
        margin-bottom: var(--space-4);
    }
    
    .telemetry-item {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
    }
    
    .telemetry-label {
        font-size: var(--font-size-xs);
        color: rgba(255, 255, 255, 0.5);
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    .telemetry-value {
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-semibold);
        color: var(--color-accent-400);
        font-variant-numeric: tabular-nums;
    }
    
    .position-section {
        padding-top: var(--space-4);
        border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .position-title {
        font-size: var(--font-size-sm);
        color: rgba(255, 255, 255, 0.5);
        margin-bottom: var(--space-2);
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    .position-coords {
        display: flex;
        gap: var(--space-4);
        font-size: var(--font-size-sm);
        font-variant-numeric: tabular-nums;
        color: rgba(255, 255, 255, 0.8);
    }
    
    @media (max-width: 768px) {
        .tracked-list {
            grid-template-columns: 1fr;
        }
    }
</style>