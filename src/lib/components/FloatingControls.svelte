<script>
    import { createEventDispatcher } from 'svelte';
    import { fly, fade, scale } from 'svelte/transition';
    import { quintOut } from 'svelte/easing';
    
    const dispatch = createEventDispatcher();
    
    export let onPanelStateChange = () => {};
    
    let isMenuOpen = false;
    let activePanel = null;
    
    const menuOptions = [
        { id: 'visualization', label: 'Visualisation', icon: '🎨', color: '#4facfe' },
        { id: 'timer', label: 'Timer', icon: '⏱️', color: '#00f2fe' },
        { id: 'search', label: 'Search', icon: '🔍', color: '#64a0ff' }
    ];
    
    function toggleMenu() {
        isMenuOpen = !isMenuOpen;
        if (!isMenuOpen) {
            activePanel = null;
            onPanelStateChange(false);
        }
    }
    
    function selectOption(option) {
        activePanel = option.id;
        isMenuOpen = false;
        onPanelStateChange(true);
        dispatch('panelopen', { panel: option.id });
    }
    
    function closePanel() {
        activePanel = null;
        isMenuOpen = false;
        onPanelStateChange(false);
        dispatch('panelclose');
    }
    
    function handleKeydown(e) {
        if (e.key === 'Escape' && activePanel) {
            closePanel();
        } else if (!activePanel && !e.ctrlKey && !e.metaKey) {
            if (e.key === 'v') selectOption(menuOptions[0]);
            else if (e.key === 't') selectOption(menuOptions[1]);
            else if (e.key === 's') selectOption(menuOptions[2]);
        }
    }
</script>

<svelte:window on:keydown={handleKeydown}/>

<div class="fab-container">
    <button 
        class="fab" 
        class:open={isMenuOpen}
        on:click={toggleMenu}
        aria-label="Toggle menu"
    >
        <span class="fab-icon">
            {#if isMenuOpen}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            {:else}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
            {/if}
        </span>
    </button>
    
    {#if isMenuOpen}
        <div class="menu-options" transition:fade={{ duration: 200 }}>
            {#each menuOptions as option, i}
                <button
                    class="menu-option"
                    style="--color: {option.color}"
                    on:click={() => selectOption(option)}
                    in:fly={{ y: 20, duration: 300, delay: i * 50, easing: quintOut }}
                    out:fade={{ duration: 150 }}
                >
                    <span class="option-icon">{option.icon}</span>
                    <span class="option-label">{option.label}</span>
                </button>
            {/each}
        </div>
    {/if}
</div>

{#if activePanel}
    <div 
        class="floating-panel"
        transition:scale={{ duration: 300, easing: quintOut, start: 0.95 }}
    >
        <div class="panel-header">
            <div class="panel-title">
                <span class="panel-icon">
                    {menuOptions.find(o => o.id === activePanel)?.icon}
                </span>
                <span>{menuOptions.find(o => o.id === activePanel)?.label}</span>
            </div>
            <button class="panel-close" on:click={closePanel} aria-label="Close panel">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
        
        <div class="panel-content">
            {#if activePanel === 'visualization'}
                <slot name="visualization" />
            {:else if activePanel === 'timer'}
                <slot name="timer" />
            {:else if activePanel === 'search'}
                <slot name="search" />
            {/if}
        </div>
    </div>
{/if}

<style>
    .fab-container {
        position: fixed;
        bottom: 32px;
        right: 32px;
        z-index: var(--z-dropdown);
        display: flex;
        flex-direction: column-reverse;
        align-items: flex-end;
        gap: 12px;
    }
    
    .fab {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: rgba(30, 30, 35, 0.95);
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all var(--transition-base);
    }
    
    .fab:hover {
        background: rgba(40, 40, 45, 0.95);
        border-color: rgba(255, 255, 255, 0.3);
        transform: scale(1.05);
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5);
    }
    
    .fab:active {
        transform: scale(0.95);
    }
    
    .fab.open {
        background: rgba(50, 50, 55, 0.95);
        border-color: rgba(255, 255, 255, 0.4);
    }
    
    .fab-icon {
        width: 24px;
        height: 24px;
        color: rgba(255, 255, 255, 0.9);
        transition: all var(--transition-base);
    }
    
    .menu-options {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-bottom: 8px;
    }
    
    .menu-option {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 18px;
        background: rgba(30, 30, 35, 0.95);
        backdrop-filter: var(--blur-md);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 12px;
        cursor: pointer;
        transition: all var(--transition-base);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
        min-width: 160px;
        position: relative;
    }
    
    .menu-option::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: var(--color);
        opacity: 0;
        transition: opacity var(--transition-base);
        border-radius: 12px 0 0 12px;
    }
    
    .menu-option:hover {
        background: rgba(45, 45, 50, 0.98);
        border-color: var(--color);
        transform: translateX(-8px);
    }
    
    .menu-option:hover::before {
        opacity: 1;
    }
    
    .option-icon {
        font-size: 20px;
        filter: drop-shadow(0 2px 4px rgba(100, 150, 255, 0.3));
    }
    
    .option-label {
        font-size: 14px;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.9);
    }
    
    .floating-panel {
        position: fixed;
        top: var(--navbar-height, 64px);
        right: 0;
        width: 50%;
        height: calc(100vh - var(--navbar-height, 64px));
        background: rgba(20, 20, 25, 0.85);
        backdrop-filter: var(--blur-lg);
        border-left: 1px solid rgba(255, 255, 255, 0.1);
        z-index: var(--z-modal);
        display: flex;
        flex-direction: column;
    }
    
    .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 24px 32px;
        background: rgba(255, 255, 255, 0.03);
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        flex-shrink: 0;
    }
    
    .panel-title {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 18px;
        font-weight: 600;
        color: white;
    }
    
    .panel-icon {
        font-size: 22px;
        filter: drop-shadow(0 2px 6px rgba(100, 150, 255, 0.3));
    }
    
    .panel-close {
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 10px;
        color: rgba(255, 255, 255, 0.5);
        transition: all var(--transition-fast);
        cursor: pointer;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .panel-close:hover {
        background: rgba(255, 59, 48, 0.15);
        border-color: rgba(255, 59, 48, 0.3);
        color: var(--color-error);
    }
    
    .panel-close svg {
        width: 18px;
        height: 18px;
    }
    
    .panel-content {
        flex: 1;
        overflow-y: auto;
        padding: 32px;
    }
    
    @media (max-width: 1024px) {
        .floating-panel {
            width: 60%;
        }
    }
    
    @media (max-width: 768px) {
        .floating-panel {
            width: 100%;
            top: auto;
            bottom: 0;
            height: 70vh;
            border-left: none;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px 24px 0 0;
        }
        
        .panel-header {
            padding: 20px 24px;
        }
        
        .panel-content {
            padding: 24px;
        }
        
        .fab-container {
            bottom: 20px;
            right: 20px;
        }
    }
</style>