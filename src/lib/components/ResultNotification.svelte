<script>
    import { onDestroy } from 'svelte';
    import { analysisResult } from '../utils/satelliteStore';

    let visible = false;
    let timeout;

    $: if ($analysisResult) {
        showNotification();
    }

    function showNotification() {
        visible = true;
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            visible = false;
        }, 30000);
    }

    function hideNotification() {
        visible = false;
        clearTimeout(timeout);
    }

    onDestroy(() => {
        clearTimeout(timeout);
    });
</script>

{#if $analysisResult && visible}
    <div 
        class="result-notification {$analysisResult.hasCollision ? 'collision' : 'safe'} {visible ? 'show' : ''}"
        on:dblclick={hideNotification}
        role="alert"
        tabindex="0"
        on:keydown={(e) => e.key === 'Escape' && hideNotification()}
    >
        <div class="result-header">
            <div class="result-icon {$analysisResult.hasCollision ? 'collision' : 'safe'}">
                {$analysisResult.hasCollision ? '⚠️' : '✓'}
            </div>
            <div class="result-title">
                {$analysisResult.hasCollision ? 'Collision Risk Detected!' : 'No Collision Risk'}
            </div>
        </div>
        <div class="result-details">
            {#if $analysisResult.hasCollision}
                Found {$analysisResult.pairs.length} potential collision(s):<br>
                {#each $analysisResult.pairs as pair}
                    • {pair.sat1.name} ↔ {pair.sat2.name}: {pair.distance.toFixed(2)} km<br>
                {/each}
            {:else}
                All {$analysisResult.analyzedCount} pinned satellites are at safe distances from each other.
            {/if}
        </div>
    </div>
{/if}

<style>
    .result-notification {
        position: fixed;
        top: 20px;
        right: 490px;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(40px) saturate(180%);
        -webkit-backdrop-filter: blur(40px) saturate(180%);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 16px;
        padding: 20px 24px;
        min-width: 350px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
        transform: translateY(-120%);
        transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        z-index: 1000;
        cursor: pointer;
    }

    .result-notification.show {
        transform: translateY(0);
    }

    .result-notification.collision {
        background: rgba(255, 77, 77, 0.15);
        border-color: rgba(255, 77, 77, 0.4);
    }

    .result-notification.safe {
        background: rgba(74, 222, 128, 0.15);
        border-color: rgba(74, 222, 128, 0.4);
    }

    .result-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
    }

    .result-icon {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
    }

    .result-icon.collision {
        background: rgba(255, 77, 77, 0.2);
    }

    .result-icon.safe {
        background: rgba(74, 222, 128, 0.2);
    }

    .result-title {
        font-size: 16px;
        font-weight: 600;
        color: #fff;
    }

    .result-details {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.7);
        line-height: 1.6;
    }
</style>