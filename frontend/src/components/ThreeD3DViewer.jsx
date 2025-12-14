import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

const Simple3DViewer = ({
  modelUrl,
  selectedColor = '#ffffff',
  onColorChange,
  height = 600
}) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const modelRef = useRef(null);
  const controlsRef = useRef(null);
  const frameRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  
  // Chỉ 5 chức năng chính
  const [pattern, setPattern] = useState('none');
  const [patternColor, setPatternColor] = useState('#000000');
  const [materialType, setMaterialType] = useState('standard');
  const [roughness, setRoughness] = useState(0.5);
  const [metalness, setMetalness] = useState(0.1);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);

  const shoeColors = [
    { name: 'Trắng', value: '#ffffff' },
    { name: 'Đen', value: '#000000' },
    { name: 'Đỏ', value: '#c41e3a' },
    { name: 'Xanh', value: '#4169e1' },
    { name: 'Vàng', value: '#ffd700' },
    { name: 'Xanh Lá', value: '#228b22' },
    { name: 'Hồng', value: '#ff69b4' },
    { name: 'Xám', value: '#808080' },
    { name: 'Tím', value: '#800080' },
    { name: 'Cam', value: '#ff4500' },
    { name: 'Navy', value: '#001f3f' },
    { name: 'Nâu', value: '#8b4513' },
  ];

  const patterns = [
    { id: 'none', name: 'Không họa tiết', icon: '⬜' },
    { id: 'lv', name: 'Sọc LV', icon: '🔶' },
    { id: 'nike', name: 'Nike Swoosh', icon: '✓' },
    { id: 'checkered', name: 'Caro', icon: '⬛' },
    { id: 'stripes', name: 'Sọc ngang', icon: '▤' },
    { id: 'dots', name: 'Chấm bi', icon: '⚫' },
  ];

  const materialTypes = [
    { id: 'standard', name: 'Standard', icon: '🎨' },
    { id: 'glossy', name: 'Glossy', icon: '✨' },
    { id: 'matte', name: 'Matte', icon: '🌫️' },
    { id: 'metallic', name: 'Metallic', icon: '🔧' },
    { id: 'leather', name: 'Leather', icon: '👜' },
  ];

  // Tạo pattern textures
  const createPatternTexture = (patternType, color1, color2) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    if (patternType === 'lv') {
      ctx.fillStyle = color1;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = color2;
      ctx.lineWidth = 8;
      
      for (let i = -512; i < 1024; i += 60) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 512, 512);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(i + 30, 0);
        ctx.lineTo(i + 542, 512);
        ctx.stroke();
      }
      
      ctx.font = 'bold 40px Arial';
      ctx.fillStyle = color2;
      for (let y = 40; y < 512; y += 120) {
        for (let x = 40; x < 512; x += 120) {
          ctx.fillText('LV', x, y);
        }
      }
    } else if (patternType === 'nike') {
      ctx.fillStyle = color1;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = color2;
      
      for (let y = 0; y < 512; y += 100) {
        for (let x = 0; x < 512; x += 150) {
          ctx.beginPath();
          ctx.moveTo(x, y + 30);
          ctx.quadraticCurveTo(x + 40, y + 10, x + 80, y + 40);
          ctx.lineTo(x + 70, y + 50);
          ctx.quadraticCurveTo(x + 35, y + 25, x, y + 40);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (patternType === 'checkered') {
      const squareSize = 64;
      for (let y = 0; y < 512; y += squareSize) {
        for (let x = 0; x < 512; x += squareSize) {
          ctx.fillStyle = ((x / squareSize + y / squareSize) % 2 === 0) ? color1 : color2;
          ctx.fillRect(x, y, squareSize, squareSize);
        }
      }
    } else if (patternType === 'stripes') {
      const stripeWidth = 40;
      for (let x = 0; x < 512; x += stripeWidth * 2) {
        ctx.fillStyle = color1;
        ctx.fillRect(x, 0, stripeWidth, 512);
        ctx.fillStyle = color2;
        ctx.fillRect(x + stripeWidth, 0, stripeWidth, 512);
      }
    } else if (patternType === 'dots') {
      ctx.fillStyle = color1;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = color2;
      
      const spacing = 50;
      const radius = 15;
      for (let y = spacing; y < 512; y += spacing) {
        for (let x = spacing; x < 512; x += spacing) {
          const offset = (y / spacing % 2) * (spacing / 2);
          ctx.beginPath();
          ctx.arc(x + offset, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    return texture;
  };

  // Update material function
  const updateMaterial = (material) => {
    const baseColor = new THREE.Color(selectedColor);
    let newMaterial;
    
    switch (materialType) {
      case 'glossy':
        newMaterial = new THREE.MeshPhysicalMaterial({
          color: baseColor,
          roughness: 0.1,
          metalness: 0.9,
          clearcoat: 1.0,
          clearcoatRoughness: 0.1,
          reflectivity: 1.0,
          wireframe: wireframeMode,
        });
        break;
      case 'matte':
        newMaterial = new THREE.MeshStandardMaterial({
          color: baseColor,
          roughness: 1.0,
          metalness: 0.0,
          wireframe: wireframeMode,
        });
        break;
      case 'metallic':
        newMaterial = new THREE.MeshStandardMaterial({
          color: baseColor,
          roughness: 0.3,
          metalness: 1.0,
          wireframe: wireframeMode,
        });
        break;
      case 'leather':
        newMaterial = new THREE.MeshStandardMaterial({
          color: baseColor,
          roughness: 0.8,
          metalness: 0.1,
          wireframe: wireframeMode,
        });
        break;
      default:
        newMaterial = new THREE.MeshStandardMaterial({
          color: baseColor,
          roughness: roughness,
          metalness: metalness,
          wireframe: wireframeMode,
        });
    }

    if (pattern !== 'none' && !wireframeMode) {
      const texture = createPatternTexture(pattern, selectedColor, patternColor);
      newMaterial.map = texture;
      newMaterial.needsUpdate = true;
    }

    return newMaterial;
  };

  // Main scene setup
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f5f5);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      50, 
      mountRef.current.offsetWidth / height, 
      0.1, 
      1000
    );
    camera.position.set(0, 1.5, 4);

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: false,
    });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(mountRef.current.offsetWidth, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.8);
    mainLight.position.set(5, 10, 7);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.7);
    fillLight.position.set(-8, 6, -5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x4488ff, 0.8);
    rimLight.position.set(0, 5, -8);
    scene.add(rimLight);

    // Floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(25, 64),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.9,
        metalness: 0.05,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.2;
    controls.minDistance = 2.5;
    controls.maxDistance = 8;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.target.set(0, 1, 0);
    controlsRef.current = controls;

    // Test mode - create simple shoe
    if (!modelUrl) {
      const createTestShoe = () => {
        const group = new THREE.Group();
        
        const bodyGeometry = new THREE.BoxGeometry(0.8, 0.4, 1.5);
        const bodyMaterial = updateMaterial(new THREE.MeshStandardMaterial());
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.set(0, 0.2, 0);
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);
        
        const tongueGeometry = new THREE.BoxGeometry(0.6, 0.3, 0.4);
        const tongue = new THREE.Mesh(tongueGeometry, bodyMaterial.clone());
        tongue.position.set(0, 0.5, 0.4);
        tongue.rotation.x = -0.3;
        tongue.castShadow = true;
        group.add(tongue);
        
        const soleGeometry = new THREE.BoxGeometry(0.85, 0.15, 1.6);
        const soleMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
        const sole = new THREE.Mesh(soleGeometry, soleMaterial);
        sole.position.set(0, 0.075, 0);
        sole.castShadow = true;
        group.add(sole);
        
        const toeGeometry = new THREE.SphereGeometry(0.4, 16, 16, 0, Math.PI);
        const toe = new THREE.Mesh(toeGeometry, bodyMaterial.clone());
        toe.rotation.z = Math.PI / 2;
        toe.position.set(0, 0.2, 0.75);
        toe.castShadow = true;
        group.add(toe);
        
        return group;
      };
      
      const testShoe = createTestShoe();
      modelRef.current = testShoe;
      scene.add(testShoe);
      setLoading(false);
    } else {
      // Load FBX model
      const loader = new FBXLoader();
      loader.load(
        modelUrl,
        (object) => {
          modelRef.current = object;

          const box = new THREE.Box3().setFromObject(object);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          
          const maxDim = Math.max(size.x, size.y, size.z);
          const targetSize = 2.0;
          const scale = targetSize / maxDim;
          
          object.scale.set(scale, scale, scale);
          object.position.x = -center.x * scale;
          object.position.y = -box.min.y * scale;
          object.position.z = -center.z * scale;

          object.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              
              if (child.material) {
                child.material = updateMaterial(child.material);
              }
            }
          });

          scene.add(object);
          
          const modelHeight = size.y * scale;
          const cameraDistance = Math.max(3, modelHeight * 2.5);
          camera.position.set(0, modelHeight * 0.8, cameraDistance);
          controls.target.set(0, modelHeight * 0.5, 0);
          controls.update();

          setLoading(false);
        },
        (xhr) => {
          const percentComplete = (xhr.loaded / xhr.total) * 100;
          setProgress(Math.round(percentComplete));
        },
        (error) => {
          console.error('Error loading model:', error);
          setLoading(false);
        }
      );
    }

    // Animation loop
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      const width = mountRef.current.offsetWidth;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [height, modelUrl]);

  // Update model materials
  useEffect(() => {
    if (!modelRef.current) return;

    modelRef.current.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = updateMaterial(child.material);
      }
    });
  }, [selectedColor, pattern, patternColor, materialType, roughness, metalness, wireframeMode]);

  // Update auto-rotate
  useEffect(() => {
    if (!controlsRef.current) return;
    controlsRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  return (
    <div className="w-full mx-auto bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl shadow-2xl overflow-hidden">
      {/* 3D Viewer */}
      <div className="relative" style={{ height }}>
        {loading && (
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center z-50">
            <div className="text-center">
              <div className="w-20 h-20 border-8 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
              <p className="text-2xl font-bold text-gray-800">Đang tải 3D...</p>
              <p className="text-4xl font-bold text-blue-600 mt-3">{progress}%</p>
            </div>
          </div>
        )}

        <div ref={mountRef} style={{ height }} className="w-full" />

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-md text-white px-6 py-2.5 rounded-full text-xs font-medium shadow-2xl">
          Kéo để xoay • Cuộn để zoom
        </div>
      </div>

      {/* Control Panels */}
      <div className="p-6 space-y-4">
        
        {/* Row 1: Màu sắc */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🎨</span>
            <h3 className="text-lg font-bold text-gray-800">Màu sắc</h3>
          </div>
          
          <div className="grid grid-cols-6 md:grid-cols-12 gap-3 mb-4">
            {shoeColors.map((color) => (
              <button
                key={color.value}
                onClick={() => onColorChange?.(color.value)}
                className={`group relative w-full aspect-square rounded-xl shadow-md transition-all duration-200 hover:scale-110 border-3 ${
                  selectedColor === color.value
                    ? 'border-blue-500 shadow-blue-500/50 scale-110'
                    : 'border-gray-200'
                }`}
                style={{ backgroundColor: color.value }}
                title={color.name}
              >
                {selectedColor === color.value && (
                  <div className="absolute inset-0 rounded-xl ring-2 ring-blue-400 ring-offset-2"></div>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <input
              type="color"
              value={selectedColor}
              onChange={(e) => onColorChange?.(e.target.value)}
              className="w-12 h-12 rounded-lg cursor-pointer shadow-md border-2 border-gray-200"
            />
            <input
              type="text"
              value={selectedColor}
              onChange={(e) => onColorChange?.(e.target.value)}
              className="flex-1 px-3 py-2 border-2 border-gray-200 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-400 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          
          {/* Row 2: Chất liệu */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">💎</span>
              <h3 className="text-lg font-bold text-gray-800">Chất liệu</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              {materialTypes.map((mat) => (
                <button
                  key={mat.id}
                  onClick={() => setMaterialType(mat.id)}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                    materialType === mat.id
                      ? 'bg-blue-500 text-white shadow-lg scale-105'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span className="text-xl">{mat.icon}</span>
                  <span className="text-sm">{mat.name}</span>
                </button>
              ))}
            </div>

            {materialType === 'standard' && (
              <div className="space-y-3 pt-3 border-t border-gray-200">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">Độ nhám</span>
                    <span className="text-blue-600 font-semibold">{roughness.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={roughness}
                    onChange={(e) => setRoughness(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">Độ kim loại</span>
                    <span className="text-blue-600 font-semibold">{metalness.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={metalness}
                    onChange={(e) => setMetalness(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Row 3: Họa tiết */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">✨</span>
              <h3 className="text-lg font-bold text-gray-800">Họa tiết</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              {patterns.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPattern(p.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                    pattern === p.id
                      ? 'bg-purple-500 text-white shadow-lg scale-105'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span className="text-lg">{p.icon}</span>
                  <span className="text-sm">{p.name}</span>
                </button>
              ))}
            </div>

            {pattern !== 'none' && (
              <div className="flex items-center gap-3 pt-3 border-t border-gray-200">
                <span className="text-sm font-medium text-gray-700">Màu họa tiết:</span>
                <input
                  type="color"
                  value={patternColor}
                  onChange={(e) => setPatternColor(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer shadow-md border-2 border-gray-200"
                />
                <input
                  type="text"
                  value={patternColor}
                  onChange={(e) => setPatternColor(e.target.value)}
                  className="flex-1 px-2 py-1.5 border-2 border-gray-200 rounded-lg font-mono text-xs focus:ring-2 focus:ring-purple-400 outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Row 4: Wireframe & Auto-rotate */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🎮</span>
            <h3 className="text-lg font-bold text-gray-800">Điều khiển</h3>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setWireframeMode(!wireframeMode)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 hover:scale-105 ${
                wireframeMode 
                  ? 'bg-gradient-to-r from-pink-500 to-pink-600 text-white shadow-lg' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <span className="text-xl">🔲</span>
              <span>Wireframe</span>
            </button>
            
            <button
              onClick={() => setAutoRotate(!autoRotate)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 hover:scale-105 ${
                autoRotate 
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <span className="text-xl">🔄</span>
              <span>Tự động xoay</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simple3DViewer;