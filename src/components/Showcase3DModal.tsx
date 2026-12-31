import { ExternalLink, FileText, Github, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { StreetHotspot } from '../content/districts';
import { projects } from '../content/projects';
import type { ProjectRecord } from '../content/projects';
import { ProjectConstellation } from './ProjectConstellation';

interface Showcase3DModalProps {
  landmark: StreetHotspot;
  initialProjectId?: string;
  onClose: () => void;
  onOpenPortfolio: () => void;
}

function makeGouacheSurfaceTexture(baseHex: string, grainAlpha = 0.08): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const light = Math.random() > 0.5;
    ctx.fillStyle = light
      ? `rgba(246, 241, 231, ${grainAlpha * Math.random()})`
      : `rgba(23, 43, 40, ${grainAlpha * Math.random()})`;
    ctx.fillRect(x, y, 2 + Math.random() * 5, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTabletScreenTexture(project: ProjectRecord): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const ctx = canvas.getContext('2d')!;

  // Warm paper browser frame
  ctx.fillStyle = '#F6F1E7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top browser chrome bar
  ctx.fillStyle = '#172B28';
  ctx.fillRect(0, 0, canvas.width, 52);

  // Traffic dots in terracotta/gold/sage
  const dots = ['#B65C3D', '#D5B778', '#798B62'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(32 + i * 24, 26, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // Address pill
  ctx.fillStyle = 'rgba(246, 241, 231, 0.14)';
  ctx.fillRect(140, 13, 620, 26);
  ctx.fillStyle = '#EAD9BC';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText(`portfolio.local/projects/${project.id}`, 160, 31);

  // Left hero pane inside the 2.5D window
  ctx.fillStyle = project.boxColor;
  ctx.fillRect(42, 86, 470, 470);
  ctx.strokeStyle = project.accentColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(58, 102, 438, 438);

  // Subtle architectural motif inside preview
  ctx.strokeStyle = project.accentColor;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(277, 360, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(277, 360, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Category tag
  ctx.fillStyle = project.accentColor;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(project.category.toUpperCase(), 80, 152);

  // Project name
  ctx.fillStyle = project.labelInk;
  ctx.font = '700 48px "Fraunces", Georgia, serif';
  const words = project.name.split(' ');
  let line = '';
  let y = 232;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 390) {
      ctx.fillText(line, 80, y);
      line = w;
      y += 54;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 80, y);

  // Status Stamp
  ctx.fillStyle = project.accentColor;
  ctx.fillRect(80, 472, 180, 40);
  ctx.fillStyle = '#172B28';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(project.status.toUpperCase(), 102, 498);

  // Right preview detail column
  ctx.fillStyle = '#1C1B18';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Project Preview', 548, 128);

  ctx.fillStyle = '#5E5B52';
  ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Interactive 2.5D window inside', 548, 168);
  ctx.fillText('the 3D archival laptop.', 548, 196);
  ctx.fillText('Add a real screenshot URL in', 548, 240);
  ctx.fillText('src/content/projects.ts to swap', 548, 268);
  ctx.fillText('this cover automatically.', 548, 296);

  // Tech chips
  ctx.font = '500 15px "JetBrains Mono", monospace';
  let tx = 548;
  project.technologies.forEach((tech) => {
    const tw = ctx.measureText(tech).width + 24;
    ctx.fillStyle = '#EAE5DA';
    ctx.fillRect(tx, 344, tw, 34);
    ctx.fillStyle = '#3A3832';
    ctx.fillText(tech, tx + 12, 366);
    tx += tw + 10;
  });

  // Footer action indicator
  ctx.fillStyle = '#B65C3D';
  ctx.fillRect(548, 466, 220, 46);
  ctx.fillStyle = '#F6F1E7';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Inspect & Details →', 576, 495);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export default function Showcase3DModal({
  landmark,
  initialProjectId,
  onClose,
  onOpenPortfolio,
}: Showcase3DModalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const isBazaar = landmark.districtId === 'bazaar';
  const [selectedProjectId, setSelectedProjectId] = useState(
    initialProjectId ?? projects[0].id
  );
  const [screenNotice, setScreenNotice] = useState<string | null>(null);
  const activeProject =
    projects.find((p) => p.id === selectedProjectId) ?? projects[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);

    // Responsive camera framing so the entire tablet/plinth ALWAYS fits cleanly on any display scale
    const fitCamera = (cw: number, ch: number) => {
      const aspect = Math.max(0.35, cw / Math.max(1, ch));
      camera.aspect = aspect;
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const halfObjH = isBazaar ? 1.95 : 1.85;
      const halfObjW = isBazaar ? 2.65 : 2.15;
      const distV = halfObjH / Math.tan(fovRad / 2);
      const distH = halfObjW / (Math.tan(fovRad / 2) * aspect);
      const dist = Math.max(distV, distH) * 1.12;
      camera.position.set(0, 0.35, dist);
      camera.lookAt(0, 0.12, 0);
      camera.updateProjectionMatrix();
    };
    fitCamera(width, height);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight('#FAF2E1', 1.2);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#FFF3D6', 1.5);
    keyLight.position.set(-4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#D5B778', 0.75);
    rimLight.position.set(5, 3, -4);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);
    const disposables: { dispose: () => void }[] = [];
    let screenMesh: THREE.Mesh | null = null;

    if (isBazaar) {
      // Sleek Gouache-Textured 3D Archival Tablet with Clickable Project Screen
      const chassisTex = makeGouacheSurfaceTexture('#172B28', 0.12);
      const chassisMat = new THREE.MeshStandardMaterial({
        map: chassisTex,
        roughness: 0.46,
        metalness: 0.35,
      });
      const brassMat = new THREE.MeshStandardMaterial({
        color: '#D5B778',
        roughness: 0.34,
        metalness: 0.72,
      });
      const terracottaMat = new THREE.MeshStandardMaterial({
        color: '#B65C3D',
        roughness: 0.52,
        metalness: 0.2,
      });

      // Slim sculpted tablet body
      const bodyGeo = new THREE.BoxGeometry(4.45, 2.95, 0.14);
      const body = new THREE.Mesh(bodyGeo, chassisMat);
      body.position.set(0, 0.18, 0);
      group.add(body);

      // Crisp brass outer rim bevel
      const rimGeo = new THREE.BoxGeometry(4.53, 3.03, 0.09);
      const rim = new THREE.Mesh(rimGeo, brassMat);
      rim.position.set(0, 0.18, -0.01);
      group.add(rim);

      // Tiny top camera lens dot
      const camGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.04, 16);
      const cam = new THREE.Mesh(camGeo, brassMat);
      cam.rotation.x = Math.PI / 2;
      cam.position.set(0, 1.54, 0.07);
      group.add(cam);

      // Clickable 2.5D Project Preview Screen
      const screenTex = makeTabletScreenTexture(activeProject);
      const screenGeo = new THREE.PlaneGeometry(4.12, 2.58);
      const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.set(0, 0.15, 0.078);
      group.add(screen);
      screenMesh = screen;

      // Subtle minimal back kickstand bar resting below tablet
      const standGeo = new THREE.BoxGeometry(1.75, 0.1, 0.55);
      const stand = new THREE.Mesh(standGeo, terracottaMat);
      stand.position.set(0, -1.36, -0.18);
      group.add(stand);

      disposables.push(
        chassisTex,
        chassisMat,
        brassMat,
        terracottaMat,
        bodyGeo,
        rimGeo,
        camGeo,
        screenTex,
        screenGeo,
        screenMat,
        standGeo
      );
    } else {
      // 3D Archival Plinth for non-Bazaar landmarks
      const plinthGeo = new THREE.CylinderGeometry(1.9, 2.05, 0.22, 48);
      const plinthMat = new THREE.MeshStandardMaterial({
        color: '#D7CBB6',
        roughness: 0.82,
      });
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.y = -1.35;
      group.add(plinth);

      const ringGeo = new THREE.TorusGeometry(1.91, 0.032, 16, 64);
      const ringMat = new THREE.MeshStandardMaterial({
        color: '#B65C3D',
        roughness: 0.42,
        metalness: 0.35,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -1.24;
      group.add(ring);

      const loader = new THREE.TextureLoader();
      const tex = loader.load(landmark.spriteSrc);
      tex.colorSpace = THREE.SRGBColorSpace;
      const aspect = landmark.width / landmark.height;
      const cardH = 2.85;
      const cardW = cardH * aspect;
      const cardGeo = new THREE.PlaneGeometry(cardW, cardH);
      const cardMat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        side: THREE.DoubleSide,
        roughness: 0.78,
        alphaTest: 0.05,
      });
      const card = new THREE.Mesh(cardGeo, cardMat);
      card.position.y = 0.2;
      group.add(card);

      disposables.push(plinthGeo, plinthMat, ringGeo, ringMat, tex, cardGeo, cardMat);
    }

    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = -0.22;
    let targetRotX = 0.08;
    let hoverRotY = -0.22;
    let hoverRotX = 0.08;
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onDown = (e: PointerEvent) => {
      dragging = true;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.hypot(dx, dy);
        targetRotY += dx * 0.008;
        targetRotX = Math.max(-0.35, Math.min(0.42, targetRotX + dy * 0.005));
        lastX = e.clientX;
        lastY = e.clientY;
      } else {
        const rect = renderer.domElement.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        hoverRotY = -0.22 + nx * 0.34;
        hoverRotX = 0.08 + ny * 0.14;
      }
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      // Clicking directly on the 3D laptop screen opens the project link!
      if (movedDist < 7 && screenMesh) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.intersectObject(screenMesh).length > 0) {
          const url = activeProject.demo || activeProject.github;
          if (url) {
            window.open(url, '_blank', 'noopener,noreferrer');
          } else {
            setScreenNotice(
              `Add a verified demo or GitHub URL for ${activeProject.name} in src/content/projects.ts to launch it directly from this screen.`
            );
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointercancel', onUp);

    const onResize = () => {
      const nw = container.clientWidth || 520;
      const nh = container.clientHeight || 420;
      fitCamera(nw, nh);
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!dragging && !prefersReduced) {
        targetRotY += (hoverRotY - targetRotY) * 0.04;
        targetRotX += (hoverRotX - targetRotX) * 0.04;
      }
      group.rotation.y += (targetRotY - group.rotation.y) * 0.09;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.09;
      group.position.y = prefersReduced ? 0 : Math.sin(t * 1.3) * 0.045;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointercancel', onUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isBazaar, activeProject, landmark]);

  return (
    <div
      className="showcase-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="showcase-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="showcase-dialog">
        <div ref={stageRef} className="showcase-3d-stage">
          {isBazaar && <ProjectConstellation filter={activeProject.category} />}
        </div>

        <div className="showcase-info">
          <div>
            <div className="showcase-info-top">
              <span className="showcase-tag">
                {isBazaar ? `Bazaar · ${activeProject.category}` : landmark.tag}
              </span>
              <button
                type="button"
                className="showcase-close"
                aria-label="Close preview"
                onClick={onClose}
              >
                <X size={16} strokeWidth={2} />
              </button>
            </div>

            <h2 id="showcase-modal-title" className="showcase-title">
              {isBazaar ? activeProject.name : landmark.label}
            </h2>
            <p className="showcase-subtitle">
              {isBazaar ? '3D Archival Tablet · Clickable Preview' : landmark.subtitle}
            </p>

            <span className="showcase-status">
              {isBazaar ? `Status: ${activeProject.status}` : 'Interactive Landmark'}
            </span>

            <p className="showcase-desc">
              {isBazaar ? activeProject.summary : landmark.detail}
            </p>

            {isBazaar && (
              <div className="showcase-project-tabs" role="tablist" aria-label="Projects">
                {projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={p.id === activeProject.id}
                    className={`showcase-tab ${p.id === activeProject.id ? 'is-active' : ''}`}
                    onClick={() => setSelectedProjectId(p.id)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="showcase-actions">
              {isBazaar && activeProject.github && (
                <a
                  href={activeProject.github}
                  className="btn btn-secondary-dark"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github size={16} />
                  <span>GitHub</span>
                </a>
              )}
              {isBazaar && activeProject.demo && (
                <a
                  href={activeProject.demo}
                  className="btn btn-primary"
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={16} />
                  <span>Live Demo</span>
                </a>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={onOpenPortfolio}
              >
                <FileText size={16} />
                <span>Open in Portfolio</span>
              </button>
            </div>
            {(screenNotice || (!isBazaar && landmark.subtitle)) && (
              <p className="showcase-note">
                {screenNotice || landmark.subtitle}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
