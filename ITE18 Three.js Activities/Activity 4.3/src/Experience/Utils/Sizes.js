import EventEmitter from './EventEmitter.js'
export default class Sizes extends EventEmitter { constructor(){super();this.resize=()=>{this.width=innerWidth;this.height=innerHeight;this.pixelRatio=Math.min(devicePixelRatio,2);this.trigger('resize')};this.resize();window.addEventListener('resize',this.resize)} destroy(){window.removeEventListener('resize',this.resize);this.off('resize')} }
