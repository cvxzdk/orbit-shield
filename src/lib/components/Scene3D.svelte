<script>
    import { onMount, onDestroy } from 'svelte';
    import * as THREE from 'three';
    import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
    import { processedSatellites, pinnedSatellites, visualizationMode, simulationTime } from '../utils/satelliteStore';
    import { getGMST, eciToGeodetic } from '../utils/orbitalMath';

    let container, scene, camera, renderer, controls;
    let satMesh, earthMesh, lineGroup;
    let animationFrame;
    const tempObj = new THREE.Object3D();
    const tempColor = new THREE.Color();
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffff00, opacity: 0.5, transparent: true });

    onMount(() => {
        init();
        animate();
    });

    function init() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x020408);
        
        camera = new THREE.PerspectiveCamera(45, container.clientWidth/container.clientHeight, 100, 100000);
        camera.position.set(12000, 6000, 12000);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        container.appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        
        const earthGeo = new THREE.SphereGeometry(6371, 64, 64);
        const earthMat = new THREE.MeshPhongMaterial({
            map: new THREE.TextureLoader().load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg'),
            specular: new THREE.Color(0x333333),
            shininess: 15
        });
        earthMesh = new THREE.Mesh(earthGeo, earthMat);
        scene.add(earthMesh);

        scene.add(new THREE.AmbientLight(0x333333));
        const sun = new THREE.DirectionalLight(0xffffff, 1);
        sun.position.set(1,0,0);
        scene.add(sun);

        const satGeo = new THREE.BoxGeometry(40, 40, 40);
        const satMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        satMesh = new THREE.InstancedMesh(satGeo, satMat, 5000);
        scene.add(satMesh);

        lineGroup = new THREE.Group();
        scene.add(lineGroup);

        window.addEventListener('resize', resize);
    }

    $: if ($processedSatellites) updateSats($processedSatellites, $visualizationMode, $pinnedSatellites);
    $: if ($simulationTime) updateEarthRotation($simulationTime);

    function updateEarthRotation(date) {
        if (!earthMesh) return;
        const gmst = getGMST(date);
        earthMesh.rotation.y = gmst * Math.PI / 180;
    }

    function updateSats(sats, mode, pinned) {
        if (!satMesh) return;
        
        const pinnedIds = new Set(pinned.map(p => p.noradId));
        
        sats.forEach((sat, i) => {
            tempObj.position.set(sat.position.x, sat.position.y, sat.position.z);
            tempObj.updateMatrix();
            satMesh.setMatrixAt(i, tempObj.matrix);

            if (pinnedIds.has(sat.noradId)) {
                tempColor.setHex(0x00ffff);
            } else if (mode === 'heatmap') {
                const hue = sat.inclination / 180;
                tempColor.setHSL(hue, 1, 0.5);
            } else if (mode === 'altitude') {
                const h = Math.max(0, Math.min(1, (sat.altitude - 300) / 1000));
                tempColor.setHSL(0.6 - h * 0.6, 1, 0.5);
            } else {
                tempColor.setHex(0xaaaaaa);
            }
            satMesh.setColorAt(i, tempColor);
        });

        for (let i = sats.length; i < 5000; i++) {
            tempObj.position.set(0, 0, 0);
            tempObj.scale.set(0, 0, 0);
            tempObj.updateMatrix();
            satMesh.setMatrixAt(i, tempObj.matrix);
        }

        satMesh.instanceMatrix.needsUpdate = true;
        satMesh.instanceColor.needsUpdate = true;

        updateGroundTracks(pinned, $simulationTime);
    }

    function updateGroundTracks(pinned, time) {
        lineGroup.clear();
        if (pinned.length === 0) return;

        const gmst = getGMST(time);
        
        pinned.forEach(sat => {
            const points = [];
            const geo = eciToGeodetic(sat.position, gmst);
            const r = 6400;
            const theta = (geo.lon + 180) * (Math.PI / 180) - Math.PI;
            const phi = geo.lat * (Math.PI / 180);
            
            const x = r * Math.cos(phi) * Math.cos(theta);
            const z = r * Math.cos(phi) * Math.sin(theta);
            const y = r * Math.sin(phi);

            const start = new THREE.Vector3(0,0,0);
            const end = new THREE.Vector3(sat.position.x, sat.position.y, sat.position.z);
            
            const lineGeo = new THREE.BufferGeometry().setFromPoints([start, end]);
            const line = new THREE.Line(lineGeo, lineMat);
            lineGroup.add(line);
        });
    }

    function animate() {
        animationFrame = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }

    function resize() {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    }

    onDestroy(() => cancelAnimationFrame(animationFrame));
</script>

<div bind:this={container} class="scene"></div>

<style>
    .scene { width: 100%; height: 100%; }
</style>