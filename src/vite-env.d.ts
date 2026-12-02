/// <reference types="vite/client" />

declare module "troika-three-text" {
  import * as THREE from "three";
  export class Text extends THREE.Mesh {
    text: string;
    fontSize: number;
    color: string | number;
    outlineWidth: number;
    outlineColor: string | number;
    anchorX: string | number;
    anchorY: string | number;
    sync(): void;
  }
}
