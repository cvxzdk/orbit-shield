import { writable, derived } from 'svelte/store';

export const satellites = writable([]);
export const pinnedSatellites = writable([]);
export const searchQuery = writable('');
export const isAnalyzing = writable(false);
export const analysisResult = writable(null);

export const filteredSatellites = derived(
    [satellites, searchQuery],
    ([$satellites, $searchQuery]) => {
        if (!$searchQuery) return $satellites;
        const query = $searchQuery.toLowerCase();
        return $satellites.filter(sat => 
            sat.name.toLowerCase().includes(query) ||
            sat.noradId.toString().includes(query)
        );
    }
);

export const availableSatellites = derived(
    [filteredSatellites, pinnedSatellites],
    ([$filtered, $pinned]) => {
        return $filtered.filter(sat => 
            !$pinned.find(pinned => pinned.noradId === sat.noradId)
        );
    }
);

export const satellitesAtRisk = derived(
    satellites,
    ($satellites) => $satellites.filter(sat => sat.atRisk).length
);

export const totalSatellites = derived(
    satellites,
    ($satellites) => $satellites.length
);

export const pinnedCount = derived(
    pinnedSatellites,
    ($pinnedSatellites) => $pinnedSatellites.length
);