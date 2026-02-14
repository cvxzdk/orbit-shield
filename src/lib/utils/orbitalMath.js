const MU = 398600.4418; // Earth's gravitational constant (km^3/s^2)

/**
 * Get Greenwich Mean Sidereal Time for Earth rotation
 */
export function getGMST(date) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const t = (jd - 2451545.0) / 36525.0;
    let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t;
    return gmst % 360;
}

/**
 * Calculates the satellite's position in 3D space (ECI)
 */
export function getSatellitePosition(sat, time = new Date()) {
    const deg2rad = Math.PI / 180;
    
    // 1. Mean Motion (rev/day) to semi-major axis (a)
    const n = (sat.meanMotion * 2 * Math.PI) / 86400; 
    const a = Math.pow(MU / (n * n), 1/3);

    // 2. Mean Anomaly at current time
    let M = sat.meanAnomaly * deg2rad;

    // 3. Solve Kepler's Equation for Eccentric Anomaly (E)
    let E = M;
    for (let i = 0; i < 5; i++) {
        E = M + sat.eccentricity * Math.sin(E);
    }

    // 4. Position in orbital plane
    const xOrb = a * (Math.cos(E) - sat.eccentricity);
    const yOrb = a * Math.sqrt(1 - sat.eccentricity ** 2) * Math.sin(E);

    // 5. Rotate to Earth-Centered Inertial (ECI) coordinates
    const i = sat.inclination * deg2rad;
    const raan = sat.raan * deg2rad;
    const argP = sat.argPerigee * deg2rad;

    const cosR = Math.cos(raan), sinR = Math.sin(raan);
    const cosA = Math.cos(argP), sinA = Math.sin(argP);
    const cosI = Math.cos(i), sinI = Math.sin(i);

    const x = (cosR * cosA - sinR * sinA * cosI) * xOrb + (-cosR * sinA - sinR * cosA * cosI) * yOrb;
    const y = (sinR * cosA + cosR * sinA * cosI) * xOrb + (-sinR * sinA + cosR * cosA * cosI) * yOrb;
    const z = (sinA * sinI) * xOrb + (cosA * sinI) * yOrb;

    return { x, y, z };
}

/**
 * Propagate satellite to given time with velocity
 */
export function propagate(sat, time) {
    const position = getSatellitePosition(sat, time);
    
    // Calculate velocity (simplified circular orbit approximation)
    const r = Math.sqrt(position.x**2 + position.y**2 + position.z**2);
    const v = Math.sqrt(MU / r);
    
    return {
        position,
        velocity: {
            x: -position.y * v / r,
            y: position.x * v / r,
            z: position.z * 0.1 // Simplified z-component
        }
    };
}

/**
 * Calculate orbital period from mean motion
 */
export function calculateOrbitalPeriod(meanMotion) {
    if (!meanMotion) return 0;
    return 1440 / meanMotion; // Period in minutes
}

/**
 * Calculate relative velocity magnitude between two satellites
 */
export function calculateRelativeVelocity(vel1, vel2) {
    const dx = vel1.x - vel2.x;
    const dy = vel1.y - vel2.y;
    const dz = vel1.z - vel2.z;
    return Math.sqrt(dx*dx + dy*dy + dz*dz);
}