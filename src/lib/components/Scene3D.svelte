<script>
    import { onMount, onDestroy } from 'svelte';
    import { browser } from '$app/environment';
    import * as THREE from 'three';
    import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
    import { rawSatellites, simulationTime, pinnedSatellites, selectedSatellite, visualizationMode } from '../utils/satelliteStore';
    import { getGMST, propagate } from '../utils/orbitalMath';

    let container, renderer, scene, camera, controls;
    let satMesh, earthMesh, cloudsMesh, atmosphereMesh, glowMesh, stars, milkyWay;
    let connectionLines;
    let animationFrame;
    let clock = new THREE.Clock();
    
    const tempObj = new THREE.Object3D();
    const tempColor = new THREE.Color();
    const MAX_SATELLITES = 20000;
    let disposed = false;
    let lastPinnedIds = new Set();
    let textureLoaded = false;

    onMount(() => {
        if (!browser) return;
        setTimeout(() => {
            if (!disposed) {
                init();
                animate();
            }
        }, 100);
    });

    function init() {
        if (disposed) return;
        
        // Scene setup
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x000000);
        scene.fog = new THREE.FogExp2(0x000510, 0.00003);
        
        // Camera with better starting position
        camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 100, 200000);
        camera.position.set(20000, 12000, 20000);
        camera.lookAt(0, 0, 0);

        // Renderer with better settings
        renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            powerPreference: "high-performance",
            alpha: false,
            stencil: false
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        container.appendChild(renderer.domElement);

        // Enhanced controls
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.minDistance = 7000;
        controls.maxDistance = 80000;
        controls.maxPolarAngle = Math.PI;
        
        // Create scene elements
        createEarth();
        createAtmosphere();
        createStarField();
        createLighting();
        createSatellites();
        
        window.addEventListener('resize', onWindowResize);
    }

    function createEarth() {
        // Main Earth sphere with BRIGHTER fallback colors
        const earthGeo = new THREE.SphereGeometry(6371, 128, 128);
        
        // FIXED: Much brighter base color + emissive for visibility
        const earthMat = new THREE.MeshPhongMaterial({
            color: 0x4477cc,              // Brighter blue
            emissive: 0x224488,           // Strong blue glow
            emissiveIntensity: 0.4,       // Increased from 0.1
            specular: 0x666666,           // Brighter specular
            shininess: 20,
            transparent: false
        });
        
        earthMesh = new THREE.Mesh(earthGeo, earthMat);
        scene.add(earthMesh);

        // Load Earth texture with better error handling
        const loader = new THREE.TextureLoader();
        
        // Try primary texture URL
        loader.load(
            'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_atmos_2048.jpg',
            (texture) => { 
                if (!disposed && earthMat) {
                    console.log('✅ Earth texture loaded successfully');
                    earthMat.map = texture;
                    earthMat.color.setHex(0xffffff); // Reset to white when texture loads
                    earthMat.emissive.setHex(0x000000); // Remove emissive
                    earthMat.emissiveIntensity = 0;
                    earthMat.needsUpdate = true;
                    textureLoaded = true;
                }
            },
            (progress) => {
                console.log(`Loading Earth texture: ${Math.round(progress.loaded / progress.total * 100)}%`);
            },
            (error) => {
                console.warn('❌ Earth texture failed to load, using fallback color');
                console.error(error);
                // Fallback is already set with bright colors
            }
        );

        // Clouds layer with rotation
        const cloudsGeo = new THREE.SphereGeometry(6385, 64, 64);
        const cloudsMat = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.08,
            depthWrite: false,
            side: THREE.FrontSide
        });
        
        cloudsMesh = new THREE.Mesh(cloudsGeo, cloudsMat);
        scene.add(cloudsMesh);
        
        // Try to load cloud texture
        loader.load(
            'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_clouds_1024.png',
            (texture) => {
                if (!disposed) {
                    console.log('✅ Cloud texture loaded');
                    cloudsMat.map = texture;
                    cloudsMat.opacity = 0.15;
                    cloudsMat.needsUpdate = true;
                }
            },
            undefined,
            (error) => {
                console.warn('⚠️ Cloud texture failed to load');
            }
        );
    }

    function createAtmosphere() {
        // Realistic atmospheric scattering shader
        const atmosGeo = new THREE.SphereGeometry(6600, 64, 64);
        const atmosMat = new THREE.ShaderMaterial({
            uniforms: {
                c: { value: 0.5 },
                p: { value: 5.5 },
                glowColor: { value: new THREE.Color(0x4499ff) },
                viewVector: { value: camera.position }
            },
            vertexShader: `
                uniform vec3 viewVector;
                uniform float c;
                uniform float p;
                varying float intensity;
                void main() {
                    vec3 vNormal = normalize(normalMatrix * normal);
                    vec3 vNormel = normalize(normalMatrix * viewVector);
                    intensity = pow(c - dot(vNormal, vNormel), p);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 glowColor;
                varying float intensity;
                void main() {
                    vec3 glow = glowColor * intensity;
                    gl_FragColor = vec4(glow, intensity * 0.9);
                }
            `,
            side: THREE.FrontSide,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false
        });
        
        glowMesh = new THREE.Mesh(atmosGeo, atmosMat);
        scene.add(glowMesh);

        // Outer atmosphere halo
        const outerAtmosGeo = new THREE.SphereGeometry(7200, 32, 32);
        const outerAtmosMat = new THREE.ShaderMaterial({
            uniforms: {
                glowColor: { value: new THREE.Color(0x5599ff) }
            },
            vertexShader: `
                varying vec3 vNormal;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 glowColor;
                varying vec3 vNormal;
                void main() {
                    float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.5);
                    gl_FragColor = vec4(glowColor, 1.0) * intensity * 0.5;
                }
            `,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false
        });
        
        atmosphereMesh = new THREE.Mesh(outerAtmosGeo, outerAtmosMat);
        scene.add(atmosphereMesh);
    }

    function createStarField() {
        // Dense star field with varied sizes and colors
        const starsGeo = new THREE.BufferGeometry();
        const starPositions = [];
        const starColors = [];
        const starSizes = [];
        
        for (let i = 0; i < 15000; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            const r = 100000 + Math.random() * 50000;
            
            starPositions.push(
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            );
            
            // Varied star colors
            const temp = Math.random();
            if (temp < 0.2) {
                starColors.push(0.6, 0.8, 1); // Blue
            } else if (temp < 0.7) {
                starColors.push(1, 1, 1); // White
            } else if (temp < 0.9) {
                starColors.push(1, 0.95, 0.8); // Yellow
            } else {
                starColors.push(1, 0.7, 0.5); // Red
            }
            
            starSizes.push(30 + Math.random() * 100);
        }
        
        starsGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
        starsGeo.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
        starsGeo.setAttribute('size', new THREE.Float32BufferAttribute(starSizes, 1));
        
        const starsMat = new THREE.PointsMaterial({ 
            size: 70,
            vertexColors: true,
            transparent: true,
            opacity: 1.0,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending
        });
        
        stars = new THREE.Points(starsGeo, starsMat);
        scene.add(stars);

        // Milky Way plane
        const milkyWayGeo = new THREE.BufferGeometry();
        const milkyWayPositions = [];
        const milkyWayColors = [];
        const milkyWaySizes = [];
        
        for (let i = 0; i < 8000; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 50000 + Math.random() * 80000;
            const height = (Math.random() - 0.5) * 5000;
            
            milkyWayPositions.push(
                Math.cos(angle) * radius,
                height,
                Math.sin(angle) * radius
            );
            
            const brightness = 0.4 + Math.random() * 0.6;
            milkyWayColors.push(brightness * 0.85, brightness * 0.9, brightness);
            milkyWaySizes.push(40 + Math.random() * 80);
        }
        
        milkyWayGeo.setAttribute('position', new THREE.Float32BufferAttribute(milkyWayPositions, 3));
        milkyWayGeo.setAttribute('color', new THREE.Float32BufferAttribute(milkyWayColors, 3));
        milkyWayGeo.setAttribute('size', new THREE.Float32BufferAttribute(milkyWaySizes, 1));
        
        const milkyWayMat = new THREE.PointsMaterial({
            size: 60,
            vertexColors: true,
            transparent: true,
            opacity: 0.5,
            sizeAttenuation: true,
            blending: THREE.AdditiveBlending
        });
        
        milkyWay = new THREE.Points(milkyWayGeo, milkyWayMat);
        milkyWay.rotation.x = Math.PI / 4;
        scene.add(milkyWay);
    }

    function createLighting() {
        // STRONGER sun for better visibility
        const sunLight = new THREE.DirectionalLight(0xffffff, 4.0);
        sunLight.position.set(50000, 20000, 30000);
        scene.add(sunLight);
        
        // Secondary sun for fill
        const sunLight2 = new THREE.DirectionalLight(0xffffff, 2.0);
        sunLight2.position.set(-30000, 10000, 40000);
        scene.add(sunLight2);
        
        // Fill light from opposite side
        const fillLight = new THREE.DirectionalLight(0x88aaff, 0.8);
        fillLight.position.set(-50000, -10000, -30000);
        scene.add(fillLight);
        
        // BRIGHTER ambient
        const ambient = new THREE.AmbientLight(0x445577, 1.2);
        scene.add(ambient);

        // Hemisphere light
        const hemiLight = new THREE.HemisphereLight(0x6699ff, 0x003366, 0.8);
        scene.add(hemiLight);
    }

    function createSatellites() {
        const satGeo = new THREE.SphereGeometry(35, 8, 8);
        const satMat = new THREE.MeshBasicMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 1.0
        });
        
        satMesh = new THREE.InstancedMesh(satGeo, satMat, MAX_SATELLITES);
        satMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        satMesh.frustumCulled = true;
        scene.add(satMesh);

        // Connection lines between pinned satellites
        const lineMat = new THREE.LineBasicMaterial({
            color: 0x00ffcc,
            transparent: true,
            opacity: 0.6,
            linewidth: 2
        });
        connectionLines = new THREE.LineSegments(new THREE.BufferGeometry(), lineMat);
        scene.add(connectionLines);
    }

    // Update Earth rotation
    $: if ($simulationTime && earthMesh && !disposed) {
        const rotation = getGMST($simulationTime) * Math.PI / 180;
        earthMesh.rotation.y = rotation;
        if (cloudsMesh) cloudsMesh.rotation.y = rotation + 0.002;
    }

    // Update satellites
    $: if ($rawSatellites && satMesh && !disposed) updateSatellites();

    function updateSatellites() {
        if (!satMesh || disposed) return;
        
        const sats = $rawSatellites;
        const time = $simulationTime;
        const pinned = new Set($pinnedSatellites.map(s => s.noradId));
        const selected = $selectedSatellite?.noradId;
        const mode = $visualizationMode;
        
        const count = Math.min(sats.length, MAX_SATELLITES);
        
        // Update connection lines if pinned satellites changed
        if (hasSetChanged(pinned, lastPinnedIds)) {
            updateConnectionLines($pinnedSatellites, time);
            lastPinnedIds = new Set(pinned);
        }
        
        for (let i = 0; i < count; i++) {
            const sat = sats[i];
            const state = propagate(sat, time);
            
            tempObj.position.set(state.position.x, state.position.y, state.position.z);
            
            const isPinned = pinned.has(sat.noradId);
            const isSelected = selected === sat.noradId;
            
            if (isSelected) {
                const pulse = Math.sin(Date.now() * 0.005) * 0.3 + 0.7;
                tempColor.setHSL(0.15, 1, pulse);
                tempObj.scale.set(6, 6, 6);
            } else if (isPinned) {
                tempColor.set(0x00ffcc);
                tempObj.scale.set(4, 4, 4);
            } else if (mode === 'heatmap') {
                const hue = (sat.inclination / 180) * 0.7;
                tempColor.setHSL(hue, 0.9, 0.6);
                tempObj.scale.set(1.5, 1.5, 1.5);
            } else if (mode === 'altitude') {
                const alt = Math.sqrt(state.position.x**2 + state.position.y**2 + state.position.z**2) - 6371;
                const normalized = Math.max(0, Math.min(1, (alt - 300) / 1000));
                tempColor.setHSL(0.6 - normalized * 0.6, 0.9, 0.5 + normalized * 0.2);
                tempObj.scale.set(1.2, 1.2, 1.2);
            } else {
                tempColor.set(0x88ccff);
                tempObj.scale.set(1, 1, 1);
            }

            tempObj.updateMatrix();
            satMesh.setMatrixAt(i, tempObj.matrix);
            satMesh.setColorAt(i, tempColor);
        }

        satMesh.count = count;
        satMesh.instanceMatrix.needsUpdate = true;
        if (satMesh.instanceColor) satMesh.instanceColor.needsUpdate = true;
    }

    function updateConnectionLines(pinnedSats, time) {
        if (!pinnedSats || pinnedSats.length < 2) {
            connectionLines.geometry.dispose();
            connectionLines.geometry = new THREE.BufferGeometry();
            return;
        }

        const positions = [];
        
        for (let i = 0; i < pinnedSats.length; i++) {
            for (let j = i + 1; j < pinnedSats.length; j++) {
                const state1 = propagate(pinnedSats[i], time);
                const state2 = propagate(pinnedSats[j], time);
                
                positions.push(
                    state1.position.x, state1.position.y, state1.position.z,
                    state2.position.x, state2.position.y, state2.position.z
                );
            }
        }

        connectionLines.geometry.dispose();
        connectionLines.geometry = new THREE.BufferGeometry();
        connectionLines.geometry.setAttribute('position', 
            new THREE.Float32BufferAttribute(positions, 3)
        );
    }

    function hasSetChanged(set1, set2) {
        if (set1.size !== set2.size) return true;
        for (let item of set1) {
            if (!set2.has(item)) return true;
        }
        return false;
    }

    function animate() {
        if (disposed) return;
        animationFrame = requestAnimationFrame(animate);
        
        const delta = clock.getDelta();
        
        // Update glow shader
        if (glowMesh && glowMesh.material.uniforms) {
            glowMesh.material.uniforms.viewVector.value.copy(camera.position);
        }
        
        // Subtle star rotation
        if (stars) stars.rotation.y += 0.00003;
        if (milkyWay) milkyWay.rotation.z += 0.00001;
        
        controls.update();
        renderer.render(scene, camera);
    }

    function onWindowResize() {
        if (!camera || !renderer || disposed) return;
        
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    onDestroy(() => {
        disposed = true;
        
        if (animationFrame) cancelAnimationFrame(animationFrame);
        if (browser) window.removeEventListener('resize', onWindowResize);
        
        const disposables = [
            satMesh, earthMesh, cloudsMesh, glowMesh, 
            atmosphereMesh, stars, milkyWay, connectionLines
        ];
        
        disposables.forEach(obj => {
            if (obj) {
                if (obj.geometry) obj.geometry.dispose();
                if (obj.material) {
                    if (obj.material.map) obj.material.map.dispose();
                    obj.material.dispose();
                }
                if (scene) scene.remove(obj);
            }
        });
        
        if (renderer) {
            renderer.dispose();
            renderer.forceContextLoss();
        }
        if (controls) controls.dispose();
        
        scene = null;
        camera = null;
    });
</script>

<div bind:this={container} class="scene-container"></div>

<style>
    .scene-container { 
        width: 100%; 
        height: 100%; 
        display: block;
        background: #000000;
        position: relative;
    }
</style>