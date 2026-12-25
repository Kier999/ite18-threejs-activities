import * as THREE from 'three'
import Sizes from './Utils/Sizes.js'
import Time from './Utils/Time.js'
import Debug from './Utils/Debug.js'
import Resources from './Utils/Resources.js'
import Camera from './Camera.js'
import Renderer from './Renderer.js'
import World from './World/World.js'
import sources from './sources.js'
let instance=null
export default class Experience {constructor(canvas){if(instance)return instance;instance=this;window.experience=this;this.canvas=canvas;this.debug=new Debug();this.sizes=new Sizes();this.time=new Time();this.scene=new THREE.Scene();this.resources=new Resources(sources);this.camera=new Camera(this);this.renderer=new Renderer(this);this.world=new World(this);this.sizes.on('resize',()=>this.resize());this.time.on('tick',()=>this.update())} resize(){this.camera.resize();this.renderer.resize()} update(){this.camera.update();this.world.update();this.renderer.update()} destroy(){this.sizes.destroy();this.time.destroy();this.resources.off('ready');this.world.fox?.animation.mixer.stopAllAction();this.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of [o.material].flat()){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose()}}});this.scene.environment?.dispose();this.camera.controls.dispose();this.renderer.instance.dispose();this.debug.destroy();instance=null;delete window.experience} }
