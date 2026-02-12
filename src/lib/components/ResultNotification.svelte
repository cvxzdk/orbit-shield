<script>
    import { analysisResult } from '../utils/satelliteStore';
    
    function close() {
        analysisResult.set(null);
    }
</script>

{#if $analysisResult && $analysisResult.hasCollision}
    <div class="notification" on:click={close}>
        <div class="icon">⚠️</div>
        <div class="content">
            <div class="title">COLLISION RISK DETECTED</div>
            <div class="subtitle">Closest approach: {$analysisResult.closestApproach.toFixed(2)} km</div>
        </div>
    </div>
{/if}

<style>
    .notification {
        position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
        background: rgba(255, 50, 50, 0.9); backdrop-filter: blur(10px);
        color: white; padding: 15px 25px; border-radius: 30px;
        display: flex; align-items: center; gap: 15px;
        cursor: pointer; z-index: 9999; box-shadow: 0 10px 30px rgba(255,0,0,0.3);
        animation: slideDown 0.3s ease-out;
    }
    .icon { font-size: 24px; }
    .title { font-weight: bold; font-size: 14px; }
    .subtitle { font-size: 12px; opacity: 0.9; }
    @keyframes slideDown { from { transform: translate(-50%, -100%); } to { transform: translate(-50%, 0); } }
</style>