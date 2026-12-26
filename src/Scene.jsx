import { Component, Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Astronaut } from './components/Astronaut';
import * as THREE from 'three';

const vertex = `varying vec3 p;
void main(){ vec4 w = modelMatrix * vec4(position,1.0); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const fragment = `uniform float time; varying vec3 p;
void main(){
  float d=length(p.xz-cameraPosition.xz);
  float wave=sin(p.z*19.0+sin(p.x*1.7+time*.35)*1.8+time*.5);
  float fine=sin(p.z*47.0+p.x*2.0-time*.7);
  float glow=exp(-abs(p.x+1.5)*.34)*exp(-abs(p.z+1.0)*.075);
  float line=pow(max(0.0,wave*.72+fine*.28),6.0);
  vec3 c=mix(vec3(.012,.022,.065),vec3(.075,.13,.25),glow*.7);
  c+=vec3(.23,.39,.62)*line*(.15+glow*.8);
  c=mix(c,vec3(.018,.025,.085),smoothstep(14.0,65.0,d));
  gl_FragColor=vec4(c,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function Water() {
  const material = useRef();
  const uniforms = useMemo(() => ({ time: { value: 0 } }), []);
  useFrame(({ clock }) => {
    if (material.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      uniforms.time.value = clock.elapsedTime;
  });
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, -25]}>
    <planeGeometry args={[160, 160]} />
    <shaderMaterial ref={material} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
  </mesh>;
}

function Platform() {
  const group = useRef();
  const lines = useMemo(() => {
    const points = [];
    for (let i = 0; i < 140; i++) {
      const a = i * Math.PI * 2 / 140;
      points.push(Math.cos(a)*.38, 0, Math.sin(a)*.38,
        Math.cos(a+.7)*1.24, 0, Math.sin(a+.7)*1.24);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    return geometry;
  }, []);
  useFrame((_, delta) => {
    if (group.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) group.current.rotation.y += delta * .08;
  });
  return <group position={[0, -1.04, 0]} ref={group}>
    <lineSegments geometry={lines}><lineBasicMaterial color="#73d9e9" transparent opacity={.65} /></lineSegments>
    {[.38, 1.24, 1.31].map(r => <mesh key={r} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r, r + .012, 96]} /><meshBasicMaterial color="#83e7f2" side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}

function Rig() {
  useFrame(({ camera, pointer }, delta) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * .28, 3, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.5 + pointer.y * .12, 3, delta);
    camera.lookAt(0, .05, 0);
  });
  return null;
}

const stars = Array.from({ length: 100 }, (_, i) => ({
  left: `${(i * 73.137) % 100}%`, top: `${(i * 37.719) % 100}%`,
  opacity: .2 + (i % 5) * .13, width: i % 9 === 0 ? 3 : 2,
}));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Scene() {
  return <div className="scene-art">
    <div className="stars">{stars.map((style, i) => <i key={i} style={style} />)}</div>
    <div className="floating-preview preview-left"><img src="/assets/projects/scholarbee.png" alt="" /></div>
    <div className="floating-preview preview-right"><img src="/assets/projects/real-time.png" alt="" /></div>
    <div className="scene-glyphs"><span>{'{ }'}</span><span>{'</>'}</span><span>✦</span><span>∑</span><span>[ ]</span></div>
    <SceneBoundary><Canvas camera={{ position: [0, 1.5, 6], fov: 43 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <pointLight position={[-3, 1, 1]} intensity={18} color="#75cfff" />
      <Water /><Platform />
      <Suspense fallback={null}><Astronaut scale={.38} position={[0, -1, 0]} /></Suspense>
      <Rig />
    </Canvas></SceneBoundary>
  </div>;
}
