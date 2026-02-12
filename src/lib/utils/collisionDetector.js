import { calculateRelativeVelocity } from './orbitalMath';

export async function analyzePinnedCollisions(satellites) {
    const pairs = [];
    let minDistance = Infinity;
    
    for(let i=0; i<satellites.length; i++) {
        for(let j=i+1; j<satellites.length; j++) {
            const s1 = satellites[i];
            const s2 = satellites[j];
            
            const dx = s1.position.x - s2.position.x;
            const dy = s1.position.y - s2.position.y;
            const dz = s1.position.z - s2.position.z;
            const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
            
            minDistance = Math.min(minDistance, dist);
            
            if(dist < 50) {
                const relVel = calculateRelativeVelocity(s1.velocity, s2.velocity);
                const pc = 1 / (1 + (dist/0.01)**2); 
                
                pairs.push({
                    sat1: s1,
                    sat2: s2,
                    distance: dist,
                    relativeVelocity: relVel * 1000, 
                    probability: pc
                });
            }
        }
    }
    
    return {
        hasCollision: pairs.some(p => p.distance < 5),
        pairs: pairs.sort((a,b) => a.distance - b.distance),
        closestApproach: minDistance
    };
}