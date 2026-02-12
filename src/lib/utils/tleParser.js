export function parseTLE(tleJson) {
    try {
        const epochString = tleJson.EPOCH; 
        const epochTimestamp = new Date(epochString).getTime();
        
        return {
            name: tleJson.OBJECT_NAME || 'Unknown',
            noradId: parseInt(tleJson.NORAD_CAT_ID),
            meanMotion: parseFloat(tleJson.MEAN_MOTION),
            eccentricity: parseFloat(tleJson.ECCENTRICITY),
            inclination: parseFloat(tleJson.INCLINATION),
            raan: parseFloat(tleJson.RA_OF_ASC_NODE),
            argPerigee: parseFloat(tleJson.ARG_OF_PERICENTER),
            meanAnomaly: parseFloat(tleJson.MEAN_ANOMALY),
            bstar: parseFloat(tleJson.BSTAR),
            epoch: epochString,
            epochTimestamp: epochTimestamp,
            launchDate: tleJson.LAUNCH_DATE,
            objectType: tleJson.OBJECT_TYPE
        };
    } catch (e) {
        return null;
    }
}

export async function fetchStarlinkTLEs() {
    const res = await fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=json');
    if (!res.ok) throw new Error(res.statusText);
    const data = await res.json();
    return data.map(parseTLE).filter(s => s && s.noradId);
}