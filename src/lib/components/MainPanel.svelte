
<script>
    import { 
        simulationTime, simulationSpeed, isPaused, 
        filteredSatellites, pinnedSatellites, selectedSatellite,
        stats, visualizationMode, searchQuery, analysisResult 
    } from '../utils/satelliteStore';
    import { analyzePinnedCollisions } from '../utils/collisionDetector';
    import { monitoringEnabled, startMonitoring, stopMonitoring, alerts, clearAllAlerts } from '../utils/alertSystem';

    let activeTab = 'ops';
    let isPanelOpen = true;

    function togglePause() { isPaused.update(p => !p); }
    function resetTime() { simulationTime.set(new Date()); }
    
    function togglePin(sat) {
        const exists = $pinnedSatellites.find(p => p.noradId === sat.noradId);
        if (exists) {
            pinnedSatellites.update(p => p.filter(x => x.noradId !== sat.noradId));
        } else {
            pinnedSatellites.update(p => [...p, sat]);
        }
    }

    async function runAnalysis() {
        const pinned = $pinnedSatellites;
        if (pinned.length < 2) return;
        
        const satellitesWithTLE = pinned.map(s => ({
            name: s.name,
            noradId: s.noradId,
            inclination: s._tle?.inclination ?? s.inclination,
            raan: s._tle?.raan ?? s.raan,
            eccentricity: s._tle?.eccentricity ?? s.eccentricity,
            argPerigee: s._tle?.argPerigee ?? s.argPerigee,
            meanAnomaly: s._tle?.meanAnomaly ?? s.meanAnomaly,
            meanMotion: s._tle?.meanMotion ?? s.meanMotion,
        })).filter(s => s.meanMotion);
        
        if (satellitesWithTLE.length < 2) return;
        
        const res = await analyzePinnedCollisions(satellitesWithTLE);
        analysisResult.set(res);
    }

    const fmtTime = (d) => d.toISOString().split('T')[1].split('.')[0];
</script>

<div class="glass-panel" class:closed={!isPanelOpen}>
    <button class="toggle-btn" on:click={() => isPanelOpen = !isPanelOpen}>
        <span class="toggle-icon">{isPanelOpen ? '→' : '←'}</span>
    </button>

    {#if isPanelOpen}
        <div class="panel-header">
            <div class="brand">
                <div class="logo-icon">🛰️</div>
                <div class="brand-text">
                    <div class="title">KESSLER</div>
                    <div class="subtitle">Orbital Monitor</div>
                </div>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-value">{$stats.total}</div>
                    <div class="stat-label">Objects</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">{$simulationSpeed}×</div>
                    <div class="stat-label">Speed</div>
                </div>
            </div>
        </div>

        <nav class="nav-tabs">
            <button class="tab" class:active={activeTab === 'ops'} on:click={() => activeTab = 'ops'}>
                <span class="tab-icon">⚙️</span>
                <span>Control</span>
            </button>
            <button class="tab" class:active={activeTab === 'data'} on:click={() => activeTab = 'data'}>
                <span class="tab-icon">📡</span>
                <span>Data</span>
            </button>
            <button class="tab" class:active={activeTab === 'analysis'} on:click={() => activeTab = 'analysis'}>
                <span class="tab-icon">🔬</span>
                <span>Analysis</span>
                {#if $alerts.length > 0}<span class="badge">{$alerts.length}</span>{/if}
            </button>
        </nav>

        <div class="content-scroll">
            {#if activeTab === 'ops'}
                <div class="glass-card">
                    <div class="card-title">Time Control</div>
                    <div class="time-display">
                        <div class="date">{$simulationTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                        <div class="time">{fmtTime($simulationTime)}</div>
                    </div>
                    
                    <div class="button-row">
                        <button class="glass-button primary" on:click={togglePause}>
                            <span class="btn-icon">{$isPaused ? '▶' : '⏸'}</span>
                            {$isPaused ? 'Resume' : 'Pause'}
                        </button>
                        <button class="glass-button" on:click={resetTime}>
                            <span class="btn-icon">↻</span>
                            Reset
                        </button>
                    </div>

                    <div class="slider-container">
                        <div class="slider-label">
                            <span>Simulation Speed</span>
                            <span class="slider-value">{$simulationSpeed}×</span>
                        </div>
                        <input type="range" min="0" max="1000" step="10" bind:value={$simulationSpeed} class="glass-slider">
                    </div>

                    <div class="time-controls">
                        <button class="glass-button sm" on:click={() => simulationTime.update(t => new Date(t.getTime() - 3600000))}>-1h</button>
                        <button class="glass-button sm" on:click={() => simulationTime.update(t => new Date(t.getTime() - 60000))}>-1m</button>
                        <button class="glass-button sm" on:click={() => simulationTime.update(t => new Date(t.getTime() + 60000))}>+1m</button>
                        <button class="glass-button sm" on:click={() => simulationTime.update(t => new Date(t.getTime() + 3600000))}>+1h</button>
                    </div>
                </div>

                <div class="glass-card">
                    <div class="card-title">Visualization Mode</div>
                    <select bind:value={$visualizationMode} class="glass-select">
                        <option value="normal">Standard View</option>
                        <option value="heatmap">Inclination Heatmap</option>
                        <option value="altitude">Altitude Gradient</option>
                    </select>
                </div>

                <div class="glass-card">
                    <div class="card-title">Collision Monitor</div>
                    <button 
                        class="glass-button monitor" 
                        class:active={$monitoringEnabled} 
                        on:click={$monitoringEnabled ? stopMonitoring : startMonitoring}>
                        <span class="pulse-dot" class:active={$monitoringEnabled}></span>
                        {$monitoringEnabled ? 'MONITORING ACTIVE' : 'START MONITORING'}
                    </button>
                </div>

            {:else if activeTab === 'data'}
                <div class="search-container">
                    <div class="search-icon">🔍</div>
                    <input type="text" placeholder="Search satellites..." bind:value={$searchQuery} class="glass-input">
                </div>

                {#if $selectedSatellite}
                    <div class="glass-card detail-card">
                        <div class="detail-header">
                            <div class="sat-name">{$selectedSatellite.name}</div>
                            <button class="close-btn" on:click={() => selectedSatellite.set(null)}>✕</button>
                        </div>
                        
                        <div class="detail-grid">
                            <div class="detail-item">
                                <span class="detail-label">Altitude</span>
                                <span class="detail-value">{$selectedSatellite.altitude?.toFixed(1) || 'N/A'} km</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">Inclination</span>
                                <span class="detail-value">{$selectedSatellite.inclination?.toFixed(1) || 'N/A'}°</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">NORAD ID</span>
                                <span class="detail-value">{$selectedSatellite.noradId}</span>
                            </div>
                            <div class="detail-item">
                                <span class="detail-label">Period</span>
                                <span class="detail-value">{$selectedSatellite.period?.toFixed(1) || 'N/A'} min</span>
                            </div>
                        </div>

                        <button class="glass-button full" on:click={() => togglePin($selectedSatellite)}>
                            {$pinnedSatellites.some(s => s.noradId === $selectedSatellite.noradId) ? '📌 Unpin' : '📍 Pin for Analysis'}
                        </button>
                    </div>
                {/if}

                <div class="list-header">
                    <span>Tracked Objects</span>
                    <span class="count">{$filteredSatellites.length}</span>
                </div>
                
                <div class="satellite-list">
                    {#each $filteredSatellites.slice(0, 100) as sat}
                        <button class="list-item" on:click={() => selectedSatellite.set(sat)}>
                            <div class="sat-info">
                                <div class="sat-title">{sat.name}</div>
                                <div class="sat-meta">ID: {sat.noradId} • {sat.altitude?.toFixed(0) || 'N/A'} km</div>
                            </div>
                            <div class="chevron">›</div>
                        </button>
                    {/each}
                </div>

            {:else if activeTab === 'analysis'}
                <div class="glass-card">
                    <div class="card-title">Pinned Objects ({$pinnedSatellites.length})</div>
                    
                    {#if $pinnedSatellites.length > 0}
                        <div class="chip-container">
                            {#each $pinnedSatellites as sat}
                                <div class="chip">
                                    <span>{sat.name}</span>
                                    <button on:click={() => togglePin(sat)}>✕</button>
                                </div>
                            {/each}
                        </div>
                    {:else}
                        <div class="empty-state">
                            <div class="empty-icon">📍</div>
                            <div class="empty-text">No satellites pinned</div>
                            <div class="empty-hint">Pin objects to analyze conjunctions</div>
                        </div>
                    {/if}

                    <button 
                        class="glass-button primary full" 
                        on:click={runAnalysis} 
                        disabled={$pinnedSatellites.length < 2}>
                        🔬 Calculate Conjunctions
                    </button>
                </div>

                {#if $analysisResult}
                    <div class="glass-card result-card">
                        <div class="card-title">Analysis Results</div>
                        <div class="result-grid">
                            <div class="result-item">
                                <span class="result-label">Status</span>
                                <span class="result-value" class:critical={$analysisResult.hasCollision}>
                                    {$analysisResult.hasCollision ? 'COLLISION RISK' : 'CLEAR'}
                                </span>
                            </div>
                            <div class="result-item">
                                <span class="result-label">Closest Approach</span>
                                <span class="result-value">
                                    {$analysisResult.closestApproach < 999999 
                                        ? $analysisResult.closestApproach.toFixed(2) + ' km' 
                                        : 'N/A'}
                                </span>
                            </div>
                            <div class="result-item">
                                <span class="result-label">Conjunctions</span>
                                <span class="result-value">{$analysisResult.pairs.length}</span>
                            </div>
                        </div>
                        
                        {#if $analysisResult.pairs.length > 0}
                            <div class="pairs-list">
                                {#each $analysisResult.pairs as pair}
                                    <div class="pair-item" class:critical={pair.distance < 5}>
                                        <div class="pair-sats">{pair.sat1.name} ↔ {pair.sat2.name}</div>
                                        <div class="pair-dist">{pair.distance.toFixed(2)} km</div>
                                    </div>
                                {/each}
                            </div>
                        {/if}
                    </div>
                {/if}

                {#if $alerts.length > 0}
                    <div class="glass-card">
                        <div class="card-header">
                            <div class="card-title">Active Alerts ({$alerts.length})</div>
                            <button class="text-btn" on:click={clearAllAlerts}>Clear All</button>
                        </div>

                        <div class="alerts-list">
                            {#each $alerts as alert}
                                <div class="alert-item" class:critical={alert.severity === 'CRITICAL'}>
                                    <div class="alert-header">
                                        <span class="alert-badge {alert.severity.toLowerCase()}">{alert.severity}</span>
                                        <span class="alert-time">{alert.timestamp.toLocaleTimeString()}</span>
                                    </div>
                                    <div class="alert-content">
                                        <div class="alert-main">Closest Approach: <strong>{alert.closestApproach.toFixed(2)} km</strong></div>
                                        <div class="alert-meta">{alert.pairs.length} pair{alert.pairs.length > 1 ? 's' : ''} detected</div>
                                    </div>
                                </div>
                            {/each}
                        </div>
                    </div>
                {/if}
            {/if}
        </div>
    {/if}
</div>

<style>
    .glass-panel {
        position: fixed;
        right: 0;
        top: 0;
        bottom: 0;
        width: 380px;
        background: rgba(255, 255, 255, 0.08);
        backdrop-filter: blur(40px) saturate(180%);
        -webkit-backdrop-filter: blur(40px) saturate(180%);
        border-left: 1px solid rgba(255, 255, 255, 0.18);
        display: flex;
        flex-direction: column;
        color: #ffffff;
        transition: transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        z-index: 100;
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif;
        box-shadow: -10px 0 40px rgba(0, 0, 0, 0.3);
    }

    .glass-panel.closed {
        transform: translateX(380px);
    }

    .toggle-btn {
        position: absolute;
        left: -48px;
        top: 24px;
        width: 48px;
        height: 48px;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-right: none;
        border-radius: 12px 0 0 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
    }

    .toggle-btn:hover {
        background: rgba(255, 255, 255, 0.15);
    }

    .toggle-icon {
        font-size: 20px;
        color: rgba(255, 255, 255, 0.8);
    }

    .panel-header {
        padding: 32px 24px 24px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .brand {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
    }

    .logo-icon {
        font-size: 36px;
        filter: drop-shadow(0 4px 12px rgba(100, 150, 255, 0.5));
    }

    .brand-text .title {
        font-size: 24px;
        font-weight: 700;
        letter-spacing: -0.5px;
        background: linear-gradient(135deg, #ffffff 0%, #a0cfff 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    .brand-text .subtitle {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.6);
        font-weight: 500;
        letter-spacing: 1px;
        text-transform: uppercase;
    }

    .stats-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
    }

    .stat-card {
        background: rgba(255, 255, 255, 0.06);
        padding: 16px;
        border-radius: 16px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        text-align: center;
        transition: all 0.3s ease;
    }

    .stat-card:hover {
        background: rgba(255, 255, 255, 0.1);
        transform: translateY(-2px);
    }

    .stat-value {
        font-size: 24px;
        font-weight: 700;
        color: #ffffff;
        font-variant-numeric: tabular-nums;
    }

    .stat-label {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.5);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-top: 4px;
    }

    .nav-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(0, 0, 0, 0.1);
    }

    .tab {
        background: none;
        border: none;
        padding: 16px 12px;
        color: rgba(255, 255, 255, 0.5);
        cursor: pointer;
        font-size: 13px;
        font-weight: 600;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        position: relative;
        transition: all 0.3s ease;
    }

    .tab:hover {
        color: rgba(255, 255, 255, 0.8);
        background: rgba(255, 255, 255, 0.05);
    }

    .tab.active {
        color: #ffffff;
    }

    .tab.active::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
        border-radius: 2px 2px 0 0;
    }

    .tab-icon {
        font-size: 18px;
    }

    .badge {
        position: absolute;
        top: 8px;
        right: 8px;
        background: #ff3b30;
        color: white;
        font-size: 10px;
        padding: 2px 6px;
        border-radius: 10px;
        font-weight: 700;
    }

    .content-scroll {
        flex: 1;
        overflow-y: auto;
        padding: 24px;
        display: flex;
        flex-direction: column;
        gap: 20px;
    }

    .glass-card {
        background: rgba(255, 255, 255, 0.06);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 20px;
        padding: 20px;
        transition: all 0.3s ease;
    }

    .glass-card:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.18);
    }

    .card-title {
        font-size: 13px;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.7);
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 16px;
    }

    .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
    }

    .time-display {
        background: rgba(0, 0, 0, 0.3);
        padding: 20px;
        border-radius: 16px;
        text-align: center;
        margin-bottom: 16px;
        border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .time-display .date {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.6);
        margin-bottom: 4px;
    }

    .time-display .time {
        font-size: 28px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    .glass-button {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #ffffff;
        padding: 12px 20px;
        border-radius: 12px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 600;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
    }

    .glass-button:hover {
        background: rgba(255, 255, 255, 0.15);
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }

    .glass-button:active {
        transform: translateY(0);
    }

    .glass-button.primary {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        border: none;
        box-shadow: 0 4px 16px rgba(79, 172, 254, 0.4);
    }

    .glass-button.primary:hover {
        box-shadow: 0 6px 20px rgba(79, 172, 254, 0.6);
    }

    .glass-button.sm {
        padding: 8px 12px;
        font-size: 12px;
    }

    .glass-button.full {
        width: 100%;
    }

    .glass-button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }

    .glass-button.monitor {
        width: 100%;
        background: rgba(255, 255, 255, 0.08);
        border: 1px dashed rgba(255, 255, 255, 0.3);
    }

    .glass-button.monitor.active {
        background: rgba(52, 199, 89, 0.2);
        border-color: #34c759;
        color: #34c759;
        box-shadow: 0 0 20px rgba(52, 199, 89, 0.3);
    }

    .pulse-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.5);
    }

    .pulse-dot.active {
        background: #34c759;
        animation: pulse 2s infinite;
    }

    @keyframes pulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.5; transform: scale(1.2); }
    }

    .btn-icon {
        font-size: 16px;
    }

    .button-row {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 12px;
        margin-bottom: 16px;
    }

    .time-controls {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
    }

    .glass-input, .glass-select {
        width: 100%;
        background: rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #ffffff;
        padding: 12px 16px;
        border-radius: 12px;
        font-size: 14px;
        transition: all 0.3s ease;
    }

    .glass-input:focus, .glass-select:focus {
        outline: none;
        background: rgba(0, 0, 0, 0.4);
        border-color: #4facfe;
        box-shadow: 0 0 0 4px rgba(79, 172, 254, 0.2);
    }

    .glass-input::placeholder {
        color: rgba(255, 255, 255, 0.4);
    }

    .slider-container {
        margin-bottom: 16px;
    }

    .slider-label {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.6);
        margin-bottom: 8px;
    }

    .slider-value {
        color: #4facfe;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
    }

    .glass-slider {
        width: 100%;
        height: 6px;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 3px;
        outline: none;
    }

    .glass-slider::-webkit-slider-thumb {
        appearance: none;
        width: 18px;
        height: 18px;
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        border-radius: 50%;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(79, 172, 254, 0.6);
        transition: all 0.2s ease;
    }

    .glass-slider::-webkit-slider-thumb:hover {
        transform: scale(1.2);
    }

    .search-container {
        position: relative;
        margin-bottom: 20px;
    }

    .search-icon {
        position: absolute;
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 16px;
        opacity: 0.5;
    }

    .search-container .glass-input {
        padding-left: 48px;
    }

    .detail-card {
        animation: slideIn 0.3s ease;
    }

    @keyframes slideIn {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
    }

    .detail-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 16px;
    }

    .sat-name {
        font-size: 16px;
        font-weight: 700;
        color: #ffffff;
        flex: 1;
    }

    .close-btn {
        background: rgba(255, 255, 255, 0.1);
        border: none;
        color: rgba(255, 255, 255, 0.6);
        width: 28px;
        height: 28px;
        border-radius: 8px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }

    .close-btn:hover {
        background: rgba(255, 59, 48, 0.2);
        color: #ff3b30;
    }

    .detail-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 16px;
    }

    .detail-item {
        background: rgba(0, 0, 0, 0.2);
        padding: 12px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .detail-label {
        display: block;
        font-size: 10px;
        color: rgba(255, 255, 255, 0.5);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 4px;
    }

    .detail-value {
        font-size: 14px;
        font-weight: 700;
        color: #4facfe;
        font-variant-numeric: tabular-nums;
    }

    .list-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 13px;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.7);
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 12px;
        padding: 0 4px;
    }

    .count {
        color: #4facfe;
    }

    .satellite-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: 500px;
        overflow-y: auto;
    }

    .list-item {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 12px 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
        transition: all 0.2s ease;
        text-align: left;
        color: inherit;
    }

    .list-item:hover {
        background: rgba(255, 255, 255, 0.1);
        border-color: rgba(79, 172, 254, 0.5);
        transform: translateX(-2px);
    }

    .sat-info {
        flex: 1;
    }

    .sat-title {
        font-size: 13px;
        font-weight: 600;
        color: #ffffff;
        margin-bottom: 4px;
    }

    .sat-meta {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.5);
    }

    .chevron {
        font-size: 18px;
        color: rgba(255, 255, 255, 0.3);
    }

    .chip-container {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 16px;
    }

    .chip {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        color: #ffffff;
        padding: 8px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 4px 12px rgba(79, 172, 254, 0.3);
    }

    .chip button {
        background: rgba(255, 255, 255, 0.3);
        border: none;
        color: #ffffff;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        transition: all 0.2s ease;
    }

    .chip button:hover {
        background: rgba(255, 255, 255, 0.5);
    }

    .empty-state {
        text-align: center;
        padding: 32px 16px;
    }

    .empty-icon {
        font-size: 48px;
        margin-bottom: 12px;
        opacity: 0.5;
    }

    .empty-text {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.8);
        font-weight: 600;
        margin-bottom: 4px;
    }

    .empty-hint {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
    }

    .result-card {
        animation: slideIn 0.3s ease;
    }

    .result-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 16px;
    }

    .result-item {
        background: rgba(0, 0, 0, 0.2);
        padding: 12px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .result-label {
        display: block;
        font-size: 10px;
        color: rgba(255, 255, 255, 0.5);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin-bottom: 4px;
    }

    .result-value {
        font-size: 14px;
        font-weight: 700;
        color: #34c759;
    }

    .result-value.critical {
        color: #ff3b30;
    }

    .pairs-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 200px;
        overflow-y: auto;
    }

    .pair-item {
        background: rgba(255, 204, 0, 0.1);
        border-left: 3px solid #ffcc00;
        padding: 12px;
        border-radius: 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .pair-item.critical {
        background: rgba(255, 59, 48, 0.1);
        border-left-color: #ff3b30;
    }

    .pair-sats {
        font-size: 12px;
        font-weight: 600;
        color: #ffffff;
    }

    .pair-dist {
        font-size: 12px;
        font-weight: 700;
        color: #4facfe;
    }

    .alerts-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-height: 400px;
        overflow-y: auto;
    }

    .alert-item {
        background: rgba(255, 204, 0, 0.1);
        border-left: 3px solid #ffcc00;
        padding: 16px;
        border-radius: 12px;
        transition: all 0.3s ease;
    }

    .alert-item:hover {
        background: rgba(255, 204, 0, 0.15);
    }

    .alert-item.critical {
        background: rgba(255, 59, 48, 0.1);
        border-left-color: #ff3b30;
    }

    .alert-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
    }

    .alert-badge {
        padding: 4px 8px;
        border-radius: 6px;
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .alert-badge.critical {
        background: #ff3b30;
        color: #ffffff;
    }

    .alert-badge.high {
        background: #ff9500;
        color: #ffffff;
    }

    .alert-badge.medium {
        background: #ffcc00;
        color: #000000;
    }

    .alert-badge.low {
        background: rgba(255, 255, 255, 0.2);
        color: #ffffff;
    }

    .alert-time {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.5);
        font-variant-numeric: tabular-nums;
    }

    .alert-content {
        font-size: 13px;
    }

    .alert-main {
        color: #ffffff;
        margin-bottom: 4px;
    }

    .alert-main strong {
        color: #4facfe;
    }

    .alert-meta {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.5);
    }

    .text-btn {
        background: none;
        border: none;
        color: #4facfe;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        padding: 0;
        transition: all 0.2s ease;
    }

    .text-btn:hover {
        color: #00f2fe;
    }

    .content-scroll::-webkit-scrollbar,
    .satellite-list::-webkit-scrollbar,
    .alerts-list::-webkit-scrollbar,
    .pairs-list::-webkit-scrollbar {
        width: 6px;
    }

    .content-scroll::-webkit-scrollbar-track,
    .satellite-list::-webkit-scrollbar-track,
    .alerts-list::-webkit-scrollbar-track,
    .pairs-list::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.03);
        border-radius: 3px;
    }

    .content-scroll::-webkit-scrollbar-thumb,
    .satellite-list::-webkit-scrollbar-thumb,
    .alerts-list::-webkit-scrollbar-thumb,
    .pairs-list::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 3px;
    }

    .content-scroll::-webkit-scrollbar-thumb:hover,
    .satellite-list::-webkit-scrollbar-thumb:hover,
    .alerts-list::-webkit-scrollbar-thumb:hover,
    .pairs-list::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.3);
    }
</style>