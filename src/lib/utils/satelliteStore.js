import { writable, derived } from 'svelte/store';
import { propagate, calculateOrbitalPeriod } from './orbitalMath';

// Core Data
export const rawSatellites = writable([]);
export const simulationTime = writable(new Date());
export const simulationSpeed = writable(1);
export const isPaused = writable(false);

// UI State
export const sidebarExpanded = writable(false); // Narrow vs Wide Sidebar
export const panelOpen = writable(true);        // Is the content panel visible?
export const activePanel = writable('search');  // Tab: controls, search, data, analysis

// Search & Drag-n-Drop
export const searchQuery = writable('');
export const analysisCandidates = writable([]);
export const analysisResult = writable(null);

// Math: Process positions for the 3D globe
export const processedSatellites = derived(
    [rawSatellites, simulationTime],
    ([$raw, $time]) => {
        return $raw.map(s => {
            const state = propagate(s, $time);
            return {
                ...s,
                position: state.position,
                altitude: Math.sqrt(state.position.x**2 + state.position.y**2 + state.position.z**2) - 6371
            };
        });
    }
);

// Filtered list for the Search UI
export const filteredSatellites = derived(
    [processedSatellites, searchQuery],
    ([$sats, $query]) => {
        const q = $query.toLowerCase();
        if (!q) return $sats; // REMOVED SLICE - Returns all 5000+
        return $sats.filter(s => 
            s.name.toLowerCase().includes(q) || s.noradId.toString().includes(q)
        );
    }
);