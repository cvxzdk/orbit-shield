<script>
    import { onMount, onDestroy } from 'svelte';
    import * as THREE from 'three';
    import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
    import { filteredSatellites, simulationTime, analysisCandidates, analysisResult } from '../utils/satelliteStore';
    import { getGMST } from '../utils/orbitalMath';

    let container, scene, camera, renderer, controls;
    let satMesh, earthMesh;
    let animationFrame;
    const tempObj = new THREE.Object3D();
    const tempColor = new THREE.Color();
    
    // Colors
    const COLOR_NEUTRAL = new THREE.Color(0x888888);
    const COLOR_HIGHLIGHT = new THREE.Color(0x0088ff); // Blue for analysis
    const COLOR_RISK = new THREE.Color(0xff3333); // Red if actual collision (optional, using blue for candidates)

    onMount(() => {
        init();
        animate();
    });

    function init() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x050505); // Very dark bg
        
        camera = new THREE.PerspectiveCamera(45, container.clientWidth/container.clientHeight, 100, 100000);
        camera.position.set(12000, 6000, 12000);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        
        // Earth
        const earthGeo = new THREE.SphereGeometry(6371, 64, 64);
        const earthMat = new THREE.MeshPhongMaterial({
            map: new THREE.TextureLoader().load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg'),
            specular: new THREE.Color(0x111111),
            shininess: 5,
            emissive: new THREE.Color(0x111111),
            emissiveIntensity: 0.2
        });
        earthMesh = new THREE.Mesh(earthGeo, earthMat);
        scene.add(earthMesh);

        // Atmosphere Glow
        const atmosGeo = new THREE.SphereGeometry(6500, 64, 64);
        const atmosMat = new THREE.MeshBasicMaterial({
            color: 0x0044ff,
            transparent: true,
            opacity: 0.05,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending
        });
        scene.add(new THREE.Mesh(atmosGeo, atmosMat));

        // Lighting
        const sun = new THREE.DirectionalLight(0xffffff, 1.5);
        sun.position.set(1, 0, 0);
        scene.add(sun);
        scene.add(new THREE.AmbientLight(0x444444));

        // Satellites
        const satGeo = new THREE.BoxGeometry(30, 30, 30);
        const satMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        satMesh = new THREE.InstancedMesh(satGeo, satMat, 8000);
        scene.add(satMesh);

        window.addEventListener('resize', resize);
    }

    // Reactive Updates
    $: if ($filteredSatellites && satMesh) {
        updateSats($filteredSatellites, $analysisCandidates, $analysisResult);
    }
    $: if ($simulationTime && earthMesh) {
        updateEarthRotation($simulationTime);
    }

    function updateEarthRotation(date) {
        if (!earthMesh) return;
        const gmst = getGMST(date);
        earthMesh.rotation.y = gmst * Math.PI / 180;
    }

    function updateSats(sats, candidates, result) {
        if (!satMesh) return;
        
        // Create Set of IDs for O(1) lookup
        const candidateIds = new Set(candidates.map(s => s.noradId));
        const riskIds = new Set();
        
        // If result exists, those are the specific ones to highlight
        if (result && result.pairs) {
            result.pairs.forEach(p => {
                riskIds.add(p.sat1.noradId);
                riskIds.add(p.sat2.noradId);
            });
        }

        sats.forEach((sat, i) => {
            tempObj.position.set(sat.position.x, sat.position.y, sat.position.z);
            
            // Scale and Color Logic
            const isCandidate = candidateIds.has(sat.noradId);
            const isRisk = riskIds.has(sat.noradId);

            if (isRisk || isCandidate) {
                // Highlight Blue (as per prompt)
                tempColor.copy(COLOR_HIGHLIGHT);
                tempObj.scale.set(3, 3, 3); // Make them bigger
            } else {
                // Neutral
                tempColor.copy(COLOR_NEUTRAL);
                tempObj.scale.set(1, 1, 1);
            }
            
            tempObj.updateMatrix();
            satMesh.setMatrixAt(i, tempObj.matrix);
            satMesh.setColorAt(i, tempColor);
        });

        // Hide unused instances
        for (let i = sats.length; i < 8000; i++) {
            tempObj.position.set(0, 0, 0);
            tempObj.scale.set(0, 0, 0);
            tempObj.updateMatrix();
            satMesh.setMatrixAt(i, tempObj.matrix);
        }

        satMesh.instanceMatrix.needsUpdate = true;
        satMesh.instanceColor.needsUpdate = true;
    }

    function animate() {
        animationFrame = requestAnimationFrame(animate);
        if (controls) controls.update();
        if (renderer && scene && camera) renderer.render(scene, camera);
    }

    function resize() {
        if (!camera || !renderer) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    }

    onDestroy(() => {
        cancelAnimationFrame(animationFrame);
        window.removeEventListener('resize', resize);
        if (renderer) renderer.dispose();
    });
</script>

<div bind:this={container} class="scene"></div>

<style>
    .scene { width: 100%; height: 100%; outline: none; }
</style>