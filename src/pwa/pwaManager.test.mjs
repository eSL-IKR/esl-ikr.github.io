import assert from 'node:assert/strict';
import test from 'node:test';
import { isIosSafari, isStandaloneMode, shouldPrecache3dAsset, shouldPrecacheAsset } from './pwaManager.js';

test('PWA helpers detect standalone mode, iOS Safari, and precache allowlist cleanly', () => {
  assert.equal(isStandaloneMode({ matchMedia: () => ({ matches: true }), navigator: {} }), true);
  assert.equal(isStandaloneMode({ matchMedia: () => ({ matches: false }), navigator: { standalone: true } }), true);
  assert.equal(isStandaloneMode({ matchMedia: () => ({ matches: false }), navigator: {} }), false);

  const iosSafariUa =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
  const iosChromeUa =
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/125.0.0.0 Mobile/15E148 Safari/604.1';
  const androidChromeUa =
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Mobile Safari/537.36';

  assert.equal(isIosSafari(iosSafariUa), true);
  assert.equal(isIosSafari(iosChromeUa), false);
  assert.equal(isIosSafari(androidChromeUa), false);

  assert.equal(shouldPrecacheAsset('assets/IKR3053-abc123.js'), true);
  assert.equal(shouldPrecacheAsset('assets/IKR3053QuizData-xyz999.js'), true);
  assert.equal(shouldPrecacheAsset('assets/index-abc123.css'), true);
  assert.equal(shouldPrecacheAsset('concept-art/fiber-tir.jpg'), true);

  assert.equal(shouldPrecacheAsset('assets/three.module-CpxfkOpo.js'), false);
  assert.equal(shouldPrecacheAsset('assets/GLTFLoader-C8-DK8lt.js'), false);
  assert.equal(shouldPrecacheAsset('assets/PCLab3D-Co1XCcDh.js'), false);
  assert.equal(shouldPrecacheAsset('assets/HeroModel3D-COc1hlmQ.js'), false);
  assert.equal(shouldPrecacheAsset('models/Rack_Server_3_Semester_Pintu.glb'), false);
  assert.equal(shouldPrecacheAsset('IKR3033_Fiber_Cabling.pdf'), false);

  assert.equal(shouldPrecache3dAsset('models/Rack_Server_3_Semester_Pintu.glb'), true);
  assert.equal(shouldPrecache3dAsset('models/semester-1.glb'), true);
  assert.equal(shouldPrecache3dAsset('draco/draco_decoder.wasm'), true);
  assert.equal(shouldPrecache3dAsset('draco/draco_decoder.js'), true);
  assert.equal(shouldPrecache3dAsset('assets/three.module-CpxfkOpo.js'), true);
  assert.equal(shouldPrecache3dAsset('assets/GLTFLoader-C8-DK8lt.js'), true);
  assert.equal(shouldPrecache3dAsset('assets/PCLab3D-Co1XCcDh.js'), true);
  assert.equal(shouldPrecache3dAsset('assets/IKR3053-abc123.js'), false);
  assert.equal(shouldPrecache3dAsset('IKR3033_Fiber_Cabling.pdf'), false);
  assert.equal(shouldPrecache3dAsset('videos/demo.mp4'), false);
});
