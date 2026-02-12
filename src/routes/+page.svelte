<script>
    import { onMount } from 'svelte';
    import Scene3D from '$lib/components/Scene3D.svelte';
    import ControlPanel from '$lib/components/ControlPanel.svelte';
    import StatsOverlay from '$lib/components/StatsOverlay.svelte';
    import ResultNotification from '$lib/components/ResultNotification.svelte';
    import { fetchStarlinkTLEs } from '$lib/utils/tleParser';
    import { rawSatellites, simulationTime, simulationSpeed, isPaused } from '$lib/utils/satelliteStore';

    let loaded = false;

    onMount(async () => {
        const sats = await fetchStarlinkTLEs();
        rawSatellites.set(sats);
        loaded = true;
        
        setInterval(() => {
            isPaused.subscribe(p => {
                if (!p) {
                    simulationSpeed.subscribe(speed => {
                        simulationTime.update(t => new Date(t.getTime() + 16 * speed * 100));
                    })();
                }
            })();
        }, 16);
    });
</script>

<div class="app">
    {#if !loaded}
        <div class="loading">INITIALIZING ORBITAL ENGINE...</div>
    {:else}
        <div class="viewport">
            <Scene3D />
            <StatsOverlay />
            <ResultNotification />
        </div>
        <div class="sidebar">
            <ControlPanel />
        </div>
    {/if}
</div>

<style>
    :global(body) { margin: 0; background: #000; font-family: 'Segoe UI', sans-serif; overflow: hidden; }
    .app { display: grid; grid-template-columns: 1fr 400px; height: 100vh; }
    .viewport { position: relative; }
    .loading { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; color: #6496ff; font-family: monospace; letter-spacing: 5px; }
</style>