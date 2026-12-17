import React, { useRef } from 'react';
import gsap from 'gsap';
import { EASE } from '../../animations/easings';
import { useMotionContext } from './MotionProvider';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = 'inline-block',
  strength = 6,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { canUseMagnetic } = useMotionContext();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canUseMagnetic || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const relY = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);

    gsap.to(wrapRef.current, {
      x: relX * strength,
      y: relY * (strength * 0.8),
      duration: 0.28,
      ease: EASE.outSoft,
    });
  };

  const handleMouseLeave = () => {
    if (!canUseMagnetic || !wrapRef.current) return;
    gsap.to(wrapRef.current, {
      x: 0,
      y: 0,
      duration: 0.42,
      ease: EASE.out,
      clearProps: 'transform',
    });
  };

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
    >
      {children}
    </div>
  );
};
