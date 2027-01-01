// Camera controller: owns the orbit target and all pan / rotate / zoom / follow /
// center-on-unit math. Pure presentation — it never touches game rules. The input
// controller calls these methods on drag; the render layer's move animation calls
// follow() each frame while a unit walks.

import * as THREE from 'three';

const INITIAL_ZOOM = 17;
const PHONE_ZOOM = 12; // closer, so units stay big enough to tap
const PHONE_SIDE = 520;
/** How far a walking unit gets ahead of the camera, in world units. */
const FOLLOW_LAG = { close: 1.8, loose: 6 };
const CAMERA_TWEEN_MS = 400;
const CENTER_SKIP_DIST_SQ = 1.8 * 1.8;
const ZOOM_MIN = 1;
const ZOOM_MAX = 40;
const ELEVATION_MIN = -Math.PI * 0.4;
const ELEVATION_MAX = Math.PI * 0.4;
/** Radians turned per pixel dragged. */
export const ROTATE_SENSITIVITY = 0.004;

export class CameraController {
  constructor(view, tween) {
    this.view = view;
    this.tween = tween;
    this.camera = view.camera;
    this.target = new THREE.Vector3();
    const { clientWidth, clientHeight } = view.container;
    const zoom = Math.min(clientWidth, clientHeight) < PHONE_SIDE ? PHONE_ZOOM : INITIAL_ZOOM;
    this.offset = new THREE.Vector3(12, 38, 16).normalize().multiplyScalar(zoom);
    this.followEnabled = true;
    this._cameraTween = null;
    this._zoomDir = new THREE.Vector3();
    this._orbitOffset = new THREE.Vector3();
    this._panPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this._panHit = new THREE.Vector3();
    this._panPrev = new THREE.Vector3();
    this._raycaster = new THREE.Raycaster();
    this._endTarget = new THREE.Vector3();
    this._endPosition = new THREE.Vector3();
    this._camScratch = new THREE.Vector3();
    this._startTarget = new THREE.Vector3();
    this._startPosition = new THREE.Vector3();
    this._lastCenterKey = null;

    // Initial framing on the board center.
    const w = view.world;
    this.target.copy(view.worldPos((w.w / 2) | 0, (w.h / 2) | 0));
    this.camera.position.copy(this.target).add(this.offset);
    this.camera.lookAt(this.target);
  }

  disableFollow() {
    this.followEnabled = false;
  }

  _setCameraActive(active) {
    this.view.setPresentationActive({ camera: active, tweens: this.tween.active });
  }

  _cancelCameraTween() {
    if (this._cameraTween) {
      this._cameraTween.cancel();
      this._cameraTween = null;
    }
    this._setCameraActive(false);
  }

  _orbitDir(out) {
    out.copy(this.camera.position).sub(this.target);
    if (out.lengthSq() < 0.01) out.copy(this.offset);
    return out.normalize();
  }

  zoom(deltaY, sensitivity = 0.005) {
    const dist = this.camera.position.distanceTo(this.target);
    const newDist = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, dist + deltaY * sensitivity));
    this._orbitDir(this._zoomDir);
    this.camera.position.copy(this.target).add(this._zoomDir.multiplyScalar(newDist));
    this.camera.lookAt(this.target);
    this.view.requestRender();
  }

  rotate(dxPixels, dyPixels) {
    this._orbitOffset.copy(this.camera.position).sub(this.target);
    const r = this._orbitOffset.length();
    if (r < 0.001) return;
    let azimuth = Math.atan2(this._orbitOffset.x, this._orbitOffset.z);
    let elevation = Math.asin(Math.max(-1, Math.min(1, this._orbitOffset.y / r)));
    azimuth -= dxPixels * ROTATE_SENSITIVITY;
    elevation += dyPixels * ROTATE_SENSITIVITY;
    elevation = Math.max(ELEVATION_MIN, Math.min(ELEVATION_MAX, elevation));
    this._orbitOffset.x = r * Math.cos(elevation) * Math.sin(azimuth);
    this._orbitOffset.y = r * Math.sin(elevation);
    this._orbitOffset.z = r * Math.cos(elevation) * Math.cos(azimuth);
    this.camera.position.copy(this.target).add(this._orbitOffset);
    this.camera.lookAt(this.target);
    this.view.requestRender();
  }

  /** Pan by dragging the ground plane from one NDC point to another. */
  panFromNdc(prevNdc, currNdc) {
    this._panPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, this.target.y, 0));
    this._raycaster.setFromCamera(new THREE.Vector2(prevNdc.x, prevNdc.y), this.camera);
    this._raycaster.ray.intersectPlane(this._panPlane, this._panPrev);
    this._raycaster.setFromCamera(new THREE.Vector2(currNdc.x, currNdc.y), this.camera);
    this._raycaster.ray.intersectPlane(this._panPlane, this._panHit);
    const delta = this._panPrev.sub(this._panHit);
    this.target.add(delta);
    this.camera.position.add(delta);
    this.camera.lookAt(this.target);
    this.view.requestRender();
  }

  /**
   * Called each frame of a walk to keep the unit framed. The camera catches up by the
   * distance walked, so it behaves the same at any frame rate and game speed.
   * @param {number} walked world units since the last call
   * @param {'close'|'loose'} [how] close keeps the unit near the middle of the screen
   */
  follow(position, walked, how = 'loose') {
    if (!this.followEnabled || this._cameraTween) return;
    let dist = this.camera.position.distanceTo(this.target);
    if (dist < 0.1) dist = INITIAL_ZOOM;
    this._orbitDir(this._zoomDir);
    this.target.lerp(position, 1 - Math.exp(-walked / FOLLOW_LAG[how]));
    this._camScratch.copy(this._zoomDir).multiplyScalar(dist);
    this.camera.position.copy(this.target).add(this._camScratch);
    this.camera.lookAt(this.target);
  }

  centerOn(gx, gy, instant = false) {
    const centerKey = `${gx},${gy}`;
    this.view.worldPos(gx, gy, this._endTarget);
    const distSq = this.target.distanceToSquared(this._endTarget);
    if (distSq < CENTER_SKIP_DIST_SQ && this._lastCenterKey === centerKey && !this._cameraTween) {
      return;
    }
    this._lastCenterKey = centerKey;
    this.followEnabled = true;

    let zoomDist = this.camera.position.distanceTo(this.target);
    if (zoomDist < 0.1) zoomDist = INITIAL_ZOOM;
    this._orbitDir(this._zoomDir);
    this._endPosition.copy(this._endTarget).add(this._camScratch.copy(this._zoomDir).multiplyScalar(zoomDist));

    if (instant) {
      this._cancelCameraTween();
      this.target.copy(this._endTarget);
      this.camera.position.copy(this._endPosition);
      this.camera.lookAt(this.target);
      this.view.markDirty();
      return;
    }

    this._travel(CAMERA_TWEEN_MS, (t) => t * (2 - t));
  }

  /** Where the camera stands, seen from what it looks at. */
  stance() {
    return this.camera.position.clone().sub(this.target);
  }

  /** Step to another stance, still looking at the same spot. */
  stand(stance) {
    this._cancelCameraTween();
    this.camera.position.copy(this.target).add(stance);
    this.camera.lookAt(this.target);
    this.view.markDirty();
  }

  /** Move calmly to look at `point` from `stance`. Resolves on arrival. */
  glide(point, stance, duration) {
    this._lastCenterKey = null;
    this._endTarget.copy(point);
    this._endPosition.copy(point).add(stance);
    return new Promise((resolve) => this._travel(duration, (t) => t * t * (3 - 2 * t), resolve));
  }

  /** Fly to _endTarget and _endPosition. */
  _travel(duration, ease, onArrival) {
    this._cancelCameraTween();
    this._startTarget.copy(this.target);
    this._startPosition.copy(this.camera.position);
    this._setCameraActive(true);
    this.view.requestRender();

    this._cameraTween = this.tween.add({
      duration,
      ease,
      onUpdate: (eased) => {
        this.target.lerpVectors(this._startTarget, this._endTarget, eased);
        this.camera.position.lerpVectors(this._startPosition, this._endPosition, eased);
        this.camera.lookAt(this.target);
        this.view.markDirty();
      },
      onComplete: () => {
        this._cameraTween = null;
        this._setCameraActive(false);
        this.view.markDirty();
        onArrival?.();
      },
    });
  }
}
