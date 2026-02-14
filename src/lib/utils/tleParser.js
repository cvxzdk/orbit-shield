// Cache mechanism to avoid hitting Celestrak too often
let cache = null;
let cacheTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function parseTLE(tleString) {
    const lines = tleString.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const satellites = [];

    for (let i = 0; i < lines.length; i += 3) {
        const name = lines[i];
        const line1 = lines[i + 1];
        const line2 = lines[i + 2];
        
        if (!line1 || !line2 || !line1.startsWith('1 ') || !line2.startsWith('2 ')) {
            console.warn('Invalid TLE entry at line', i);
            continue;
        }

        try {
            satellites.push({
                name: name || 'UNKNOWN',
                noradId: line2.substring(2, 7).trim(),
                inclination: parseFloat(line2.substring(8, 16)),
                raan: parseFloat(line2.substring(17, 25)),
                eccentricity: parseFloat("0." + line2.substring(26, 33)),
                argPerigee: parseFloat(line2.substring(34, 42)),
                meanAnomaly: parseFloat(line2.substring(43, 51)),
                meanMotion: parseFloat(line2.substring(52, 63))
            });
        } catch (e) {
            console.error('Failed to parse TLE entry:', name, e);
        }
    }
    return satellites;
}

export async function fetchStarlinkTLEs() {
    // Check cache first
    const now = Date.now();
    if (cache && (now - cacheTime) < CACHE_DURATION) {
        console.log('📦 Using cached TLE data');
        return cache;
    }

    try {
        // FIXED: Removed trailing space from URL
        const response = await fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=tle', {
            method: 'GET',
            headers: {
                'Accept': 'text/plain'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const text = await response.text();
        
        if (!text || text.length < 100) {
            throw new Error('Empty or invalid response');
        }
        
        const satellites = parseTLE(text);
        
        if (satellites.length === 0) {
            throw new Error('No valid satellites parsed');
        }
        
        // Update cache
        cache = satellites;
        cacheTime = now;
        
        console.log(`✅ Loaded ${satellites.length} satellites from Celestrak`);
        return satellites;
        
    } catch (error) {
        console.error('❌ TLE fetch failed:', error);
        
        // Return mock data as fallback
        return generateMockSatellites(100);
    }
}

function generateMockSatellites(count) {
    console.log('🧪 Using mock satellite data');
    const satellites = [];
    
    for (let i = 0; i < count; i++) {
        satellites.push({
            name: `STARLINK-${1000 + i}`,
            noradId: String(40000 + i),
            inclination: 53 + Math.random() * 2,
            raan: Math.random() * 360,
            eccentricity: 0.0001 + Math.random() * 0.0002,
            argPerigee: Math.random() * 360,
            meanAnomaly: Math.random() * 360,
            meanMotion: 15.19 + Math.random() * 0.2
        });
    }
    
    return satellites;
}

// Clear cache (useful for manual refresh)
export function clearTLECache() {
    cache = null;
    cacheTime = 0;
}