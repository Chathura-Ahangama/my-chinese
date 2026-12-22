declare module "sherpa-onnx-node" {
  export class OfflineTts {
    static createAsync(config:object):Promise<OfflineTts>;
    generateAsync(options:{text:string;sid:number;speed:number}):Promise<{sampleRate:number;samples:Float32Array}>;
  }
}
