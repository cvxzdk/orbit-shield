const COLLISION_THRESHOLD = 5; // km

export function calculateDistance(pos1, pos2) {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    const dz = pos2.z - pos1.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function checkInitialCollisionRisks(satellites) {
    let riskCount = 0;
    
    for (let i = 0; i < satellites.length; i++) {
        satellites[i].atRisk = false;
        
        for (let j = i + 1; j < satellites.length; j++) {
            const distance = calculateDistance(satellites[i].position, satellites[j].position);
            
            if (distance < COLLISION_THRESHOLD) {
                satellites[i].atRisk = true;
                satellites[j].atRisk = true;
            }
        }
        
        if (satellites[i].atRisk) riskCount++;
    }
    
    return satellites;
}

export async function analyzePinnedCollisions(pinnedSatellites) {
    // Simulate analysis delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    let hasCollision = false;
    let collisionPairs = [];
    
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
        timestamp: Date.now()
    };
}