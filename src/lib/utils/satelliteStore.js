import { writable, derived, get } from 'svelte/store';
import { propagate, calculateOrbitalPeriod } from './orbitalMath';

export const rawSatellites = writable([]);
export const pinnedSatellites = writable([]);
export const searchQuery = writable('');
export const simulationTime = writable(new Date());
export const simulationSpeed = writable(1);
export const isPaused = writable(false);
export const visualizationMode = writable('risk'); 
export const filterSettings = writable({
    minAlt: 0,
    maxAlt: 2000,
    minInc: 0,
    maxInc: 180,
    showDebris: false
});

export const processedSatellites = derived(
    [rawSatellites, simulationTime],
    ([$raw, $time]) => {
        const sats = new Array($raw.length);
        for(let i = 0; i < $raw.length; i++) {
            const s = $raw[i];
            const state = propagate(s, $time);
            sats[i] = {
                ...s,
                position: state.position,
                velocity: state.velocity,
                period: calculateOrbitalPeriod(s.meanMotion) / 60,
                altitude: Math.sqrt(state.position.x**2 + state.position.y**2 + state.position.z**2) - 6371
            };
        }
        return sats;
    }
);

export const filteredSatellites = derived(
    [processedSatellites, searchQuery, filterSettings],
    ([$sats, $query, $filters]) => {
        const q = $query.toLowerCase();
        return $sats.filter(s => {
            if ($filters.minAlt > 0 && s.altitude < $filters.minAlt) return false;
            if ($filters.maxAlt < 2000 && s.altitude > $filters.maxAlt) return false;
            if (s.inclination < $filters.minInc || s.inclination > $filters.maxInc) return false;
            if (q && !s.name.toLowerCase().includes(q) && !s.noradId.toString().includes(q)) return false;
            return true;
        });
    }
);

export const comparisonData = derived(pinnedSatellites, ($pinned) => $pinned);
export const stats = derived(filteredSatellites, ($sats) => ({
    total: $sats.length,
    leo: $sats.filter(s => s.period < 128).length,
    meo: $sats.filter(s => s.period >= 128 && s.period < 1000).length,
    geo: $sats.filter(s => s.period >= 1000).length
}));

export const analysisResult = writable(null);
export const isAnalyzing = writable(false);