<script>
    import { onMount } from 'svelte';
    import Sidebar from '$lib/components/Sidebar.svelte';
    import SidePanel from '$lib/components/SidePanel.svelte';
    import Scene3D from '$lib/components/Scene3D.svelte';
    import ResultNotification from '$lib/components/ResultNotification.svelte';
    import { fetchStarlinkTLEs } from '$lib/utils/tleParser';
    import { rawSatellites, simulationTime, panelOpen } from '$lib/utils/satelliteStore';

    let ready = false;

    onMount(async () => {
        const data = await fetchStarlinkTLEs();
        rawSatellites.set(data);
        ready = true;
        
        setInterval(() => {
            simulationTime.update(t => new Date(t.getTime() + 1000));
        }, 100);
    });
</script>

<div class="app-container">
    {#if ready}
        <main class="globe-container">
            <Scene3D />
        </main>

        <div class="ui-layer">
            <Sidebar />
            <div class="panel-slider" class:open={$panelOpen}>
                <SidePanel />
            </div>
        </div>

        <ResultNotification />
    {:else}
        <div class="loading">LOADING GLOBAL CONSTELLATION...</div>
    {/if}
</div>

<style>
    :global(body) { 
        margin: 0; 
        background: #000; 
        font-family: 'Inter', sans-serif; 
        overflow: hidden; 
    }

    .app-container {
        position: relative;
        width: 100vw;
        height: 100vh;
    }

    /* The 3D scene takes 100% space at all times */
    .globe-container {
        position: absolute;
        inset: 0;
        z-index: 0;
    }

    /* UI elements float on top */
    .ui-layer {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        display: flex;
        pointer-events: none; /* Allows clicking through empty UI space to the globe */
        z-index: 10;
    }

    .ui-layer > :global(*) {
        pointer-events: auto; /* Re-enable clicks for sidebar and panel */
    }

    .panel-slider {
        width: 0;
        height: 100%;
        overflow: hidden;
        transition: width 0.4s cubic-bezier(0.075, 0.82, 0.165, 1);
        background: rgba(15, 23, 42, 0.9);
        backdrop-filter: blur(12px);
        border-right: 1px solid rgba(255, 255, 255, 0.1);
    }

    .panel-slider.open {
        width: 350px;
    }

    .loading {
        position: fixed; inset: 0; display: flex; align-items: center; 
        justify-content: center; color: #6496ff; letter-spacing: 4px;
    }
</style>