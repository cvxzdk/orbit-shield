import { writable, derived, get as svelteGet } from 'svelte/store';
import { propagate, calculateOrbitalPeriod } from './orbitalMath';
import { browser } from '$app/environment';

// Core State
export const rawSatellites = writable([]);
export const simulationTime = writable(new Date());
export const simulationSpeed = writable(1);
export const isPaused = writable(false);

// UI State
export const selectedSatellite = writable(null);
export const pinnedSatellites = writable([]);
export const searchQuery = writable('');
export const visualizationMode = writable('normal');

// Analysis State
export const analysisResult = writable(null);

// Simulation ticker - MUST be after store definitions
if (browser) {
    let lastTime = Date.now();
    const ticker = setInterval(() => {
        // Use svelteGet directly
        const paused = svelteGet(isPaused);
        if (!paused) {
            const now = Date.now();
            const speed = svelteGet(simulationSpeed);
            if (speed !== 0) {
                const delta = (now - lastTime) * speed;
                simulationTime.update(t => new Date(t.getTime() + delta));
            }
            lastTime = now;
        } else {
            lastTime = Date.now();
        }
    }, 1000 / 30);
}

// Optimized derived store
export const filteredSatellites = derived(
    [rawSatellites, simulationTime, searchQuery],
    ([$raw, $time, $query], set) => {
        if (!browser) {
            set([]);
            return;
        }
        
        let frameId;
        const compute = () => {
            let candidates = $raw;
            if ($query) {
                const q = $query.toLowerCase();
                candidates = $raw.filter(s => 
                    s.name?.toLowerCase().includes(q) || 
                    s.noradId?.toString().includes(q)
                );
            }

            const limited = candidates.slice(0, 100);
            const result = limited.map(s => {
                try {
                    const state = propagate(s, $time);
                    const r2 = state.position.x**2 + state.position.y**2 + state.position.z**2;
                    
                    return {
                        ...s,
                        position: state.position,
                        velocity: state.velocity,
                        altitude: Math.sqrt(r2) - 6371,
                        period: calculateOrbitalPeriod(s.meanMotion),
                        // Keep original TLE data for re-propagation
                        _tle: {
                            inclination: s.inclination,
                            raan: s.raan,
                            eccentricity: s.eccentricity,
                            argPerigee: s.argPerigee,
                            meanAnomaly: s.meanAnomaly,
                            meanMotion: s.meanMotion
                        }
                    };
                } catch (e) {
                    console.warn('Propagation failed for', s.name, e);
                    return { ...s, altitude: 0, period: 0, error: true };
                }
            });
            
            set(result);
        };
        
        cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(compute);
        
        return () => cancelAnimationFrame(frameId);
    },
    []
);

export const stats = derived(rawSatellites, ($sats) => ({
    total: $sats.length,
    leo: $sats.filter(s => {
        const period = calculateOrbitalPeriod(s.meanMotion);
        return period > 0 && period < 128;
    }).length
}));