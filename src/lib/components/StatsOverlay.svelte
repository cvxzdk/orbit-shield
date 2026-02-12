<script>
    import { stats, simulationSpeed } from '../utils/satelliteStore';
</script>

<div class="overlay">
    <div class="box">
        <div class="label">TOTAL SATS</div>
        <div class="val">{$stats.total}</div>
    </div>
    <div class="box">
        <div class="label">LEO</div>
        <div class="val">{$stats.leo}</div>
    </div>
    <div class="box">
        <div class="label">SIM SPEED</div>
        <div class="val">{$simulationSpeed}x</div>
    </div>
</div>

<style>
    .overlay { position: absolute; top: 20px; left: 20px; display: flex; gap: 10px; z-index: 100; pointer-events: none; }
    .box { background: rgba(0,0,0,0.7); backdrop-filter: blur(10px); padding: 10px 15px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1); }
    .label { font-size: 10px; color: #888; font-weight: bold; }
    .val { font-size: 18px; color: #fff; font-family: monospace; }
</style>