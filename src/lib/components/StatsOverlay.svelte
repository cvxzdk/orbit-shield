<script>
    import { totalSatellites, satellitesAtRisk, pinnedCount } from '../utils/satelliteStore';
</script>

<div class="stats-overlay">
    <div class="stat-row">
        <span class="stat-label">Total Satellites:</span>
        <span class="stat-value">{$totalSatellites}</span>
    </div>
    <div class="stat-row">
        <span class="stat-label">At Risk:</span>
        <span class="stat-value risk">{$satellitesAtRisk}</span>
    </div>
    <div class="stat-row">
        <span class="stat-label">Pinned:</span>
        <span class="stat-value">{$pinnedCount}</span>
    </div>
</div>

<style>
    .stats-overlay {
        position: absolute;
        top: 20px;
        left: 20px;
        background: rgba(0, 0, 0, 0.4);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 16px 20px;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.8);
        min-width: 200px;
        z-index: 10;
    }

    .stat-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
    }

    .stat-row:last-child {
        margin-bottom: 0;
    }

    .stat-label {
        color: rgba(255, 255, 255, 0.5);
    }

    .stat-value {
        font-weight: 600;
        color: #fff;
    }

    .stat-value.risk {
        color: #ff4d4d;
    }
</style>