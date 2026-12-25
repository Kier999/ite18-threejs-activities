import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'

/**
 * Base
 */
// Debug
const gui = new dat.GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader()

/**
 * House
 */
// Original instructor textures
function texture(folder, name, repeat = 1) {
    const t = textureLoader.load(`../textures/${folder}/${name}.jpg`)
    if (name === 'color') t.encoding = THREE.sRGBEncoding
    if (repeat > 1) { t.repeat.set(repeat, repeat); t.wrapS = t.wrapT = THREE.RepeatWrapping }
    return t
}
function uv2(mesh) {
    mesh.geometry.setAttribute('uv2', new THREE.Float32BufferAttribute(mesh.geometry.attributes.uv.array, 2))
}
function surface(folder, repeat = 1) {
    return new THREE.MeshStandardMaterial({ map: texture(folder, 'color', repeat), aoMap: texture(folder, 'ambientOcclusion', repeat), normalMap: texture(folder, 'normal', repeat), roughnessMap: texture(folder, 'roughness', repeat) })
}
const house = new THREE.Group()
scene.add(house)
const walls = new THREE.Mesh(new THREE.BoxGeometry(4, 2.5, 4), surface('bricks'))
walls.position.y = 1.25
uv2(walls)
walls.castShadow = true
house.add(walls)
const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1, 4), new THREE.MeshStandardMaterial({ color: '#b35f45' }))
roof.rotation.y = Math.PI * 0.25
roof.position.y = 3
house.add(roof)
const door = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2, 100, 100), new THREE.MeshStandardMaterial({ map: texture('door','color'), transparent: true, alphaMap: texture('door','alpha'), aoMap: texture('door','ambientOcclusion'), displacementMap: texture('door','height'), displacementScale: 0.1, normalMap: texture('door','normal'), metalnessMap: texture('door','metalness'), roughnessMap: texture('door','roughness') }))
door.position.set(0, 1, 2.01)
uv2(door)
house.add(door)
const bushGeometry = new THREE.SphereGeometry(1,16,16)
const bushMaterial = new THREE.MeshStandardMaterial({ color: '#89c854' })
for (const [scale,x,y,z] of [[0.5,0.8,0.2,2.2],[0.25,1.4,0.1,2.1],[0.4,-0.8,0.1,2.2],[0.15,-1,0.05,2.6]]) {
    const bush = new THREE.Mesh(bushGeometry,bushMaterial)
    bush.scale.setScalar(scale); bush.position.set(x,y,z); bush.castShadow = true; house.add(bush)
}
const graves = new THREE.Group()
scene.add(graves)
const graveGeometry = new THREE.BoxGeometry(0.6,0.8,0.2)
const graveMaterial = new THREE.MeshStandardMaterial({ color: '#b2b6b1' })
for (let i=0;i<50;i++) {
    const angle = Math.random()*Math.PI*2, radius = 3+Math.random()*6
    const grave = new THREE.Mesh(graveGeometry,graveMaterial)
    grave.position.set(Math.cos(angle)*radius,0.3,Math.sin(angle)*radius)
    grave.rotation.z = (Math.random()-0.5)*0.4
    grave.rotation.y = (Math.random()-0.5)*0.4
    grave.castShadow = true; graves.add(grave)
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20,20),surface('grass',8))
uv2(floor)
floor.rotation.x = -Math.PI*0.5
floor.receiveShadow = true
scene.add(floor)
scene.fog = new THREE.Fog('#262837',1,15)
const ambientLight = new THREE.AmbientLight('#b9d5ff',0.12)
const moonLight = new THREE.DirectionalLight('#b9d5ff',0.12)
moonLight.position.set(4,5,-2)
scene.add(ambientLight,moonLight)
const doorLight = new THREE.PointLight('#ff7d46',1,7)
doorLight.position.set(0,2.2,2.7)
house.add(doorLight)
const ghost1 = new THREE.PointLight('#ff00ff',2,3)
const ghost2 = new THREE.PointLight('#00ffff',2,3)
const ghost3 = new THREE.PointLight('#ffff00',2,3)
scene.add(ghost1,ghost2,ghost3)
for (const light of [moonLight,doorLight,ghost1,ghost2,ghost3]) {
    light.castShadow = true
    light.shadow.mapSize.set(256,256)
    light.shadow.camera.far = light === moonLight ? 15 : 7
    light.shadow.camera.updateProjectionMatrix()
}
gui.add(ambientLight,'intensity',0,1,0.001).name('Ambient light')
gui.add(moonLight,'intensity',0,1,0.001).name('Moon light')
gui.add(doorLight,'intensity',0,3,0.001).name('Door light')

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
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.x = 4
camera.position.y = 2
camera.position.z = 5
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animate
 */
renderer.setClearColor('#262837')
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Ghost lights orbit the house and move vertically
    const a = elapsedTime*0.5, b = -elapsedTime*0.32, c = -elapsedTime*0.18
    ghost1.position.set(Math.cos(a)*4,Math.sin(elapsedTime*3),Math.sin(a)*4)
    ghost2.position.set(Math.cos(b)*5,Math.sin(elapsedTime*4)+Math.sin(elapsedTime*2.5),Math.sin(b)*5)
    ghost3.position.set(Math.cos(c)*(7+Math.sin(elapsedTime*0.32)),Math.sin(elapsedTime*4)+Math.sin(elapsedTime*2.5),Math.sin(c)*(7+Math.sin(elapsedTime*0.5)))
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()