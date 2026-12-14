import * as T from "three";
import { model } from "./models";
export const views = {
  airfield: [-0.49, 0.34, 4.45],
  farm: [0.56, 0.49, 5.6],
  room: [0.55, 0.43, 5.6],
  vault: [0.48, 0.35, 5.25],
  study: [0.38, 0.54, 5.05],
  robot: [0.32, 0.23, 4.85],
};
export type Key = keyof typeof views;

export function renderer(poster = false) {
  const gl = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: poster,
    failIfMajorPerformanceCaveat: !poster,
  });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  const key = new T.DirectionalLight("#fff4dd", 2.5);
  key.position.set(-4, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    top: 4,
    bottom: -4,
    left: -4,
    right: 4,
    near: 0.5,
    far: 24,
  });
  key.shadow.normalBias = 0.022;
  const rim = new T.DirectionalLight("#cef1ff", 2.1);
  rim.position.set(3, 4, -6);
  scene.add(key, rim, new T.HemisphereLight("#ffffff", "#c7bda5", 1.65));
  const camera = new T.OrthographicCamera(-4, 4, 2.5, -2.5, 0.01, 60);
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.57,
    metalness: 0.16,
  });
  let mesh: T.Mesh | undefined, current: Key | undefined;
  let plane: T.Mesh | undefined;
  const canvas = gl.domElement;
  function draw(id: Key, yaw = 0, lift = 0) {
    if (current !== id) {
      if (plane) {
        scene.remove(plane);
        plane.geometry.dispose();
        plane = undefined;
      }
      if (id === "airfield") {
        plane = new T.Mesh(model("virus"), material);
        plane.scale.setScalar(0.344);
        plane.castShadow = true;
        scene.add(plane);
      }
      if (mesh) {
        scene.remove(mesh);
        mesh.geometry.dispose();
      }
      mesh = new T.Mesh(model(id), material);
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(mesh);
      current = id;
      gl.shadowMap.needsUpdate = true;
    }
    if (plane) {
      plane.position.set(
        -0.18 - 0.64 * Math.sin(yaw),
        0.98 + 0.12 * Math.sin(yaw * 2),
        0.04,
      );
      plane.rotation.set(0.21 + 0.15 * Math.sin(yaw), 0.25, -0.09);
      gl.shadowMap.needsUpdate = true;
    }
    const [angle, pitch, scale] = views[id];
    const a = angle + yaw,
      b = pitch + lift;
    const padding =
      0.15 * Math.abs(Math.sin(yaw / 2)) + 0.38 * Math.max(0, lift);
    camera.zoom = 5 / (scale * (1 + padding));
    camera.updateProjectionMatrix();
    camera.position.set(
      12 * Math.sin(a) * Math.cos(b),
      12 * Math.sin(b),
      12 * Math.cos(a) * Math.cos(b),
    );
    camera.lookAt(0, 0, 0);
    gl.render(scene, camera);
  }
  function dispose() {
    canvas.remove();
    plane?.geometry.dispose();
    mesh?.geometry.dispose();
    material.dispose();
    key.shadow.dispose();
    gl.dispose();
    gl.forceContextLoss();
  }
  return {
    draw,
    canvas,
    dispose,
    resize: (height: number) =>
      gl.setSize(Math.round(height * 1.6), height, false),
  };
}
