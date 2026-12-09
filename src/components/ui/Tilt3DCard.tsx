import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  holographic?: boolean;
  specular?: boolean;
}

export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 7,
  holographic = false,
  specular = true,
}: Tilt3DCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);

  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, px)));
    mouseY.set(Math.max(0, Math.min(1, py)));
  };

  const handleLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        ref={ref}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative h-full will-change-transform ${className}`}
      >
        {children}

        {/* Specular Micro-Lighting / Holographic Sheen Overlay */}
        {(specular || holographic) && (
          <motion.div
            aria-hidden="true"
            style={{
              opacity: hovered ? (holographic ? 0.55 : 0.35) : 0,
              background: holographic
                ? 'linear-gradient(125deg, rgba(255,206,73,0.28) 0%, rgba(75,168,59,0.22) 38%, rgba(255,255,255,0.45) 55%, rgba(0,101,67,0.22) 80%, transparent 100%)'
                : 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.65), transparent 65%)',
              backgroundPositionX: glareX,
              backgroundPositionY: glareY,
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 mix-blend-overlay"
          />
        )}
      </motion.div>
    </div>
  );
}
