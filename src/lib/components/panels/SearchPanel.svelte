<script>
    import { searchQuery, filteredSatellites, selectedSatellite, pinnedSatellites } from '$lib/utils/satelliteStore';
    
    function togglePin(sat) {
        const exists = $pinnedSatellites.find(p => p.noradId === sat.noradId);
        if (exists) {
            pinnedSatellites.update(p => p.filter(x => x.noradId !== sat.noradId));
        } else {
            pinnedSatellites.update(p => [...p, sat]);
        }
    }
</script>

<div class="search-panel">
    <!-- Search Input -->
    <div class="search-input-container">
        <span class="search-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
        </span>
        <input 
            type="text" 
            placeholder="Search satellites..." 
            bind:value={$searchQuery}
            class="search-input"
        />
        {#if $searchQuery}
            <button class="clear-btn" on:click={() => searchQuery.set('')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        {/if}
    </div>
    
    <!-- Results Count -->
    <div class="results-header">
        <span class="results-count">{$filteredSatellites.length} satellites</span>
        {#if $searchQuery}
            <span class="search-term">matching "{$searchQuery}"</span>
        {/if}
    </div>
    
    <!-- Satellite List -->
    <div class="satellite-list">
        {#each $filteredSatellites.slice(0, 50) as sat}
            <button 
                class="sat-item"
                class:selected={$selectedSatellite?.noradId === sat.noradId}
                class:pinned={$pinnedSatellites.some(p => p.noradId === sat.noradId)}
                on:click={() => selectedSatellite.set(sat)}
            >
                <div class="sat-info">
                    <div class="sat-name">{sat.name}</div>
                    <div class="sat-meta">
                        ID: {sat.noradId} • {sat.altitude?.toFixed(0) || 'N/A'} km
                    </div>
                </div>
                <button 
                    class="pin-btn"
                    class:pinned={$pinnedSatellites.some(p => p.noradId === sat.noradId)}
                    on:click|stopPropagation={() => togglePin(sat)}
                >
                    {#if $pinnedSatellites.some(p => p.noradId === sat.noradId)}
                        <svg viewBox="0 0 24 24" fill="currentColor" stroke="none">
                            <path d="M16 12V4H17V2H7V4H8V12L6 14V16H11.2V22H12.8V16H18V14L16 12Z"/>
                        </svg>
                    {:else}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="12" y1="17" x2="12" y2="7"></line>
                            <line x1="7" y1="12" x2="17" y2="12"></line>
                        </svg>
                    {/if}
                </button>
            </button>
        {/each}
    </div>
    
    {#if $filteredSatellites.length > 50}
        <div class="more-results">
            Showing 50 of {$filteredSatellites.length} results
        </div>
    {/if}
</div>

<style>
    .search-panel {
        display: flex;
        flex-direction: column;
        gap: 20px;
        height: 100%;
    }
    
    .search-input-container {
        position: relative;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px 18px;
        background: rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 14px;
        transition: all var(--transition-fast);
    }
    
    .search-input-container:focus-within {
        background: rgba(0, 0, 0, 0.4);
        border-color: var(--color-accent-500);
        box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.15);
    }
    
    .search-icon {
        width: 20px;
        height: 20px;
        color: rgba(255, 255, 255, 0.4);
        flex-shrink: 0;
    }
    
    .search-input {
        flex: 1;
        background: none;
        border: none;
        color: white;
        font-size: 15px;
        outline: none;
    }
    
    .search-input::placeholder {
        color: rgba(255, 255, 255, 0.4);
    }
    
    .clear-btn {
        width: 22px;
        height: 22px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        color: rgba(255, 255, 255, 0.4);
        transition: all var(--transition-fast);
        flex-shrink: 0;
    }
    
    .clear-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
    }
    
    .clear-btn svg {
        width: 14px;
        height: 14px;
    }
    
    .results-header {
        display: flex;
        gap: 8px;
        font-size: 13px;
        padding: 0 4px;
    }
    
    .results-count {
        font-weight: 600;
        color: var(--color-accent-400);
    }
    
    .search-term {
        color: rgba(255, 255, 255, 0.5);
    }
    
    .satellite-list {
        flex: 1;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-right: 8px;
    }
    
    .sat-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 14px 18px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 12px;
        cursor: pointer;
        transition: all var(--transition-fast);
        text-align: left;
    }
    
    .sat-item:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.12);
        transform: translateX(4px);
    }
    
    .sat-item.selected {
        background: rgba(79, 172, 254, 0.12);
        border-color: var(--color-accent-500);
    }
    
    .sat-item.pinned {
        border-left: 3px solid var(--color-accent-500);
    }
    
    .sat-info {
        flex: 1;
        min-width: 0;
    }
    
    .sat-name {
        font-size: 14px;
        font-weight: 500;
        color: white;
        margin-bottom: 4px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    
    .sat-meta {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
    }
    
    .pin-btn {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 8px;
        transition: all var(--transition-fast);
        color: rgba(255, 255, 255, 0.4);
        flex-shrink: 0;
        margin-left: 12px;
    }
    
    .pin-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
    }
    
    .pin-btn.pinned {
        color: var(--color-accent-400);
        background: rgba(79, 172, 254, 0.1);
    }
    
    .pin-btn svg {
        width: 16px;
        height: 16px;
    }
    
    .more-results {
        text-align: center;
        padding: 14px;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
        background: rgba(255, 255, 255, 0.03);
        border-radius: 10px;
    }
</style>
