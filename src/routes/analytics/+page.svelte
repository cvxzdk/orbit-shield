<script>
    import { onMount } from 'svelte';
    import { rawSatellites, stats } from '$lib/utils/satelliteStore';
    import { alerts } from '$lib/utils/alertSystem';
    import Chart from '$lib/components/Chart.svelte';
    
    let analytics = {
        totalSatellites: 0,
        activeAlerts: 0,
        averageAltitude: 0,
        inclinationDistribution: [],
        altitudeDistribution: [],
        collisionRisk: 'LOW',
        orbitalPlanes: 0,
        recentEvents: []
    };
    
    onMount(() => {
        calculateAnalytics();
        const interval = setInterval(calculateAnalytics, 5000);
        return () => clearInterval(interval);
    });
    
    function calculateAnalytics() {
        const sats = $rawSatellites;
        
        analytics.totalSatellites = sats.length;
        analytics.activeAlerts = $alerts.length;
        
        // Calculate average altitude
        const altitudes = sats.map(s => {
            const n = (s.meanMotion * 2 * Math.PI) / 86400;
            const a = Math.pow(398600.4418 / (n * n), 1/3);
            return a - 6371;
        }).filter(a => a > 0 && a < 2000);
        
        analytics.averageAltitude = altitudes.reduce((sum, a) => sum + a, 0) / altitudes.length;
        
        // Inclination distribution
        const incBuckets = Array(18).fill(0);
        sats.forEach(s => {
            const bucket = Math.floor(s.inclination / 10);
            if (bucket >= 0 && bucket < 18) incBuckets[bucket]++;
        });
        analytics.inclinationDistribution = incBuckets.map((count, i) => ({
            range: `${i * 10}-${(i + 1) * 10}°`,
            count
        }));
        
        // Altitude distribution
        const altBuckets = Array(10).fill(0);
        altitudes.forEach(alt => {
            const bucket = Math.floor(alt / 200);
            if (bucket >= 0 && bucket < 10) altBuckets[bucket]++;
        });
        analytics.altitudeDistribution = altBuckets.map((count, i) => ({
            range: `${i * 200}-${(i + 1) * 200} km`,
            count
        }));
        
        // Collision risk assessment
        const criticalAlerts = $alerts.filter(a => a.severity === 'CRITICAL').length;
        analytics.collisionRisk = criticalAlerts > 0 ? 'CRITICAL' : 
                                  $alerts.length > 5 ? 'HIGH' :
                                  $alerts.length > 2 ? 'MEDIUM' : 'LOW';
        
        // Orbital planes (approximate)
        const raanGroups = new Set(sats.map(s => Math.floor(s.raan / 10)));
        analytics.orbitalPlanes = raanGroups.size;
        
        // Recent events
        analytics.recentEvents = $alerts.slice(0, 5).map(a => ({
            time: a.timestamp,
            type: a.severity,
            distance: a.closestApproach,
            pairs: a.pairs.length
        }));
    }
</script>

<div class="analytics-page">
    <div class="page-header">
        <h1 class="page-title gradient-text">Analytics Dashboard</h1>
        <p class="page-subtitle">Real-time orbital statistics and collision analysis</p>
    </div>
    
    <div class="analytics-grid">
        <!-- Key Metrics -->
        <div class="metric-card bg-glass">
            <div class="metric-icon">🛰️</div>
            <div class="metric-content">
                <div class="metric-value">{analytics.totalSatellites.toLocaleString()}</div>
                <div class="metric-label">Active Satellites</div>
            </div>
        </div>
        
        <div class="metric-card bg-glass">
            <div class="metric-icon">⚠️</div>
            <div class="metric-content">
                <div class="metric-value">{analytics.activeAlerts}</div>
                <div class="metric-label">Active Alerts</div>
            </div>
        </div>
        
        <div class="metric-card bg-glass">
            <div class="metric-icon">📏</div>
            <div class="metric-content">
                <div class="metric-value">{analytics.averageAltitude.toFixed(0)} km</div>
                <div class="metric-label">Avg Altitude</div>
            </div>
        </div>
        
        <div class="metric-card bg-glass" class:critical={analytics.collisionRisk === 'CRITICAL'}>
            <div class="metric-icon">🎯</div>
            <div class="metric-content">
                <div class="metric-value">{analytics.collisionRisk}</div>
                <div class="metric-label">Risk Level</div>
            </div>
        </div>
        
        <!-- Charts -->
        <div class="chart-card bg-glass">
            <div class="card-header">
                <h3>Inclination Distribution</h3>
                <span class="chart-type">Bar Chart</span>
            </div>
            <Chart 
                data={analytics.inclinationDistribution} 
                type="bar" 
                xKey="range" 
                yKey="count"
            />
        </div>
        
        <div class="chart-card bg-glass">
            <div class="card-header">
                <h3>Altitude Distribution</h3>
                <span class="chart-type">Bar Chart</span>
            </div>
            <Chart 
                data={analytics.altitudeDistribution} 
                type="bar" 
                xKey="range" 
                yKey="count"
            />
        </div>
        
        <!-- Recent Events -->
        <div class="events-card bg-glass">
            <div class="card-header">
                <h3>Recent Collision Alerts</h3>
                <button class="link-button">View All →</button>
            </div>
            <div class="events-list">
                {#each analytics.recentEvents as event}
                    <div class="event-item" class:critical={event.type === 'CRITICAL'}>
                        <div class="event-badge {event.type.toLowerCase()}">{event.type}</div>
                        <div class="event-details">
                            <div class="event-main">{event.distance.toFixed(2)} km closest approach</div>
                            <div class="event-meta">
                                {event.time.toLocaleTimeString()} • {event.pairs} pair{event.pairs > 1 ? 's' : ''}
                            </div>
                        </div>
                    </div>
                {/each}
            </div>
        </div>
        
        <!-- Statistics Summary -->
        <div class="stats-card bg-glass">
            <div class="card-header">
                <h3>Orbital Statistics</h3>
            </div>
            <div class="stats-list">
                <div class="stat-row">
                    <span class="stat-label">Orbital Planes</span>
                    <span class="stat-value">{analytics.orbitalPlanes}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">LEO Satellites</span>
                    <span class="stat-value">{$stats.leo}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Monitored Objects</span>
                    <span class="stat-value">{analytics.totalSatellites}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">Avg Inclination</span>
                    <span class="stat-value">
                        {($rawSatellites.reduce((sum, s) => sum + s.inclination, 0) / $rawSatellites.length).toFixed(1)}°
                    </span>
                </div>
            </div>
        </div>
    </div>
</div>

<style>
    .analytics-page {
        height: 100%;
        overflow-y: auto;
        padding: var(--space-8);
        background: radial-gradient(ellipse at top, rgba(79, 172, 254, 0.05) 0%, transparent 50%);
    }
    
    .page-header {
        margin-bottom: var(--space-8);
        text-align: center;
    }
    
    .page-title {
        font-size: var(--font-size-4xl);
        font-weight: var(--font-weight-bold);
        margin-bottom: var(--space-2);
    }
    
    .page-subtitle {
        font-size: var(--font-size-lg);
        color: rgba(255, 255, 255, 0.6);
    }
    
    .analytics-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: var(--space-6);
        max-width: 1600px;
        margin: 0 auto;
    }
    
    .metric-card {
        padding: var(--space-6);
        border-radius: var(--border-radius-xl);
        display: flex;
        align-items: center;
        gap: var(--space-4);
        transition: all var(--transition-base);
    }
    
    .metric-card:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-glow);
    }
    
    .metric-card.critical {
        background: rgba(255, 59, 48, 0.1);
        border-color: var(--color-error);
    }
    
    .metric-icon {
        font-size: 48px;
        filter: drop-shadow(0 4px 12px rgba(100, 150, 255, 0.4));
    }
    
    .metric-value {
        font-size: var(--font-size-3xl);
        font-weight: var(--font-weight-bold);
        color: var(--color-accent-400);
        font-variant-numeric: tabular-nums;
    }
    
    .metric-label {
        font-size: var(--font-size-sm);
        color: rgba(255, 255, 255, 0.6);
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    .chart-card, .events-card, .stats-card {
        padding: var(--space-6);
        border-radius: var(--border-radius-xl);
        grid-column: span 2;
    }
    
    .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: var(--space-4);
    }
    
    .card-header h3 {
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-semibold);
    }
    
    .chart-type {
        font-size: var(--font-size-xs);
        color: rgba(255, 255, 255, 0.5);
        text-transform: uppercase;
        letter-spacing: 1px;
    }
    
    .link-button {
        color: var(--color-accent-400);
        font-size: var(--font-size-sm);
        font-weight: var(--font-weight-semibold);
        transition: color var(--transition-fast);
    }
    
    .link-button:hover {
        color: var(--color-accent-300);
    }
    
    .events-list {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
    }
    
    .event-item {
        display: flex;
        gap: var(--space-3);
        padding: var(--space-4);
        background: rgba(255, 255, 255, 0.03);
        border-radius: var(--border-radius-md);
        border-left: 3px solid var(--color-warning);
        transition: all var(--transition-fast);
    }
    
    .event-item:hover {
        background: rgba(255, 255, 255, 0.06);
        transform: translateX(4px);
    }
    
    .event-item.critical {
        border-left-color: var(--color-error);
        background: rgba(255, 59, 48, 0.05);
    }
    
    .event-badge {
        padding: var(--space-1) var(--space-2);
        border-radius: var(--border-radius-sm);
        font-size: var(--font-size-xs);
        font-weight: var(--font-weight-bold);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        background: rgba(255, 204, 0, 0.2);
        color: var(--color-warning);
        white-space: nowrap;
    }
    
    .event-badge.critical {
        background: rgba(255, 59, 48, 0.2);
        color: var(--color-error);
    }
    
    .event-main {
        font-weight: var(--font-weight-semibold);
        margin-bottom: var(--space-1);
    }
    
    .event-meta {
        font-size: var(--font-size-xs);
        color: rgba(255, 255, 255, 0.5);
    }
    
    .stats-list {
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
    }
    
    .stat-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--space-3);
        background: rgba(255, 255, 255, 0.03);
        border-radius: var(--border-radius-md);
    }
    
    .stat-label {
        color: rgba(255, 255, 255, 0.7);
        font-size: var(--font-size-sm);
    }
    
    .stat-value {
        font-weight: var(--font-weight-bold);
        color: var(--color-accent-400);
        font-variant-numeric: tabular-nums;
    }
    
    @media (max-width: 768px) {
        .chart-card, .events-card {
            grid-column: span 1;
        }
    }
</style>