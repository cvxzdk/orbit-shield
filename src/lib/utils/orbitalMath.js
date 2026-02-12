export const EARTH_RADIUS = 6371;
export const MU = 398600.4418;
export const J2 = 1.08263e-3;
const DAY_SEC = 86400;

export function solveKepler(M, e) {
    let E = M;
    for (let i = 0; i < 10; i++) {
        const d = E - e * Math.sin(E) - M;
        if (Math.abs(d) < 1e-8) break;
        E = E - d / (1 - e * Math.cos(E));
    }
    return E;
}

export function getGMST(date) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const t = (jd - 2451545.0) / 36525.0;
    let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + t * t * (0.000387933 - t / 38710000.0);
    return ((gmst % 360) + 360) % 360;
}

export function propagate(tle, date) {
    const dt = (date.getTime() - tle.epochTimestamp) / 1000;
    const n0 = tle.meanMotion * 2 * Math.PI / DAY_SEC;
    const a0 = Math.pow(MU / (n0 * n0), 1/3);
    
    const M = (tle.meanAnomaly * Math.PI / 180 + n0 * dt) % (2 * Math.PI);
    const E = solveKepler(M, tle.eccentricity);
    
    const v = 2 * Math.atan2(
        Math.sqrt(1 + tle.eccentricity) * Math.sin(E / 2),
        Math.sqrt(1 - tle.eccentricity) * Math.cos(E / 2)
    );
    const r = a0 * (1 - tle.eccentricity ** 2) / (1 + tle.eccentricity * Math.cos(v));
    
    const nodePrecession = -1.5 * n0 * J2 * (EARTH_RADIUS / a0) ** 2 * Math.cos(tle.inclination * Math.PI / 180) * dt;
    const perigeePrecession = 0.75 * n0 * J2 * (EARTH_RADIUS / a0) ** 2 * (4 - 5 * Math.sin(tle.inclination * Math.PI / 180) ** 2) * dt;
    
    const u = (tle.argPerigee * Math.PI / 180 + v + perigeePrecession);
    const raan = (tle.raan * Math.PI / 180 + nodePrecession);
    const i = tle.inclination * Math.PI / 180;
    
    const x = r * (Math.cos(u) * Math.cos(raan) - Math.sin(u) * Math.sin(raan) * Math.cos(i));
    const y = r * (Math.cos(u) * Math.sin(raan) + Math.sin(u) * Math.cos(raan) * Math.cos(i));
    const z = r * (Math.sin(u) * Math.sin(i));
    
    const p = a0 * (1 - tle.eccentricity ** 2);
    const h = Math.sqrt(MU * p);
    
    const vr = (MU / h) * tle.eccentricity * Math.sin(v);
    const vt = (h / r);
    
    const vx = vr * (x/r) + vt * (-Math.sin(u) * Math.cos(raan) - Math.cos(u) * Math.sin(raan) * Math.cos(i));
    const vy = vr * (y/r) + vt * (-Math.sin(u) * Math.sin(raan) + Math.cos(u) * Math.cos(raan) * Math.cos(i));
    const vz = vr * (z/r) + vt * (Math.cos(u) * Math.sin(i));

    return { position: { x, y, z }, velocity: { x: vx, y: vy, z: vz } };
}

export function eciToGeodetic(position, gmst) {
    const theta = gmst * Math.PI / 180;
    const x = position.x * Math.cos(theta) + position.y * Math.sin(theta);
    const y = -position.x * Math.sin(theta) + position.y * Math.cos(theta);
    const z = position.z;
    
    const r = Math.sqrt(x*x + y*y);
    const lon = Math.atan2(y, x) * 180 / Math.PI;
    const lat = Math.atan2(z, r) * 180 / Math.PI;
    const alt = Math.sqrt(x*x + y*y + z*z) - EARTH_RADIUS;
    
    return { lat, lon, alt };
}

export function calculateRelativeVelocity(v1, v2) {
    const dx = v1.x - v2.x;
    const dy = v1.y - v2.y;
    const dz = v1.z - v2.z;
    return Math.sqrt(dx*dx + dy*dy + dz*dz);
}

export function calculateOrbitalPeriod(meanMotion) {
    return 86400 / meanMotion;
}