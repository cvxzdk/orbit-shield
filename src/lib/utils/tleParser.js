const MU = 398600.4418;
const TWO_PI = 2 * Math.PI;

export function parseTLE(tleJson) {
    try {
        return {
            name: tleJson.OBJECT_NAME || 'Unknown',
            noradId: parseInt(tleJson.NORAD_CAT_ID) || 0,
            meanMotion: parseFloat(tleJson.MEAN_MOTION) || 0,
            eccentricity: parseFloat(tleJson.ECCENTRICITY) / 1e7 || 0,
            inclination: parseFloat(tleJson.INCLINATION) || 0,
            raan: parseFloat(tleJson.RA_OF_ASC_NODE) || 0,
            argPerigee: parseFloat(tleJson.ARG_OF_PERICENTER) || 0,
            meanAnomaly: parseFloat(tleJson.MEAN_ANOMALY) || 0
        };
    } catch (error) {
        console.error('Error parsing TLE:', error);
        return null;
    }
}

export function tleToCartesian(tle) {
    try {
        const n = tle.meanMotion * TWO_PI / 86400;
        const a = Math.pow(MU / (n * n), 1/3);
        
        const M = tle.meanAnomaly * Math.PI / 180;
        const E = solveKepler(M, tle.eccentricity);
        
        const nu = 2 * Math.atan2(
            Math.sqrt(1 + tle.eccentricity) * Math.sin(E / 2),
            Math.sqrt(1 - tle.eccentricity) * Math.cos(E / 2)
        );
        
        const r = a * (1 - tle.eccentricity * tle.eccentricity) / (1 + tle.eccentricity * Math.cos(nu));
        
        const x_p = r * Math.cos(nu);
        const y_p = r * Math.sin(nu);
        
        const h = Math.sqrt(MU * a * (1 - tle.eccentricity * tle.eccentricity));
        const vx_p = -MU / h * Math.sin(nu);
        const vy_p = MU / h * (tle.eccentricity + Math.cos(nu));
        
        const i = tle.inclination * Math.PI / 180;
        const omega = tle.argPerigee * Math.PI / 180;
        const Omega = tle.raan * Math.PI / 180;
        
        const position = rotateToECI(x_p, y_p, 0, i, omega, Omega);
        const velocity = rotateToECI(vx_p, vy_p, 0, i, omega, Omega);
        
        return { position, velocity };
    } catch (error) {
        console.error('Error converting TLE to Cartesian:', error);
        return {
            position: { x: 0, y: 0, z: 0 },
            velocity: { x: 0, y: 0, z: 0 }
        };
    }
}

function solveKepler(M, e, tol = 1e-8, maxIter = 10) {
    let E = M;
    for (let i = 0; i < maxIter; i++) {
        const f = E - e * Math.sin(E) - M;
        const fp = 1 - e * Math.cos(E);
        const E_new = E - f / fp;
        if (Math.abs(E_new - E) < tol) return E_new;
        E = E_new;
    }
    return E;
}

function rotateToECI(x, y, z, i, omega, Omega) {
    const cos_omega = Math.cos(-omega);
    const sin_omega = Math.sin(-omega);
    const x1 = cos_omega * x - sin_omega * y;
    const y1 = sin_omega * x + cos_omega * y;
    const z1 = z;
    
    const cos_i = Math.cos(-i);
    const sin_i = Math.sin(-i);
    const x2 = x1;
    const y2 = cos_i * y1 - sin_i * z1;
    const z2 = sin_i * y1 + cos_i * z1;
    
    const cos_Omega = Math.cos(-Omega);
    const sin_Omega = Math.sin(-Omega);
    const x3 = cos_Omega * x2 - sin_Omega * y2;
    const y3 = sin_Omega * x2 + cos_Omega * y2;
    const z3 = z2;
    
    return { x: x3, y: y3, z: z3 };
}

export async function fetchStarlinkTLEs() {
    try {
        const response = await fetch(
            'https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=json',
            {
                signal: AbortSignal.timeout(10000) // 10 second timeout
            }
        );
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const tleData = await response.json();
        
        if (!Array.isArray(tleData) || tleData.length === 0) {
            throw new Error('Invalid TLE data received');
        }
        
        const satellites = [];
        
        for (const tleJson of tleData.slice(0, 500)) {
            const tle = parseTLE(tleJson);
            if (!tle) continue;
            
            const state = tleToCartesian(tle);
            
            // Validate position
            if (isNaN(state.position.x) || isNaN(state.position.y) || isNaN(state.position.z)) {
                console.warn(`Invalid position for satellite ${tle.name}`);
                continue;
            }
            
            satellites.push({
                ...tle,
                position: state.position,
                velocity: state.velocity,
                atRisk: false
            });
        }
        
        return satellites;
    } catch (error) {
        console.error('Failed to fetch TLEs:', error);
        throw error;
    }
}