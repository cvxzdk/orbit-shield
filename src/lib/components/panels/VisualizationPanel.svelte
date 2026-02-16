<script>
    import { visualizationMode } from '$lib/utils/satelliteStore';
    
    const modes = [
        { id: 'normal', name: 'Standard View', icon: '🌍', description: 'Default satellite visualization' },
        { id: 'heatmap', name: 'Inclination Heatmap', icon: '🔥', description: 'Color by orbital inclination' },
        { id: 'altitude', name: 'Altitude Gradient', icon: '📏', description: 'Color by altitude above Earth' }
    ];
</script>

<div class="visualization-panel">
    <div class="section-title">Visualization Mode</div>
    
    <div class="mode-grid">
        {#each modes as mode}
            <button 
                class="mode-card"
                class:active={$visualizationMode === mode.id}
                on:click={() => visualizationMode.set(mode.id)}
            >
                <span class="mode-icon">{mode.icon}</span>
                <div class="mode-info">
                    <div class="mode-name">{mode.name}</div>
                    <div class="mode-description">{mode.description}</div>
                </div>
                {#if $visualizationMode === mode.id}
                    <div class="active-indicator">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    </div>
                {/if}
            </button>
        {/each}
    </div>
    
    <div class="section-title" style="margin-top: 32px">Display Options</div>
    
    <div class="options-list">
        <label class="option-item">
            <div class="checkbox-wrapper">
                <input type="checkbox" checked />
                <span class="checkmark">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </span>
            </div>
            <span class="option-text">Show orbit paths</span>
        </label>
        <label class="option-item">
            <div class="checkbox-wrapper">
                <input type="checkbox" checked />
                <span class="checkmark">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </span>
            </div>
            <span class="option-text">Show satellite labels</span>
        </label>
        <label class="option-item">
            <div class="checkbox-wrapper">
                <input type="checkbox" />
                <span class="checkmark">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </span>
            </div>
            <span class="option-text">Show collision zones</span>
        </label>
    </div>
</div>

<style>
    .visualization-panel {
        display: flex;
        flex-direction: column;
        gap: 20px;
    }
    
    .section-title {
        font-size: 13px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.6);
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    
    .mode-grid {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }
    
    .mode-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 18px 20px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 14px;
        cursor: pointer;
        transition: all var(--transition-base);
        position: relative;
        text-align: left;
    }
    
    .mode-card:hover {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(255, 255, 255, 0.12);
        transform: translateX(4px);
    }
    
    .mode-card.active {
        background: rgba(79, 172, 254, 0.1);
        border-color: var(--color-accent-500);
    }
    
    .mode-icon {
        font-size: 28px;
        filter: drop-shadow(0 2px 6px rgba(100, 150, 255, 0.3));
        flex-shrink: 0;
    }
    
    .mode-info {
        flex: 1;
        min-width: 0;
    }
    
    .mode-name {
        font-size: 15px;
        font-weight: 500;
        color: white;
        margin-bottom: 4px;
    }
    
    .mode-description {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
    }
    
    .active-indicator {
        width: 24px;
        height: 24px;
        background: var(--color-accent-500);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        flex-shrink: 0;
    }
    
    .active-indicator svg {
        width: 14px;
        height: 14px;
    }
    
    .options-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }
    
    .option-item {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px 16px;
        background: rgba(255, 255, 255, 0.04);
        border-radius: 10px;
        cursor: pointer;
        transition: background var(--transition-fast);
    }
    
    .option-item:hover {
        background: rgba(255, 255, 255, 0.08);
    }
    
    .checkbox-wrapper {
        position: relative;
        width: 22px;
        height: 22px;
        flex-shrink: 0;
    }
    
    .checkbox-wrapper input[type="checkbox"] {
        position: absolute;
        opacity: 0;
        width: 100%;
        height: 100%;
        cursor: pointer;
        z-index: 1;
    }
    
    .checkmark {
        position: absolute;
        top: 0;
        left: 0;
        width: 22px;
        height: 22px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all var(--transition-fast);
    }
    
    .checkmark svg {
        width: 14px;
        height: 14px;
        color: white;
        opacity: 0;
        transform: scale(0.8);
        transition: all var(--transition-fast);
    }
    
    .checkbox-wrapper input[type="checkbox"]:checked ~ .checkmark {
        background: var(--color-accent-500);
        border-color: var(--color-accent-500);
    }
    
    .checkbox-wrapper input[type="checkbox"]:checked ~ .checkmark svg {
        opacity: 1;
        transform: scale(1);
    }
    
    .option-text {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.85);
    }
</style>
