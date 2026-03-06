'use client';

import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { colorFromWheelPosition, getWheelPosition } from '@/lib/colorRecommendation';
import { cn } from '@/lib/utils';

interface ColorWheelProps {
  size?: number;
  primaryColor: string;
  secondaryColor: string;
  onPrimaryChange: (color: string) => void;
  onSecondaryChange: (color: string) => void;
  className?: string;
  disabled?: boolean;
}

export function ColorWheel({
  size = 280,
  primaryColor,
  secondaryColor,
  onPrimaryChange,
  onSecondaryChange,
  className,
  disabled = false
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragging, setDragging] = useState<'primary' | 'secondary' | null>(null);
  const [primaryPos, setPrimaryPos] = useState({ x: 0, y: 0 });
  const [secondaryPos, setSecondaryPos] = useState({ x: 0, y: 0 });

  const center = size / 2;
  const radius = (size - 40) / 2;

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, size, size);

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - center;
        const dy = y - center;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= radius) {
          const angle = Math.atan2(dy, dx) * (180 / Math.PI);
          const hue = (angle + 360) % 360;
          const saturation = Math.min(100, (distance / radius) * 100);
          
          const rgb = hslToRgb(hue / 360, saturation / 100, 0.5);
          const index = (y * size + x) * 4;
          data[index] = rgb[0];
          data[index + 1] = rgb[1];
          data[index + 2] = rgb[2];
          data[index + 3] = 255;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [center, radius, size]);

  const colorToPosition = useCallback((color: string) => {
    const pos = getWheelPosition(color);
    const angleRad = (pos.angle - 90) * (Math.PI / 180);
    const distance = (pos.saturation / 100) * radius;
    return {
      x: center + Math.cos(angleRad) * distance,
      y: center + Math.sin(angleRad) * distance
    };
  }, [center, radius]);

  const positionToColor = useCallback((x: number, y: number) => {
    const dx = x - center;
    const dy = y - center;
    const distance = Math.min(Math.sqrt(dx * dx + dy * dy), radius);
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    angle = (angle + 360) % 360;
    const saturation = (distance / radius) * 100;
    return colorFromWheelPosition(angle, saturation, 50);
  }, [center, radius]);

  useEffect(() => {
    setPrimaryPos(colorToPosition(primaryColor));
    setSecondaryPos(colorToPosition(secondaryColor));
  }, [colorToPosition, primaryColor, secondaryColor]);

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  const getEventPosition = useCallback((e: MouseEvent | TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }, []);

  const clampToWheel = useCallback((x: number, y: number) => {
    const dx = x - center;
    const dy = y - center;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance <= radius) {
      return { x, y };
    }

    const ratio = radius / distance;
    return {
      x: center + dx * ratio,
      y: center + dy * ratio
    };
  }, [center, radius]);

  const handleStart = useCallback((
    e: React.MouseEvent | React.TouchEvent, 
    type: 'primary' | 'secondary'
  ) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    setDragging(type);
  }, [disabled]);

  const handleMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!dragging || disabled) return;

    const pos = getEventPosition(e);
    if (!pos) return;

    const clampedPos = clampToWheel(pos.x, pos.y);
    const newColor = positionToColor(clampedPos.x, clampedPos.y);

    if (dragging === 'primary') {
      setPrimaryPos(clampedPos);
      onPrimaryChange(newColor);
    } else {
      setSecondaryPos(clampedPos);
      onSecondaryChange(newColor);
    }
  }, [dragging, disabled, getEventPosition, clampToWheel, positionToColor, onPrimaryChange, onSecondaryChange]);

  const handleEnd = useCallback(() => {
    setDragging(null);
  }, []);

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMove, { passive: false });
      window.addEventListener('mouseup', handleEnd, { passive: false });
      window.addEventListener('touchmove', handleMove, { passive: false });
      window.addEventListener('touchend', handleEnd, { passive: false });

      return () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mouseup', handleEnd);
        window.removeEventListener('touchmove', handleMove);
        window.removeEventListener('touchend', handleEnd);
      };
    }
  }, [dragging, handleMove, handleEnd]);

  const primaryClasses = useMemo(() => cn(
    "absolute w-7 h-7 -ml-3.5 -mt-3.5 rounded-full border-4 border-white shadow-xl transition-all duration-150",
    dragging === 'primary' 
      ? "scale-125 z-20 cursor-grabbing" 
      : "z-10 cursor-grab hover:scale-110",
    disabled && "opacity-50 cursor-not-allowed"
  ), [dragging, disabled]);

  const secondaryClasses = useMemo(() => cn(
    "absolute w-5.5 h-5.5 -ml-2.75 -mt-2.75 rounded-full border-3 border-white shadow-lg transition-all duration-150",
    dragging === 'secondary' 
      ? "scale-125 z-20 cursor-grabbing" 
      : "z-5 cursor-grab hover:scale-110",
    disabled && "opacity-50 cursor-not-allowed"
  ), [dragging, disabled]);

  return (
    <div className={cn("relative inline-block select-none", className)}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className={cn(
          "rounded-full shadow-sm",
          disabled ? "cursor-not-allowed" : "cursor-crosshair"
        )}
      />
      
      <div
        className={primaryClasses}
        style={{
          left: primaryPos.x,
          top: primaryPos.y,
          backgroundColor: primaryColor,
          boxShadow: `0 4px 12px rgba(0,0,0,0.25), inset 0 0 0 2px rgba(255,255,255,0.8)`
        }}
        onMouseDown={(e) => handleStart(e, 'primary')}
        onTouchStart={(e) => handleStart(e, 'primary')}
      />

      <div
        className={secondaryClasses}
        style={{
          left: secondaryPos.x,
          top: secondaryPos.y,
          backgroundColor: secondaryColor,
          boxShadow: `0 3px 10px rgba(0,0,0,0.2), inset 0 0 0 2px rgba(255,255,255,0.8)`
        }}
        onMouseDown={(e) => handleStart(e, 'secondary')}
        onTouchStart={(e) => handleStart(e, 'secondary')}
      />

      <div className="absolute -bottom-10 left-0 right-0 flex justify-center gap-6 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div 
            className="w-3.5 h-3.5 rounded-full border-2 border-white shadow" 
            style={{ backgroundColor: primaryColor }} 
          />
          <span className="font-medium">主色</span>
        </div>
        <div className="flex items-center gap-2">
          <div 
            className="w-2.5 h-2.5 rounded-full border-2 border-white shadow" 
            style={{ backgroundColor: secondaryColor }} 
          />
          <span className="font-medium">次色</span>
        </div>
      </div>
    </div>
  );
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}
