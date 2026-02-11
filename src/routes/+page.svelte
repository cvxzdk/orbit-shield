<script>
    import { onMount } from 'svelte';
    import Scene3D from '$lib/components/Scene3D.svelte';
    import ControlPanel from '$lib/components/ControlPanel.svelte';
    import StatsOverlay from '$lib/components/StatsOverlay.svelte';
    import ResultNotification from '$lib/components/ResultNotification.svelte';
    import { satellites } from '$lib/utils/satelliteStore';
    import { fetchStarlinkTLEs } from '$lib/utils/tleParser';
    import { checkInitialCollisionRisks } from '$lib/utils/collisionDetector';

    let sceneComponent;
    let controlPanelComponent;

    onMount(async () => {
        const sats = await fetchStarlinkTLEs();
        const satsWithRisk = checkInitialCollisionRisks(sats);
        satellites.set(satsWithRisk);

        if (controlPanelComponent && sceneComponent) {
            controlPanelComponent.setSceneRef(sceneComponent);
        }
    });
</script>

<svelte:head>
    <title>Satellite Collision Detector</title>
</svelte:head>

<div class="app-container">
    <div class="scene-wrapper">
        <Scene3D bind:this={sceneComponent} />
        <StatsOverlay />
    </div>
    
    <div class="panel-wrapper">
        <ControlPanel bind:this={controlPanelComponent} />
    </div>
</div>

<ResultNotification />

<style>
    :global(body) {
        margin: 0;
        padding: 0;
        overflow: hidden;
        background: linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    }

    .app-container {
        display: grid;
        grid-template-columns: 1fr 380px;
        height: 100vh;
        width: 100vw;
    }

    .scene-wrapper {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
    }

    .panel-wrapper {
        height: 100%;
        overflow: hidden;
    }
</style>
