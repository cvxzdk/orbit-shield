<script>
    import { activePanel, sidebarExpanded, panelOpen } from '$lib/utils/satelliteStore';

    const menuItems = [
        { id: 'controls', label: 'Controls', icon: '⚡' },
        { id: 'search', label: 'Search', icon: '🔍' },
        { id: 'data', label: 'Data', icon: '📊' },
        { id: 'analysis', label: 'Analysis', icon: '⚠️' }
    ];

    function toggleSidebar() { sidebarExpanded.update(v => !v); }

    function selectTab(id) {
        if ($activePanel === id) {
            panelOpen.update(v => !v);
        } else {
            activePanel.set(id);
            panelOpen.set(true);
        }
    }
</script>

<nav class:expanded={$sidebarExpanded}>
    <button class="toggle" on:click={toggleSidebar}>
        {$sidebarExpanded ? '◀' : '▶'}
    </button>

    <div class="items">
        {#each menuItems as item}
            <button 
                class="item" 
                class:active={$activePanel === item.id && $panelOpen}
                on:click={() => selectTab(item.id)}
            >
                <span class="icon">{item.icon}</span>
                {#if $sidebarExpanded}<span class="label">{item.label}</span>{/if}
            </button>
        {/each}
    </div>
</nav>

<style>
    nav {
        height: 100vh;
        width: 60px;
        background: #0a0e19;
        border-right: 1px solid #1e293b;
        display: flex;
        flex-direction: column;
        transition: width 0.3s ease;
        z-index: 100;
    }
    nav.expanded { width: 200px; }
    .toggle {
        height: 50px; background: none; border: none; color: #6496ff; cursor: pointer;
        border-bottom: 1px solid #1e293b;
    }
    .items { display: flex; flex-direction: column; padding-top: 10px; }
    .item {
        height: 50px; display: flex; align-items: center; background: none; border: none;
        color: #94a3b8; cursor: pointer; transition: 0.2s; padding: 0; overflow: hidden;
    }
    .item:hover { background: #1e293b; color: #fff; }
    .item.active { color: #6496ff; background: #1e293b; border-left: 3px solid #6496ff; }
    .icon { width: 60px; text-align: center; font-size: 18px; flex-shrink: 0; }
    .label { font-size: 14px; white-space: nowrap; }
</style>