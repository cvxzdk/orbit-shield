import { get } from 'svelte/store';
import { isPaused, simulationSpeed, simulationTime, visualizationMode, pinnedSatellites } from './satelliteStore';

let handler = null;

export function initKeyboardShortcuts() {
    // Remove existing if any (HMR safety)
    if (handler) {
        window.removeEventListener('keydown', handler);
    }
    
    handler = (e) => {
        // Ignore if typing in input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
        
        switch(e.key) {
            case ' ': // Space - pause/resume
                e.preventDefault();
                isPaused.update(p => !p);
                break;
                
            case 'r': // R - reset time
            case 'R':
                simulationTime.set(new Date());
                break;
                
            case '+':
            case '=': // Increase speed
                e.preventDefault();
                simulationSpeed.update(s => Math.min(s + 10, 1000));
                break;
                
            case '-':
            case '_': // Decrease speed
                e.preventDefault();
                simulationSpeed.update(s => Math.max(s - 10, -100));
                break;
                
            case 'ArrowRight': // Step forward
                e.preventDefault();
                simulationTime.update(t => new Date(t.getTime() + 60000));
                break;
                
            case 'ArrowLeft': // Step back
                e.preventDefault();
                simulationTime.update(t => new Date(t.getTime() - 60000));
                break;
                
            case '1': // Normal view
                visualizationMode.set('normal');
                break;
                
            case '2': // Heatmap
                visualizationMode.set('heatmap');
                break;
                
            case '3': // Altitude
                visualizationMode.set('altitude');
                break;
                
            case 'Escape': // Clear all pins
                pinnedSatellites.set([]);
                break;
        }
    };
    
    window.addEventListener('keydown', handler);
    
    // Return cleanup function
    return () => {
        if (handler) {
            window.removeEventListener('keydown', handler);
            handler = null;
        }
    };
}