const COLLISION_THRESHOLD = 5; // km
const GRID_SIZE = 1000; // km - adjust based on satellite distribution

class SpatialGrid {
    constructor(gridSize) {
        this.gridSize = gridSize;
        this.grid = new Map();
    }
    
    getKey(position) {
        const x = Math.floor(position.x / this.gridSize);
        const y = Math.floor(position.y / this.gridSize);
        const z = Math.floor(position.z / this.gridSize);
        return `${x},${y},${z}`;
    }
    
    clear() {
        this.grid.clear();
    }
    
    insert(satellite) {
        const key = this.getKey(satellite.position);
        if (!this.grid.has(key)) {
            this.grid.set(key, []);
        }
        this.grid.get(key).push(satellite);
    }
    
    getNearby(position) {
        const nearby = [];
        const baseX = Math.floor(position.x / this.gridSize);
        const baseY = Math.floor(position.y / this.gridSize);
        const baseZ = Math.floor(position.z / this.gridSize);
        
        // Check current cell and 26 neighboring cells
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                for (let dz = -1; dz <= 1; dz++) {
                    const key = `${baseX + dx},${baseY + dy},${baseZ + dz}`;
                    if (this.grid.has(key)) {
                        nearby.push(...this.grid.get(key));
                    }
                }
            }
        }
        return nearby;
    }
}

const spatialGrid = new SpatialGrid(GRID_SIZE);

export function calculateDistance(pos1, pos2) {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    const dz = pos2.z - pos1.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function checkInitialCollisionRisks(satellites) {
    spatialGrid.clear();
    
    // Populate spatial grid
    satellites.forEach(sat => {
        sat.atRisk = false;
        spatialGrid.insert(sat);
    });
    
    let riskCount = 0;
    const checked = new Set();
    
    // Check collisions only with nearby satellites
    satellites.forEach(sat => {
        const nearby = spatialGrid.getNearby(sat.position);
        
        nearby.forEach(other => {
            if (sat.noradId === other.noradId) return;
            
            // Create unique pair key to avoid checking same pair twice
            const pairKey = [sat.noradId, other.noradId].sort().join('-');
            if (checked.has(pairKey)) return;
            checked.add(pairKey);
            
            const distance = calculateDistance(sat.position, other.position);
            
            if (distance < COLLISION_THRESHOLD) {
                sat.atRisk = true;
                other.atRisk = true;
            }
        });
        
        if (sat.atRisk) riskCount++;
    });
    
    return satellites;
}

export async function analyzePinnedCollisions(pinnedSatellites) {
    // Simulate realistic computation time based on number of satellites
    const computationTime = Math.min(pinnedSatellites.length * 100, 2000);
    await new Promise(resolve => setTimeout(resolve, computationTime));
    
    let hasCollision = false;
    const collisionPairs = [];
    
    for (let i = 0; i < pinnedSatellites.length; i++) {
        for (let j = i + 1; j < pinnedSatellites.length; j++) {
            const sat1 = pinnedSatellites[i];
            const sat2 = pinnedSatellites[j];
            const distance = calculateDistance(sat1.position, sat2.position);
            
            if (distance < COLLISION_THRESHOLD) {
                hasCollision = true;
                collisionPairs.push({ sat1, sat2, distance });
            }
        }
    }
    
    return {
        hasCollision,
        pairs: collisionPairs,
        timestamp: Date.now(),
        analyzedCount: pinnedSatellites.length
    };
}