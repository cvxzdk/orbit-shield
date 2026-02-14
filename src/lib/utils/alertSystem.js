import { writable, get } from 'svelte/store';
import { analyzePinnedCollisions } from './collisionDetector';
import { pinnedSatellites, simulationTime } from './satelliteStore';
import { browser } from '$app/environment';

export const alerts = writable([]);
export const monitoringEnabled = writable(false);
export const lastCheckTime = writable(null);
export const checkInterval = writable(60);

let monitorInterval = null;
let notificationPermission = 'default';

export async function requestNotificationPermission() {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (notificationPermission === 'default') {
        const result = await Notification.requestPermission();
        notificationPermission = result;
        return result === 'granted';
    }
    return notificationPermission === 'granted';
}

export function startMonitoring() {
    if (monitorInterval) return;
    
    monitoringEnabled.set(true);
    
    monitorInterval = setInterval(async () => {
        const pinned = get(pinnedSatellites);
        
        if (pinned.length < 2) return;
        
        try {
            // Pass the pinned satellites directly - they have the TLE data
            const result = await analyzePinnedCollisions(pinned);
            lastCheckTime.set(new Date());
            
            if (result.hasCollision || result.pairs.length > 0) {
                const alert = {
                    id: Date.now(),
                    timestamp: new Date(),
                    severity: result.hasCollision ? 'CRITICAL' : 
                             result.closestApproach < 10 ? 'HIGH' : 
                             result.closestApproach < 25 ? 'MEDIUM' : 'LOW',
                    pairs: result.pairs,
                    closestApproach: result.closestApproach,
                    dismissed: false
                };
                
                alerts.update(list => [alert, ...list].slice(0, 50));
                
                if (notificationPermission === 'granted' && typeof window !== 'undefined') {
                    try {
                        new Notification('🚨 Collision Risk Detected', {
                            body: `Closest approach: ${result.closestApproach.toFixed(2)}km`,
                            tag: 'collision-alert',
                            requireInteraction: result.hasCollision
                        });
                    } catch (e) {
                        console.warn('Notification failed:', e);
                    }
                }
            }
        } catch (error) {
            console.error('Monitoring check failed:', error);
        }
    }, get(checkInterval) * 1000);
}

export function stopMonitoring() {
    if (monitorInterval) {
        clearInterval(monitorInterval);
        monitorInterval = null;
    }
    monitoringEnabled.set(false);
}

export function dismissAlert(id) {
    alerts.update(list => 
        list.map(a => a.id === id ? {...a, dismissed: true} : a)
    );
}

export function clearAllAlerts() {
    alerts.set([]);
}

// Request permission only when monitoring starts, not on load

if (browser) {
    window.addEventListener('beforeunload', stopMonitoring);
}