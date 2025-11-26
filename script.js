// Variables globales
let scene, camera, renderer, model, controls;

// Inicializar Three.js
function initThreeJS() {
    const container = document.getElementById('viewer');

    // Crear escena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2A0F3A
);

    // Crear cámara
    camera = new THREE.PerspectiveCamera(
        75,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );
    camera.position.set(5, 5, 5);

    // Crear renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Añadir luces
    addLights();

    // Controles sin auto-rotate
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = false; // ❌ Apaga el giro automático

    // Cargar modelo
    loadModel();

    // Resize
    window.addEventListener('resize', onWindowResize);

    animate();
}

// Añadir luces
function addLights() {
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    const directional = new THREE.DirectionalLight(0xffffff, 1);
    directional.position.set(10, 10, 10);
    directional.castShadow = true;
    scene.add(directional);
}

// Cargar modelo GLB
function loadModel() {
    const loader = new THREE.GLTFLoader();
    const modelPath = "assets/3d/setup_dev_listo.glb";

    loader.load(
        modelPath,
        function(gltf) {
            model = gltf.scene;

            model.traverse(obj => {
                if (obj.isMesh) {
                    obj.castShadow = true;
                    obj.receiveShadow = true;
                }
            });

            scene.add(model);
            centerModel();
            hideLoading();
        },

        // progreso
        function(xhr) {
            const percent = (xhr.loaded / xhr.total * 100).toFixed(1);
            updateLoading(percent);
        },

        function(error) {
            console.error("❌ Error cargando modelo:", error);
            showError("No se pudo cargar el modelo.");
        }
    );
}

// Centrar el modelo
function centerModel() {
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z);
    const distance = maxDim * 1.8;

    camera.position.set(distance, distance * 0.6, distance);
    camera.lookAt(center);

    controls.target.copy(center);
    controls.update();
}

// Animación (solo render, sin nada extra)
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

// Resize
function onWindowResize() {
    const container = document.getElementById("viewer");

    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(container.clientWidth, container.clientHeight);
}

// UI load
function hideLoading() {
    const el = document.querySelector(".loading");
    if (el) el.style.display = "none";
}

function updateLoading(p) {
    const el = document.querySelector(".loading");
    if (el) el.innerText = `Cargando modelo 3D... ${p}%`;
}

function showError(msg) {
    const el = document.querySelector(".loading");
    if (el) {
        el.innerText = msg;
        el.style.background = "#e74c3c";
        el.style.color = "#fff";
    }
}

// Iniciar
window.onload = initThreeJS;
