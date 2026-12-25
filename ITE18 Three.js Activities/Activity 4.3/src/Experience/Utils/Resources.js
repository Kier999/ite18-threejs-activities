import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import EventEmitter from './EventEmitter.js'
export default class Resources extends EventEmitter {constructor(sources){super();this.items={};this.toLoad=sources.length;this.loaded=0;this.loaders={gltfModel:new GLTFLoader(),texture:new THREE.TextureLoader(),cubeTexture:new THREE.CubeTextureLoader()};for(const source of sources)this.loaders[source.type].load(source.path,file=>{this.items[source.name]=file;if(++this.loaded===this.toLoad)this.trigger('ready')},undefined,error=>{console.error('Failed to load',source.name,error);this.trigger('error',[error])})} }
