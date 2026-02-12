<script>
    import { analysisResult, activePanel } from '../utils/satelliteStore';
    
    function close() {
        analysisResult.set(null);
    }

    function viewDetails() {
        activePanel.set('analysis');
    }
</script>

{#if $analysisResult}
    <div 
        class="toast" 
        class:risk={$analysisResult.hasCollision}
        class:safe={!$analysisResult.hasCollision}
        on:click={viewDetails}
    >
        <div class="icon">
            {$analysisResult.hasCollision ? '⚠️' : '✓'}
        </div>
        <div class="content">
            <div class="title">
                {$analysisResult.hasCollision ? 'Collision Risk Detected' : 'No Risk'}
            </div>
            <div class="subtitle">
                {$analysisResult.hasCollision ? 'Click to view conjunction details' : 'Orbits are safe'}
            </div>
        </div>
        <button class="close" on:click|stopPropagation={close}>×</button>
    </div>
{/if}

<style>
    .toast {
        position: fixed;
        top: 20px;
        right: 80px; /* Offset to not cover sidebar toggle */
        padding: 15px 20px;
        background: rgba(10, 15, 25, 0.9);
        backdrop-filter: blur(15px);
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 15px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        z-index: 2000;
        cursor: pointer;
        animation: slideIn 0.3s ease-out;
        min-width: 300px;
        border-left: 4px solid;
    }

    .toast.risk { border-color: #ff3333; }
    .toast.safe { border-color: #33ff33; }

    .content { flex: 1; }
    
    .title {
        font-weight: bold;
        font-size: 14px;
        color: #fff;
    }
    .toast.risk .title { color: #ff9999; }
    .toast.safe .title { color: #99ff99; }

    .subtitle {
        font-size: 12px;
        color: #aaa;
        margin-top: 2px;
    }

    .close {
        background: none; border: none; color: #666; font-size: 20px; cursor: pointer;
    }
    .close:hover { color: #fff; }

    @keyframes slideIn {
        from { opacity: 0; transform: translateX(20px); }
        to { opacity: 1; transform: translateX(0); }
    }
</style>