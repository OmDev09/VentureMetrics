'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';

export default function CinematicIntro({ onEnter }) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  // Loader simulation
  useEffect(() => {
    const start = Date.now();
    const duration = 2800; // 2.8 seconds loader
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);
      
      if (elapsed >= duration) {
        clearInterval(interval);
        setIsReady(true);
      }
    }, 30);

    return () => clearInterval(interval);
  }, []);

  // WebGL Shader setup
  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;

    // Vertex shader
    const vertexShader = `
      void main() {
        gl_Position = vec4( position, 1.0 );
      }
    `;

    // Fragment shader
    const fragmentShader = `
      #define TWO_PI 6.2831853072
      #define PI 3.14159265359

      precision highp float;
      uniform vec2 resolution;
      uniform float time;

      void main(void) {
        vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);
        float t = time*0.05;
        float lineWidth = 0.002;

        float r = 0.0;
        float g = 0.0;
        float b = 0.0;
        for(int i=0; i < 5; i++){
          r += lineWidth*float(i*i) / abs(fract(t - 0.01*float(0)+float(i)*0.01)*5.0 - length(uv) + mod(uv.x+uv.y, 0.2));
          g += lineWidth*float(i*i) / abs(fract(t - 0.01*float(1)+float(i)*0.01)*5.0 - length(uv) + mod(uv.x+uv.y, 0.2));
          b += lineWidth*float(i*i) / abs(fract(t - 0.01*float(2)+float(i)*0.01)*5.0 - length(uv) + mod(uv.x+uv.y, 0.2));
        }
        
        gl_FragColor = vec4(r,g,b,1.0);
      }
    `;

    // Initialize Three.js scene
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const scene = new THREE.Scene();
    const geometry = new THREE.PlaneGeometry(2, 2);

    const uniforms = {
      time: { value: 1.0 },
      resolution: { value: new THREE.Vector2() },
    };

    const material = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    scene.add(mesh);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(typeof window !== 'undefined' ? window.devicePixelRatio : 1);

    container.appendChild(renderer.domElement);

    // Handle window resize
    const onWindowResize = () => {
      const width = container.clientWidth || window.innerWidth || 800;
      const height = container.clientHeight || window.innerHeight || 600;
      renderer.setSize(width, height);
      uniforms.resolution.value.set(renderer.domElement.width, renderer.domElement.height);
    };

    // Initial resize
    onWindowResize();
    window.addEventListener("resize", onWindowResize, false);

    // Animation loop
    let animationId;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      uniforms.time.value += 0.05;
      renderer.render(scene, camera);
    };

    // Store scene references for cleanup
    sceneRef.current = {
      camera,
      scene,
      renderer,
      uniforms,
      animationId,
    };

    // Start animation
    animate();

    // Cleanup function
    return () => {
      window.removeEventListener("resize", onWindowResize);

      if (animationId) {
        cancelAnimationFrame(animationId);
      }

      if (sceneRef.current) {
        if (container && renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
      geometry.dispose();
      material.dispose();
    };
  }, []);

  const handleStart = () => {
    if (!isReady || exiting) return;
    setExiting(true);
    setTimeout(() => {
      onEnter();
    }, 800); // match framer-motion exit duration
  };

  // Letters of the title for staggered animation
  const titleLetters = "VENTURE METRICS AI".split("");

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          className="cinematic-wrapper"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          onClick={isReady ? handleStart : undefined}
          style={{ cursor: isReady ? 'pointer' : 'default' }}
        >
          {/* Shader Canvas Container */}
          <div ref={containerRef} className="cinematic-canvas-container" />

          {/* Vignette Overlay */}
          <div className="cinematic-overlay" />

          {/* Core UI Content */}
          <div className="cinematic-content">
            <div className="cinematic-logo-wrap">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="cinematic-logo-icon"
              >
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.div>
            </div>

            <h1 className="cinematic-title">
              {titleLetters.map((char, index) => (
                <motion.span
                  key={index}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.2 + index * 0.08,
                    ease: [0.16, 1, 0.3, 1]
                  }}
                  className="cinematic-char"
                >
                  {char}
                </motion.span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ duration: 1, delay: 1.4 }}
              className="cinematic-subtitle"
            >
              REALTIME STRATEGIC INSIGHT ENGINE
            </motion.p>

            {/* Loading / Enter state */}
            <div className="cinematic-action-area">
              <AnimatePresence mode="wait">
                {!isReady ? (
                  <motion.div
                    key="loader"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="cinematic-loader-wrap"
                  >
                    <div className="cinematic-loader-bar-bg">
                      <motion.div
                        className="cinematic-loader-bar"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="cinematic-loader-text">{progress}% SYSTEM INITIALIZED</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="enter-btn"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="cinematic-enter-wrap"
                  >
                    <button className="cinematic-enter-button" onClick={handleStart}>
                      ENTER EXPERIENCE
                    </button>
                    <span className="cinematic-hint">or click anywhere to begin</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Small corner decorative lines */}
          <div className="cinematic-corner-border top-left" />
          <div className="cinematic-corner-border top-right" />
          <div className="cinematic-corner-border bottom-left" />
          <div className="cinematic-corner-border bottom-right" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
