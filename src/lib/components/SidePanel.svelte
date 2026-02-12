<script>
    import { activePanel, searchQuery, filteredSatellites, analysisCandidates, analysisResult, panelOpen } from '$lib/utils/satelliteStore';
    import { analyzePinnedCollisions } from '$lib/utils/collisionDetector';

    function handleDragStart(e, sat) {
        e.dataTransfer.setData('application/json', JSON.stringify(sat));
    }

    function onDrop(e) {
        e.preventDefault();
        const sat = JSON.parse(e.dataTransfer.getData('application/json'));
        analysisCandidates.update(list => {
            if (list.find(s => s.noradId === sat.noradId)) return list;
            return [...list, sat];
        });
    }
</script>

<div class="panel-inner">
    <div class="header">
        <div class="title-group">
            <span class="dot"></span>
            <h2>{$activePanel}</h2>
        </div>
        <button class="close-btn" on:click={() => panelOpen.set(false)}>✕</button>
    </div>

    <div class="content">
        {#if $activePanel === 'search'}
            <div class="search-container">
                <input type="text" placeholder="Search 5,000+ satellites..." bind:value={$searchQuery} />
                <span class="count">{$filteredSatellites.length} Results</span>
            </div>
            
            <div class="drop-zone" on:dragover|preventDefault on:drop={onDrop}>
                <div class="zone-info">
                    <span class="icon">🛰️</span>
                    <strong>Collision Workspace</strong>
                    <p>Drag satellites here to analyze</p>
                </div>
                
                {#if $analysisCandidates.length > 0}
                    <div class="chips">
                        {#each $analysisCandidates as s}
                            <div class="chip">
                                {s.name} 
                                <button on:click={() => analysisCandidates.update(l => l.filter(x => x !== s))}>×</button>
                            </div>
                        {/each}
                    </div>
                    <button class="run-btn" on:click={async () => analysisResult.set(await analyzePinnedCollisions($analysisCandidates))}>
                        RUN DIAGNOSTICS
                    </button>
                {/if}
            </div>

            <div class="sat-list">
                {#each $filteredSatellites.slice(0, 200) as sat} <div class="sat-item" draggable="true" on:dragstart={(e) => handleDragStart(e, sat)}>
                        <div class="sat-meta">
                            <span class="name">{sat.name}</span>
                            <span class="id">ID: {sat.noradId}</span>
                        </div>
                        <div class="drag-handle">⠿</div>
                    </div>
                {/each}
            </div>

        {:else if $activePanel === 'analysis'}
             {#if $analysisResult}
                <div class="result-card" class:warning={$analysisResult.hasCollision}>
                    <div class="status-header">
                        {$analysisResult.hasCollision ? '⚠️ DANGER' : '✅ NOMINAL'}
                    </div>
                    <div class="stat">Approach: <strong>{$analysisResult.closestApproach.toFixed(2)}km</strong></div>
                </div>
             {/if}
        {/if}
    </div>
</div>

<style>
    .panel-inner { display: flex; flex-direction: column; height: 100%; color: #fff; }
    
    .header { 
        padding: 24px; display: flex; justify-content: space-between; align-items: center;
        background: rgba(255,255,255,0.03);
    }
    
    .title-group { display: flex; align-items: center; gap: 10px; }
    .dot { width: 8px; height: 8px; background: #6496ff; border-radius: 50%; box-shadow: 0 0 10px #6496ff; }
    h2 { margin: 0; font-size: 14px; text-transform: uppercase; letter-spacing: 2px; }

    .content { padding: 20px; flex: 1; overflow-y: auto; }

    .search-container { margin-bottom: 20px; }
    input { 
        width: 100%; padding: 12px; background: #000; border: 1px solid #334155; 
        color: #fff; border-radius: 6px; outline: none; box-sizing: border-box;
    }
    .count { font-size: 10px; color: #64748b; margin-top: 5px; display: block; }

    .drop-zone { 
        border: 1px dashed #6496ff; background: rgba(100, 150, 255, 0.05);
        border-radius: 12px; padding: 20px; margin-bottom: 24px; transition: 0.3s;
    }
    .zone-info p { font-size: 12px; color: #94a3b8; margin: 5px 0; }

    .sat-item { 
        padding: 12px; background: rgba(255,255,255,0.03); border-radius: 8px;
        margin-bottom: 8px; display: flex; justify-content: space-between;
        align-items: center; cursor: grab; border: 1px solid transparent;
    }
    .sat-item:hover { background: rgba(255,255,255,0.08); border-color: #475569; }
    .name { display: block; font-size: 13px; font-weight: 500; }
    .id { font-size: 11px; color: #64748b; }
    .drag-handle { color: #334155; }

    .run-btn { 
        width: 100%; padding: 12px; background: #6496ff; border: none; 
        color: #fff; border-radius: 6px; font-weight: bold; cursor: pointer; margin-top: 15px;
    }
</style>