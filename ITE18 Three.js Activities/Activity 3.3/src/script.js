import * as THREE from 'three'
import * as dat from 'lil-gui'
import gsap from 'gsap'

/**
 * Debug
 */
const gui = new dat.GUI()

const parameters = {
    materialColor: '#ffeded'
}



/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/** Objects and toon material */
const textureLoader = new THREE.TextureLoader()
const gradientTexture = textureLoader.load('./textures/gradients/3.jpg')
gradientTexture.magFilter = THREE.NearestFilter
gradientTexture.minFilter = THREE.NearestFilter
gradientTexture.generateMipmaps = false
const material = new THREE.MeshToonMaterial({ color: parameters.materialColor, gradientMap: gradientTexture })
const objectsDistance = 4
const sectionMeshes = [
    new THREE.Mesh(new THREE.TorusGeometry(1, 0.4, 16, 60), material),
    new THREE.Mesh(new THREE.ConeGeometry(1, 2, 32), material),
    new THREE.Mesh(new THREE.TorusKnotGeometry(0.8, 0.35, 100, 16), material)
]
// Separate the continuous rotation from the GSAP rotation.
const sectionGroups = sectionMeshes.map((mesh, i) => {
    const group = new THREE.Group()
    group.position.set(i % 2 === 0 ? 2 : -2, -objectsDistance * i, 0)
    group.add(mesh)
    scene.add(group)
    return group
})
const directionalLight = new THREE.DirectionalLight('#ffffff', 1)
directionalLight.position.set(1, 1, 0)
scene.add(directionalLight)

/** Background particles */
const particlesCount = 200
const positions = new Float32Array(particlesCount * 3)
for (let i = 0; i < particlesCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 10
    positions[i * 3 + 1] = objectsDistance * 0.5 - Math.random() * objectsDistance * sectionMeshes.length
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10
}
const particlesGeometry = new THREE.BufferGeometry()
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
const particlesMaterial = new THREE.PointsMaterial({ color: parameters.materialColor, sizeAttenuation: true, size: 0.03 })
scene.add(new THREE.Points(particlesGeometry, particlesMaterial))
gui.addColor(parameters, 'materialColor').onChange(() => {
    material.color.set(parameters.materialColor)
    particlesMaterial.color.set(parameters.materialColor)
})

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    layoutObjects()
    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 6
const cameraGroup = new THREE.Group()
scene.add(cameraGroup)
cameraGroup.add(camera)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas, alpha: true, antialias: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
const layoutObjects = () => {
    const narrow = sizes.width / sizes.height < 1
    sectionGroups.forEach((group, i) => {
        group.position.x = narrow ? 0 : (i % 2 === 0 ? 2 : -2)
        group.scale.setScalar(narrow ? 0.65 : 1)
    })
}
layoutObjects()
let scrollY = window.scrollY
const sectionIndex = () => THREE.MathUtils.clamp(Math.round(scrollY / sizes.height), 0, sectionMeshes.length - 1)
let currentSection = sectionIndex()
window.addEventListener('scroll', () => {
    scrollY = window.scrollY
    const newSection = sectionIndex()
    if (newSection !== currentSection) {
        currentSection = newSection
        gsap.to(sectionGroups[currentSection].rotation, {
            duration: 1.5, ease: 'power2.inOut', x: '+=6', y: '+=3', z: '+=1.5', overwrite: true
        })
    }
}, { passive: true })
const cursor = { x: 0, y: 0 }
window.addEventListener('mousemove', event => {
    cursor.x = event.clientX / sizes.width - 0.5
    cursor.y = event.clientY / sizes.height - 0.5
})
const clock = new THREE.Clock()
let previousTime = 0

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    const deltaTime = Math.min(elapsedTime - previousTime, 0.1)
    previousTime = elapsedTime
    camera.position.y = -scrollY / sizes.height * objectsDistance
    const parallaxX = cursor.x * 0.5
    const parallaxY = -cursor.y * 0.5
    cameraGroup.position.x += (parallaxX - cameraGroup.position.x) * 5 * deltaTime
    cameraGroup.position.y += (parallaxY - cameraGroup.position.y) * 5 * deltaTime
    for (const mesh of sectionMeshes) {
        mesh.rotation.x += deltaTime * 0.1
        mesh.rotation.y += deltaTime * 0.12
    }
    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()
