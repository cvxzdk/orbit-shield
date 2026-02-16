<script>
    export let data = [];
    export let type = 'bar'; // bar, line, pie
    export let xKey = 'x';
    export let yKey = 'y';
    
    $: maxValue = Math.max(...data.map(d => d[yKey]));
    $: chartHeight = 250;
</script>

<div class="chart-container">
    {#if type === 'bar'}
        <div class="bar-chart" style="height: {chartHeight}px">
            {#each data as item, i}
                <div class="bar-group">
                    <div 
                        class="bar" 
                        style="height: {(item[yKey] / maxValue) * 100}%"
                        title="{item[xKey]}: {item[yKey]}"
                    >
                        <span class="bar-value">{item[yKey]}</span>
                    </div>
                    <span class="bar-label">{item[xKey]}</span>
                </div>
            {/each}
        </div>
    {/if}
</div>

<style>
    .chart-container {
        width: 100%;
        min-height: 200px;
    }
    
    .bar-chart {
        display: flex;
        align-items: flex-end;
        gap: var(--space-2);
        padding: var(--space-4) 0;
    }
    
    .bar-group {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--space-2);
    }
    
    .bar {
        width: 100%;
        background: linear-gradient(180deg, var(--color-accent-400) 0%, var(--color-primary-500) 100%);
        border-radius: var(--border-radius-sm) var(--border-radius-sm) 0 0;
        position: relative;
        min-height: 4px;
        transition: all var(--transition-base);
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding-top: var(--space-1);
    }
    
    .bar:hover {
        opacity: 0.8;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(79, 172, 254, 0.4);
    }
    
    .bar-value {
        font-size: var(--font-size-xs);
        font-weight: var(--font-weight-bold);
        color: white;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
    }
    
    .bar-label {
        font-size: var(--font-size-xs);
        color: rgba(255, 255, 255, 0.6);
        text-align: center;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
