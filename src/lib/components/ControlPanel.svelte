<script>
    import { rawSatellites, pinnedSatellites, searchQuery, simulationSpeed, isPaused, simulationTime, visualizationMode, filterSettings, analysisResult } from '../utils/satelliteStore';
    import { analyzePinnedCollisions } from '../utils/collisionDetector';

    let activeTab = 'controls';
    
    function togglePause() {
        isPaused.update(p => !p);
    }

    function resetTime() {
        simulationTime.set(new Date());
    }

    function exportTLE() {
        const data = $pinnedSatellites.map(s => `${s.name}\n${s.noradId}`).join('\n');
        const blob = new Blob([data], {type: 'text/plain'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pinned_sats.txt';
        a.click();
    }

    async function runAnalysis() {
        const res = await analyzePinnedCollisions($pinnedSatellites);
        analysisResult.set(res);
    }
</script>

<div class="panel">
    <div class="header">
        <h2>ORBITAL OPS</h2>
        <div class="tabs">
            <button class:active={activeTab==='controls'} on:click={() => activeTab='controls'}>Controls</button>
            <button class:active={activeTab==='data'} on:click={() => activeTab='data'}>Data</button>
            <button class:active={activeTab==='analysis'} on:click={() => activeTab='analysis'}>Analysis</button>
        </div>
    </div>

    {#if activeTab === 'controls'}
        <div class="section">
            <h3>Simulation</h3>
            <div class="row">
                <button on:click={togglePause}>{$isPaused ? '▶ Resume' : '⏸ Pause'}</button>
                <button on:click={resetTime}>Reset</button>
            </div>
            <div class="row">
                <label>Speed: {$simulationSpeed}x</label>
                <input type="range" min="-100" max="1000" step="10" bind:value={$simulationSpeed}>
            </div>
            <div class="row">
                <div class="time-display">{$simulationTime.toISOString().split('T')[1].split('.')[0]}</div>
            </div>
        </div>

        <div class="section">
            <h3>Visualization</h3>
            <select bind:value={$visualizationMode}>
                <option value="normal">Standard View</option>
                <option value="heatmap">Inclination Heatmap</option>
                <option value="altitude">Altitude Gradient</option>
            </select>
        </div>

        <div class="section">
            <h3>Filters</h3>
            <input type="text" placeholder="Search..." bind:value={$searchQuery}>
            <div class="row">
                <label>Alt:</label>
                <input type="number" bind:value={$filterSettings.minAlt}> - 
                <input type="number" bind:value={$filterSettings.maxAlt}>
            </div>
        </div>

    {:else if activeTab === 'data'}
        <div class="section">
            <h3>Pinned ({$pinnedSatellites.length})</h3>
            <button on:click={exportTLE}>Export TLE</button>
            <div class="list">
                {#each $pinnedSatellites as sat}
                    <div class="item">
                        <span>{sat.name}</span>
                        <button on:click={() => pinnedSatellites.update(p => p.filter(x => x.noradId !== sat.noradId))}>✕</button>
                    </div>
                {/each}
            </div>
        </div>

    {:else if activeTab === 'analysis'}
        <div class="section">
            <h3>Collision Check</h3>
            <button on:click={runAnalysis}>Analyze Pinned</button>
            {#if $analysisResult}
                <div class="result">
                    <h4>Risks Found: {$analysisResult.pairs.length}</h4>
                    {#each $analysisResult.pairs as pair}
                        <div class="alert">
                            {pair.sat1.name} ↔ {pair.sat2.name}<br>
                            Dist: {pair.distance.toFixed(2)} km<br>
                            V_rel: {pair.relativeVelocity.toFixed(0)} m/s<br>
                            Prob: {(pair.probability * 100).toFixed(4)}%
                        </div>
                    {/each}
                </div>
            {/if}
        </div>
    {/if}
</div>

<style>
    .panel { background: rgba(0,0,0,0.8); height: 100%; color: #fff; padding: 20px; display: flex; flex-direction: column; gap: 20px; border-left: 1px solid #333; }
    .header h2 { margin: 0 0 15px 0; color: #6496ff; letter-spacing: 2px; }
    .tabs { display: flex; gap: 5px; margin-bottom: 20px; }
    .tabs button { flex: 1; background: #222; border: none; color: #888; padding: 8px; cursor: pointer; }
    .tabs button.active { background: #6496ff; color: #fff; }
    .section { background: rgba(255,255,255,0.05); padding: 15px; border-radius: 8px; }
    .section h3 { margin-top: 0; font-size: 14px; color: #aaa; border-bottom: 1px solid #444; padding-bottom: 5px; }
    .row { display: flex; align-items: center; gap: 10px; margin: 10px 0; }
    .time-display { font-family: monospace; font-size: 18px; color: #0f0; width: 100%; text-align: center; background: #111; padding: 5px; }
    button { background: #333; color: white; border: 1px solid #555; padding: 5px 10px; cursor: pointer; border-radius: 4px; }
    button:hover { background: #444; }
    input, select { background: #111; border: 1px solid #444; color: white; padding: 5px; width: 100%; }
    .list { max-height: 300px; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; margin-top: 10px; }
    .item { display: flex; justify-content: space-between; background: #222; padding: 5px; font-size: 12px; }
    .alert { background: rgba(255,0,0,0.2); border: 1px solid red; padding: 10px; margin-top: 5px; font-size: 12px; }
</style>