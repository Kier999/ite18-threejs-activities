import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import GUI from 'lil-gui'
const gui = new GUI(), scene = new THREE.Scene()
const canvas = document.querySelector('canvas.webgl')
const camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, .1, 100)
camera.position.set(4,1,-4)
const controls = new OrbitControls(camera,canvas); controls.enableDamping=true
const renderer = new THREE.WebGLRenderer({canvas,antialias:true})
renderer.physicallyCorrectLights=true; renderer.outputEncoding=THREE.sRGBEncoding
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=3
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap
const light=new THREE.DirectionalLight(0xffffff,3); light.position.set(.25,3,-2.25); light.castShadow=true
light.shadow.camera.far=15; light.shadow.mapSize.set(1024,1024); light.shadow.normalBias=.05; scene.add(light)
const settings={model:'Hamburger',envMapIntensity:1,environment:0,background:true}
let model, env, request=0
function updateMaterials(){scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true; for(const m of [o.material].flat()){if(m.isMeshStandardMaterial){m.envMapIntensity=settings.envMapIntensity;m.needsUpdate=true}}}})}
function environment(){const old=env; env=new THREE.CubeTextureLoader().load(['px','nx','py','ny','pz','nz'].map(x=>`/textures/environmentMaps/${settings.environment}/${x}.jpg`));env.encoding=THREE.sRGBEncoding;scene.environment=env;scene.background=settings.background?env:null;old?.dispose();updateMaterials()}
const loader=new GLTFLoader()
function loadModel(){const id=++request; const helmet=settings.model==='Flight Helmet';loader.load(helmet?'/models/FlightHelmet/glTF/FlightHelmet.gltf':'/models/hamburger.glb',g=>{if(id!==request)return;if(model)scene.remove(model);model=g.scene;model.scale.setScalar(helmet?10:.3);model.position.set(0,helmet?-4:-1,0);scene.add(model);updateMaterials()},undefined,console.error)}
gui.add(settings,'model',['Hamburger','Flight Helmet']).onChange(loadModel)
gui.add(settings,'environment',[0,1,2,3]).onChange(environment)
gui.add(settings,'background').onChange(()=>scene.background=settings.background?env:null)
gui.add(settings,'envMapIntensity',0,4,.001).onChange(updateMaterials)
gui.add(light,'intensity',0,10,.001).name('lightIntensity');for(const axis of ['x','y','z'])gui.add(light.position,axis,-5,5,.001).name('light'+axis.toUpperCase())
gui.add(light.shadow,'normalBias',0,.2,.001);gui.add(light.shadow,'bias',-.01,.01,.0001)
gui.add(renderer,'toneMapping',{None:THREE.NoToneMapping,Linear:THREE.LinearToneMapping,Reinhard:THREE.ReinhardToneMapping,Cineon:THREE.CineonToneMapping,ACES:THREE.ACESFilmicToneMapping}).onChange(v=>{renderer.toneMapping=Number(v);updateMaterials()});gui.add(renderer,'toneMappingExposure',0,10,.001)
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))}window.addEventListener('resize',resize);resize();environment();loadModel();renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)})
