<script>
    import { page } from '$app/stores';
    
    const navItems = [
        { href: '/', label: 'Monitor', icon: '🛰️' },
        { href: '/analytics', label: 'Analytics', icon: '📊' },
        { href: '/tracking', label: 'Tracking', icon: '🗺️' },
        { href: '/about', label: 'About', icon: 'ℹ️' },
        { href: '/docs', label: 'Docs', icon: '📖' },
        { href: '/settings', label: 'Settings', icon: '⚙️' }
    ];
    
    $: currentPath = $page.url.pathname;
</script>

<nav class="navbar">
    <div class="navbar-container">
        <div class="navbar-brand">
            <div class="logo">🛰️</div>
            <div class="brand-text">
                <div class="title">KESSLER</div>
                <div class="subtitle">Orbital Monitor</div>
            </div>
        </div>
        
        <div class="nav-links">
            {#each navItems as item}
                <a 
                    href={item.href} 
                    class="nav-link" 
                    class:active={currentPath === item.href}
                    data-sveltekit-preload-data="hover"
                >
                    <span class="nav-icon">{item.icon}</span>
                    <span class="nav-label">{item.label}</span>
                </a>
            {/each}
        </div>
        
        <div class="navbar-actions">
            <button class="icon-button" title="Notifications">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
            </button>
            <button class="icon-button" title="User Settings">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <circle cx="12" cy="12" r="3"/>
                </svg>
            </button>
        </div>
    </div>
</nav>

<style>
    .navbar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: var(--navbar-height);
        background: var(--bg-glass);
        backdrop-filter: var(--blur-md) saturate(180%);
        -webkit-backdrop-filter: var(--blur-md) saturate(180%);
        border-bottom: 1px solid var(--border-color-primary);
        z-index: var(--z-dropdown);
    }
    
    .navbar-container {
        height: 100%;
        max-width: 100%;
        padding: 0 var(--space-6);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-6);
    }
    
    .navbar-brand {
        display: flex;
        align-items: center;
        gap: var(--space-3);
    }
    
    .logo {
        font-size: 28px;
        filter: drop-shadow(0 4px 12px rgba(100, 150, 255, 0.5));
    }
    
    .brand-text .title {
        font-size: var(--font-size-lg);
        font-weight: var(--font-weight-bold);
        letter-spacing: -0.5px;
        background: linear-gradient(135deg, #ffffff 0%, #a0cfff 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }
    
    .brand-text .subtitle {
        font-size: var(--font-size-xs);
        color: rgba(255, 255, 255, 0.6);
        font-weight: var(--font-weight-medium);
        letter-spacing: 1px;
        text-transform: uppercase;
    }
    
    .nav-links {
        display: flex;
        gap: var(--space-2);
        flex: 1;
        justify-content: center;
    }
    
    .nav-link {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        padding: var(--space-2) var(--space-4);
        border-radius: var(--border-radius-md);
        color: rgba(255, 255, 255, 0.7);
        font-size: var(--font-size-sm);
        font-weight: var(--font-weight-semibold);
        transition: all var(--transition-fast);
        position: relative;
    }
    
    .nav-link:hover {
        color: white;
        background: rgba(255, 255, 255, 0.1);
    }
    
    .nav-link.active {
        color: white;
        background: rgba(79, 172, 254, 0.2);
    }
    
    .nav-link.active::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 40%;
        height: 2px;
        background: linear-gradient(90deg, transparent, var(--color-accent-500), transparent);
        border-radius: 2px;
    }
    
    .nav-icon {
        font-size: 18px;
    }
    
    .navbar-actions {
        display: flex;
        gap: var(--space-2);
    }
    
    .icon-button {
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--border-radius-md);
        color: rgba(255, 255, 255, 0.7);
        transition: all var(--transition-fast);
    }
    
    .icon-button:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
    }
    
    .icon-button svg {
        width: 20px;
        height: 20px;
    }
    
    @media (max-width: 1024px) {
        .nav-label {
            display: none;
        }
    }
</style>
