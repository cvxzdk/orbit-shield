import { propagate } from './orbitalMath';
import { get } from 'svelte/store';
import { simulationTime } from './satelliteStore';

export async function analyzePinnedCollisions(satellites) {
    if (!satellites || satellites.length < 2) {
        return { hasCollision: false, pairs: [], closestApproach: Infinity };
    }
    
    const currentTime = get(simulationTime);
    const pairs = [];
    let minDistance = Infinity;
    
    // Propagate all satellites to current time
    const propagated = satellites.map(sat => {
        // Use original TLE data if available, otherwise use sat directly
        const tleData = sat._tle || sat;
        try {
            const state = propagate(tleData, currentTime);
            return {
                ...sat,
                position: state.position,
                velocity: state.velocity
            };
        } catch (e) {
            console.error('Propagation failed:', sat.name, e);
            return null;
        }
    }).filter(Boolean); // Remove nulls
    
    if (propagated.length < 2) {
        return { hasCollision: false, pairs: [], closestApproach: Infinity };
    }
    
    for(let i = 0; i < propagated.length; i++) {
        for(let j = i + 1; j < propagated.length; j++) {
            const s1 = propagated[i];
            const s2 = propagated[j];
            
            if (!s1.position || !s2.position) continue;
            
            const dx = s1.position.x - s2.position.x;
            const dy = s1.position.y - s2.position.y;
            const dz = s1.position.z - s2.position.z;
            const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
            
            minDistance = Math.min(minDistance, dist);
            
            if(dist < 50) {
                const relVel = calculateRelativeVelocity(s1.velocity, s2.velocity);
                const pc = 1 / (1 + Math.pow(dist / 0.01, 2));
                
                pairs.push({
                    sat1: s1,
                    sat2: s2,
                    distance: dist,
                    relativeVelocity: relVel * 1000,
                    probability: Math.min(pc, 1.0)
                });
            }
        }
    }
    
    return {
        hasCollision: pairs.some(p => p.distance < 5),
        pairs: pairs.sort((a, b) => a.distance - b.distance),
        closestApproach: minDistance === Infinity ? 999999 : minDistance
    };
}

function calculateRelativeVelocity(vel1, vel2) {
    if (!vel1 || !vel2) return 0;
    const dx = vel1.x - vel2.x;
    const dy = vel1.y - vel2.y;
    const dz = vel1.z - vel2.z;
    return Math.sqrt(dx*dx + dy*dy + dz*dz);
}