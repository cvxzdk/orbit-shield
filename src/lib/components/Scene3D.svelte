<script>
    import { onMount } from 'svelte';
    import * as THREE from 'three';
    import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
    import { satellites, pinnedSatellites, isAnalyzing } from '../utils/satelliteStore';

    let container;
    let scene, camera, renderer, controls;
    let earthMesh, starField;
    let satelliteMeshes = new Map();
    let animationId;

    const R_EARTH = 6371;

    $: if ($satellites.length > 0) {
        updateSatelliteMeshes();
    }

    $: if ($pinnedSatellites) {
        updatePinnedColors();
    }

    onMount(() => {
        initScene();
        animate();

        return () => {
            if (animationId) cancelAnimationFrame(animationId);
            cleanup();
        };
    });

    function initScene() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x020408);
        scene.fog = new THREE.FogExp2(0x080a15, 0.000002);

        camera = new THREE.PerspectiveCamera(
            50,
            container.clientWidth / container.clientHeight,
            0.1,
            1000000
        );
        camera.position.set(0, 8000, 20000);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.minDistance = 8000;
        controls.maxDistance = 50000;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.3;

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        scene.add(ambientLight);

        const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
        sunLight.position.set(1, 0.5, 1).normalize();
        scene.add(sunLight);

        createEarth();
        createStarField();

        window.addEventListener('resize', onWindowResize);
    }

    function createEarth() {
        const geometry = new THREE.SphereGeometry(R_EARTH, 64, 64);
        const textureLoader = new THREE.TextureLoader();
        const nightTexture = textureLoader.load(
            'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_lights_2048.png'
        );

        const material = new THREE.ShaderMaterial({
            uniforms: {
                uNightTexture: { value: nightTexture },
                uSunDirection: { value: new THREE.Vector3(1, 0.5, 1).normalize() }
            },
            vertexShader: `
                varying vec2 vUv;
                varying vec3 vNormal;
                void main() {
                    vUv = uv;
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform sampler2D uNightTexture;
                varying vec2 vUv;
                varying vec3 vNormal;
                void main() {
                    vec3 nightColor = texture2D(uNightTexture, vUv).rgb;
                    vec3 glow = vec3(0.1, 0.2, 0.4) * (1.0 - abs(vNormal.z));
                    gl_FragColor = vec4(nightColor * 1.5 + glow, 1.0);
                }
            `
        });

        earthMesh = new THREE.Mesh(geometry, material);
        scene.add(earthMesh);

        const atmGeometry = new THREE.SphereGeometry(R_EARTH + 100, 64, 64);
        const atmMaterial = new THREE.MeshBasicMaterial({
            color: 0x6496ff,
            transparent: true,
            opacity: 0.12,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending
        });
        const atmosphere = new THREE.Mesh(atmGeometry, atmMaterial);
        scene.add(atmosphere);
    }

    function createStarField() {
        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        const colors = [];

        for (let i = 0; i < 8000; i++) {
            const radius = 80000 + Math.random() * 30000;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);
            
            vertices.push(
                radius * Math.sin(phi) * Math.cos(theta),
                radius * Math.sin(phi) * Math.sin(theta),
                radius * Math.cos(phi)
            );

            const brightness = 0.5 + Math.random() * 0.5;
            colors.push(brightness, brightness, brightness);
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.8
        });

        starField = new THREE.Points(geometry, material);
        scene.add(starField);
    }

    function updateSatelliteMeshes() {
        // Remove old meshes
        satelliteMeshes.forEach(mesh => {
            scene.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
        });
        satelliteMeshes.clear();

        const geometry = new THREE.SphereGeometry(20, 8, 8);

        $satellites.forEach(sat => {
            const color = sat.atRisk ? 0xff4d4d : 0x4ade80;
            const material = new THREE.MeshBasicMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 0.5
            });

            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(sat.position.x, sat.position.y, sat.position.z);
            mesh.userData = { noradId: sat.noradId };

            scene.add(mesh);
            satelliteMeshes.set(sat.noradId, mesh);
        });
    }

    function updatePinnedColors() {
        if ($isAnalyzing) {
            // Turn all to yellow during analysis
            satelliteMeshes.forEach((mesh, id) => {
                if (!$pinnedSatellites.find(s => s.noradId === id)) {
                    mesh.material.color.setHex(0xfbbf24);
                    mesh.material.emissive.setHex(0xfbbf24);
                }
            });
        } else {
            // Update pinned satellites to blue
            $pinnedSatellites.forEach(sat => {
                const mesh = satelliteMeshes.get(sat.noradId);
                if (mesh) {
                    mesh.material.color.setHex(0x6496ff);
                    mesh.material.emissive.setHex(0x6496ff);
                }
            });
        }
    }

    export function highlightResult(hasCollision) {
        $pinnedSatellites.forEach(sat => {
            const mesh = satelliteMeshes.get(sat.noradId);
            if (mesh) {
                if (hasCollision) {
                    mesh.material.color.setHex(0xff4d4d);
                    mesh.material.emissive.setHex(0xff4d4d);
                } else {
                    mesh.material.color.setHex(0xffffff);
                    mesh.material.emissive.setHex(0xffffff);
                }
            }
        });

        // Reset after timeout
        setTimeout(() => {
            $pinnedSatellites.forEach(sat => {
                const mesh = satelliteMeshes.get(sat.noradId);
                if (mesh) {
                    mesh.material.color.setHex(0x6496ff);
                    mesh.material.emissive.setHex(0x6496ff);
                }
            });
        }, hasCollision ? 15000 : 10000);

        // Reset non-pinned satellites
        setTimeout(() => {
            satelliteMeshes.forEach((mesh, id) => {
                if (!$pinnedSatellites.find(s => s.noradId === id)) {
                    const sat = $satellites.find(s => s.noradId === id);
                    if (sat) {
                        const color = sat.atRisk ? 0xff4d4d : 0x4ade80;
                        mesh.material.color.setHex(color);
                        mesh.material.emissive.setHex(color);
                    }
                }
            });
        }, 2000);
    }

    function animate() {
        animationId = requestAnimationFrame(animate);

        if (earthMesh) earthMesh.rotation.y += 0.0005;
        if (starField) starField.rotation.y += 0.0001;

        controls.update();
        renderer.render(scene, camera);
    }

    function onWindowResize() {
        if (!camera || !renderer || !container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    }

    function cleanup() {
        if (scene) {
            scene.traverse((object) => {
                if (object.geometry) object.geometry.dispose();
                if (object.material) {
                    if (Array.isArray(object.material)) {
                        object.material.forEach(m => m.dispose());
                    } else {
                        object.material.dispose();
                    }
                }
            });
        }

        if (renderer) {
            renderer.dispose();
            if (container && renderer.domElement) {
                container.removeChild(renderer.domElement);
            }
        }

        window.removeEventListener('resize', onWindowResize);
    }
</script>

<div bind:this={container} class="scene-container"></div>

<style>
    .scene-container {
        width: 100%;
        height: 100%;
        position: relative;
    }
</style>