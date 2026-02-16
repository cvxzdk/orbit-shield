<script>
    import Navigation from '$lib/components/Navigation.svelte';
    import '../styles/global.css';
    import { onMount } from 'svelte';
    import { initKeyboardShortcuts } from '$lib/utils/keyboardShortcuts';
    
    let cleanupKeyboard;
    
    onMount(() => {
        cleanupKeyboard = initKeyboardShortcuts();
        return () => {
            if (cleanupKeyboard) cleanupKeyboard();
        };
    });
</script>

<div class="app-layout">
    <Navigation />
    <main class="main-content">
        <slot />
    </main>
</div>

<style>
    .app-layout {
        width: 100%;
        height: 100vh;
        display: flex;
        flex-direction: column;
    }
    
    .main-content {
        flex: 1;
        margin-top: var(--navbar-height);
        overflow: hidden;
        position: relative;
    }
</style>
