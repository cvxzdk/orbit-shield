<script>
    import { simulationTime, simulationSpeed, isPaused } from '$lib/utils/satelliteStore';
    
    function togglePause() {
        isPaused.update(p => !p);
    }
    
    function resetTime() {
        simulationTime.set(new Date());
    }
    
    const fmtTime = (d) => d.toISOString().split('T')[1].split('.')[0];
</script>

<div class="timer-panel">
    <!-- Time Display -->
    <div class="time-display">
        <div class="date">{$simulationTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
        <div class="time">{fmtTime($simulationTime)}</div>
        <div class="timezone">UTC</div>
    </div>
    
    <!-- Playback Controls -->
    <div class="controls-section">
        <div class="section-title">Playback</div>
        <div class="button-row">
            <button class="control-button primary" on:click={togglePause}>
                {#if $isPaused}
                    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none">
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                    <span>Resume</span>
                {:else}
                    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none">
                        <rect x="6" y="4" width="4" height="16"></rect>
                        <rect x="14" y="4" width="4" height="16"></rect>
                    </svg>
                    <span>Pause</span>
                {/if}
            </button>
            <button class="control-button" on:click={resetTime}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="23 4 23 10 17 10"></polyline>
                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                </svg>
                <span>Reset</span>
            </button>
        </div>
    </div>
    
    <!-- Speed Control -->
    <div class="controls-section">
        <div class="section-title">
            <span>Simulation Speed</span>
            <span class="speed-value">{$simulationSpeed}×</span>
        </div>
        <input 
            type="range" 
            min="0" 
            max="1000" 
            step="10" 
            bind:value={$simulationSpeed} 
            class="speed-slider"
        />
        <div class="speed-presets">
            <button on:click={() => simulationSpeed.set(1)}>1×</button>
            <button on:click={() => simulationSpeed.set(10)}>10×</button>
            <button on:click={() => simulationSpeed.set(100)}>100×</button>
            <button on:click={() => simulationSpeed.set(500)}>500×</button>
        </div>
    </div>
    
    <!-- Time Jump -->
    <div class="controls-section">
        <div class="section-title">Time Jump</div>
        <div class="time-controls">
            <button class="time-btn" on:click={() => simulationTime.update(t => new Date(t.getTime() - 3600000))}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
                <span>-1h</span>
            </button>
            <button class="time-btn" on:click={() => simulationTime.update(t => new Date(t.getTime() - 60000))}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
                <span>-1m</span>
            </button>
            <button class="time-btn" on:click={() => simulationTime.update(t => new Date(t.getTime() + 60000))}>
                <span>+1m</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
            </button>
            <button class="time-btn" on:click={() => simulationTime.update(t => new Date(t.getTime() + 3600000))}>
                <span>+1h</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
            </button>
        </div>
    </div>
</div>

<style>
    .timer-panel {
        display: flex;
        flex-direction: column;
        gap: 28px;
    }
    
    .time-display {
        background: rgba(0, 0, 0, 0.3);
        padding: 32px;
        border-radius: 16px;
        text-align: center;
        border: 1px solid rgba(255, 255, 255, 0.08);
    }
    
    .date {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.6);
        margin-bottom: 8px;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    
    .time {
        font-size: 42px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        line-height: 1.2;
    }
    
    .timezone {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.4);
        margin-top: 4px;
        letter-spacing: 2px;
    }
    
    .controls-section {
        display: flex;
        flex-direction: column;
        gap: 14px;
    }
    
    .section-title {
        font-size: 12px;
        font-weight: 600;
        color: rgba(255, 255, 255, 0.6);
        text-transform: uppercase;
        letter-spacing: 1px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .speed-value {
        color: var(--color-accent-400);
        font-variant-numeric: tabular-nums;
    }
    
    .button-row {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 12px;
    }
    
    .control-button {
        padding: 14px 20px;
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 12px;
        color: white;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition-fast);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
    }
    
    .control-button:hover {
        background: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.2);
        transform: translateY(-1px);
    }
    
    .control-button svg {
        width: 18px;
        height: 18px;
    }
    
    .control-button.primary {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        border: none;
        box-shadow: 0 4px 16px rgba(79, 172, 254, 0.3);
    }
    
    .control-button.primary:hover {
        box-shadow: 0 6px 20px rgba(79, 172, 254, 0.5);
    }
    
    .speed-slider {
        width: 100%;
        height: 6px;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 3px;
        outline: none;
    }
    
    .speed-slider::-webkit-slider-thumb {
        appearance: none;
        width: 20px;
        height: 20px;
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
        border-radius: 50%;
        cursor: pointer;
        box-shadow: 0 2px 10px rgba(79, 172, 254, 0.5);
        transition: all var(--transition-fast);
    }
    
    .speed-slider::-webkit-slider-thumb:hover {
        transform: scale(1.15);
    }
    
    .speed-presets {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 10px;
    }
    
    .speed-presets button {
        padding: 10px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 8px;
        color: rgba(255, 255, 255, 0.7);
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition-fast);
    }
    
    .speed-presets button:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
        border-color: var(--color-accent-500);
    }
    
    .time-controls {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 10px;
    }
    
    .time-btn {
        padding: 12px 8px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 10px;
        color: white;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: all var(--transition-fast);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
    }
    
    .time-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        border-color: var(--color-accent-500);
        transform: translateY(-1px);
    }
    
    .time-btn svg {
        width: 14px;
        height: 14px;
    }
</style>
