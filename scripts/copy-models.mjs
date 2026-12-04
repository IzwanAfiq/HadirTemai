// Copies the face-api model files the app uses into public/models.
import { cpSync, existsSync, mkdirSync } from 'node:fs';
const src = 'node_modules/@vladmandic/face-api/model';
const dest = 'public/models';
const files = ['tiny_face_detector_model', 'face_landmark_68_model', 'face_recognition_model'];
if (!existsSync(src)) { console.warn('face-api models not found, skipping'); process.exit(0); }
mkdirSync(dest, { recursive: true });
for (const f of files) {
  cpSync(`${src}/${f}-weights_manifest.json`, `${dest}/${f}-weights_manifest.json`);
  cpSync(`${src}/${f}.bin`, `${dest}/${f}.bin`);
}
console.log('face-api models copied to public/models');
