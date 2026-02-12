<script>
    import { onDestroy } from 'svelte';
    import { satellites, pinnedSatellites, filteredSatellites, availableSatellites, searchQuery, isAnalyzing, analysisResult } from '../utils/satelliteStore';
    import { analyzePinnedCollisions } from '../utils/collisionDetector';

    const MAX_PINNED = 15;
    let sceneRef;
    let dragOverPinned = false;
    let draggedSatellite = null;
    let searchDebounceTimer;
    let localSearchQuery = '';

    export function setSceneRef(ref) {
        sceneRef = ref;
    }

    function handleSearchInput(e) {
        localSearchQuery = e.target.value;
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
            searchQuery.set(localSearchQuery);
        }, 300);
    }

    async function pinSatellite(sat) {
        if ($pinnedSatellites.length >= MAX_PINNED) {
            alert(`Maximum ${MAX_PINNED} satellites can be pinned`);
            return;
        }

        if ($pinnedSatellites.find(s => s.noradId === sat.noradId)) {
            return;
        }

        pinnedSatellites.update(pinned => [...pinned, sat]);

        if ($pinnedSatellites.length >= 2) {
            await runAnalysis();
        }
    }

    function unpinSatellite(noradId) {
        pinnedSatellites.update(pinned => pinned.filter(s => s.noradId !== noradId));
    }

    async function runAnalysis() {
        isAnalyzing.set(true);

        const result = await analyzePinnedCollisions($pinnedSatellites);
        analysisResult.set(result);

        if (sceneRef) {
            sceneRef.highlightResult(result.hasCollision);
        }

        isAnalyzing.set(false);
    }

    function handleDragStart(e, satellite) {
        draggedSatellite = satellite;
        e.dataTransfer.effectAllowed = 'copy';
        e.dataTransfer.setData('text/plain', JSON.stringify(satellite));
    }

    function handleDragEnd() {
        draggedSatellite = null;
        dragOverPinned = false;
    }

    function handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        dragOverPinned = true;
    }

    function handleDragLeave() {
        dragOverPinned = false;
    }

    async function handleDrop(e) {
        e.preventDefault();
        dragOverPinned = false;
        
        try {
            const satellite = JSON.parse(e.dataTransfer.getData('text/plain'));
            if (satellite) {
                await pinSatellite(satellite);
            }
        } catch (err) {
            console.error('Error dropping satellite:', err);
        }
    }

    onDestroy(() => {
        clearTimeout(searchDebounceTimer);
    });
</script>

<div class="control-panel">
    <div class="panel-header">
        <h1>🛰️ Collision Detector</h1>
        <p>Real-time Starlink network analysis</p>
    </div>

    <div class="search-container">
        <div class="search-box">
            <input 
                type="text" 
                value={localSearchQuery}
                on:input={handleSearchInput}
                placeholder="Search satellite by name or NORAD ID..."
                autocomplete="off"
            >
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
            </svg>
        </div>
    </div>

    <div 
        class="pinned-section" 
        role="region"
        aria-label="Pinned satellites drop zone"
        on:dragover={handleDragOver}
        on:dragleave={handleDragLeave}
        on:drop={handleDrop}
        class:drag-over={dragOverPinned}>
        <div class="section-title">Pinned for Analysis (Max {MAX_PINNED})</div>
        <div class="pinned-list">
            {#each $pinnedSatellites as sat, index}
                <div class="pinned-item">
                    <div class="pinned-item-info">
                        <div class="pinned-item-name">{sat.name}</div>
                        <div class="pinned-item-id">NORAD {sat.noradId}</div>
                    </div>
                    <div class="pinned-item-badge">#{index + 1}</div>
                    <button class="remove-pin" on:click={() => unpinSatellite(sat.noradId)}>✕</button>
                </div>
            {/each}
            {#if $pinnedSatellites.length === 0}
                <div class="empty-message">Drag satellites here to analyze collisions</div>
            {/if}
        </div>
    </div>

    <div class="satellite-list-section">
        <div class="section-title">All Satellites ({$availableSatellites.length})</div>
        <div class="satellite-list">
            {#each $availableSatellites as sat}
                <div 
                    class="satellite-item" 
                    draggable="true"
                    on:dragstart={(e) => handleDragStart(e, sat)}
                    on:dragend={handleDragEnd}
                    on:click={() => pinSatellite(sat)}
                    on:keydown={(e) => e.key === 'Enter' && pinSatellite(sat)}
                    role="button" 
                    tabindex="0"
                >
                    <div class="satellite-status {sat.atRisk ? 'risk' : ''}"></div>
                    <div class="satellite-info">
                        <div class="satellite-name">{sat.name}</div>
                        <div class="satellite-id">NORAD {sat.noradId}</div>
                    </div>
                </div>
            {/each}
        </div>
    </div>
</div>

{#if $isAnalyzing}
    <div class="loading-indicator show">
        <div class="spinner"></div>
        <div>Analyzing trajectories...</div>
    </div>
{/if}

<style>
    .control-panel {
        background: rgba(255, 255, 255, 0.05);
        backdrop-filter: blur(40px) saturate(180%);
        -webkit-backdrop-filter: blur(40px) saturate(180%);
        border-left: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        height: 100%;
    }

    .panel-header {
        padding: 30px 25px 20px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.02);
    }

    .panel-header h1 {
        font-size: 24px;
        font-weight: 600;
        margin-bottom: 8px;
        background: linear-gradient(135deg, #fff 0%, #a8b2d1 100%);
        background-clip: text;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin: 0 0 8px 0;
    }

    .panel-header p {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.5);
        font-weight: 400;
        margin: 0;
    }

    .search-container {
        padding: 20px 25px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .search-box {
        position: relative;
    }

    .search-box input {
        width: 100%;
        padding: 14px 45px 14px 18px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 12px;
        color: #fff;
        font-size: 15px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        backdrop-filter: blur(10px);
    }

    .search-box input:focus {
        outline: none;
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(100, 150, 255, 0.5);
        box-shadow: 0 0 0 4px rgba(100, 150, 255, 0.1);
    }

    .search-box input::placeholder {
        color: rgba(255, 255, 255, 0.4);
    }

    .search-icon {
        position: absolute;
        right: 15px;
        top: 50%;
        transform: translateY(-50%);
        width: 20px;
        height: 20px;
        opacity: 0.4;
        color: #fff;
    }

    .pinned-section {
        padding: 20px 25px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        transition: all 0.3s ease;
    }

    .pinned-section.drag-over {
        background: rgba(100, 150, 255, 0.1);
        border-bottom: 2px solid rgba(100, 150, 255, 0.5);
    }

    .section-title {
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 1.2px;
        color: rgba(255, 255, 255, 0.5);
        margin-bottom: 12px;
        font-weight: 600;
    }

    .pinned-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 200px;
        overflow-y: auto;
        min-height: 50px;
    }

    .empty-message {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 50px;
        color: rgba(255, 255, 255, 0.4);
        font-size: 12px;
        font-style: italic;
        text-align: center;
        padding: 10px;
    }

    .pinned-item {
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        padding: 16px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        transition: all 0.2s;
    }

    .pinned-item:hover {
        background: rgba(255, 255, 255, 0.1);
        transform: translateX(-2px);
    }

    .pinned-item-info {
        flex: 1;
    }

    .pinned-item-name {
        font-size: 15px;
        font-weight: 600;
        margin-bottom: 3px;
        color: #fff;
    }

    .pinned-item-id {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.4);
    }

    .pinned-item-badge {
        background: rgba(100, 150, 255, 0.2);
        color: #6496ff;
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 600;
    }

    .remove-pin {
        background: rgba(255, 100, 100, 0.15);
        border: none;
        color: #ff6464;
        width: 24px;
        height: 24px;
        border-radius: 6px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-left: 10px;
        transition: all 0.2s;
        font-size: 14px;
    }

    .remove-pin:hover {
        background: rgba(255, 100, 100, 0.3);
    }

    .satellite-list-section {
        flex: 1;
        overflow-y: auto;
        padding: 20px 25px;
    }

    .satellite-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .satellite-item {
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 10px;
        padding: 14px 16px;
        cursor: move;
        transition: all 0.2s;
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .satellite-item:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.15);
        transform: translateX(-3px);
    }

    .satellite-status {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #4ade80;
        box-shadow: 0 0 10px rgba(74, 222, 128, 0.6);
        flex-shrink: 0;
    }

    .satellite-status.risk {
        background: #ff4d4d;
        box-shadow: 0 0 10px rgba(255, 77, 77, 0.6);
    }

    .satellite-info {
        flex: 1;
        min-width: 0;
    }

    .satellite-name {
        font-size: 13px;
        font-weight: 500;
        margin-bottom: 2px;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .satellite-id {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.4);
    }

    .loading-indicator {
        position: fixed;
        top: 50%;
        left: 25%;
        transform: translate(-50%, -50%);
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 16px;
        padding: 30px 40px;
        text-align: center;
        display: none;
        z-index: 2000;
        color: #fff;
    }

    .loading-indicator.show {
        display: block;
    }

    .spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(255, 255, 255, 0.2);
        border-top-color: #6496ff;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
        margin: 0 auto 15px;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }

    ::-webkit-scrollbar {
        width: 6px;
    }

    ::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.02);
    }

    ::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.15);
        border-radius: 3px;
    }

    ::-webkit-scrollbar-thumb:hover {
        background: rgba(255, 255, 255, 0.25);
    }
</style>