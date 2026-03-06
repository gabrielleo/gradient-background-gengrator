'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { colorFromWheelPosition, getWheelPosition } from '@/lib/colorRecommendation';
import { cn } from '@/lib/utils';

interface ColorWheelProps {
  size?: number;
  primaryColor: string;
  secondaryColor: string;
  onPrimaryChange: (color: string) => void;
  onSecondaryChange: (color: string) => void;
  className?: string;
}

export function ColorWheel({
  size = 280,
  primaryColor,
  secondaryColor,
  onPrimaryChange,
  onSecondaryChange,
  className
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragging, setDragging] = useState<'primary' | 'secondary' | null>(null);
  const [primaryPos, setPrimaryPos] = useState({ x: 0, y: 0 });
  const [secondaryPos, setSecondaryPos] = useState({ x: 0, y: 0 });

  const center = size / 2;
  const radius = (size - 40) / 2;

  // 绘制色轮
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 清空画布
    ctx.clearRect(0, 0, size, size);

    // 绘制色轮背景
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

    // 绘制边框
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [center, radius, size]);

  // 将颜色位置转换为画布坐标
  const colorToPosition = useCallback((color: string) => {
    const pos = getWheelPosition(color);
    const angleRad = (pos.angle - 90) * (Math.PI / 180);
    const distance = (pos.saturation / 100) * radius;
    return {
      x: center + Math.cos(angleRad) * distance,
      y: center + Math.sin(angleRad) * distance
    };
  }, [center, radius]);

  // 将画布坐标转换为颜色
  const positionToColor = useCallback((x: number, y: number) => {
    const dx = x - center;
    const dy = y - center;
    const distance = Math.min(Math.sqrt(dx * dx + dy * dy), radius);
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    angle = (angle + 360) % 360;
    const saturation = (distance / radius) * 100;
    return colorFromWheelPosition(angle, saturation, 50);
  }, [center, radius]);

  // 初始化颜色位置
  useEffect(() => {
    setPrimaryPos(colorToPosition(primaryColor));
    setSecondaryPos(colorToPosition(secondaryColor));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 颜色变化时更新位置
  useEffect(() => {
    if (dragging !== 'primary') {
      setPrimaryPos(colorToPosition(primaryColor));
    }
  }, [primaryColor, dragging, colorToPosition]);

  useEffect(() => {
    if (dragging !== 'secondary') {
      setSecondaryPos(colorToPosition(secondaryColor));
    }
  }, [secondaryColor, dragging, colorToPosition]);

  // 绘制色轮
  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  // 处理鼠标/触摸事件
  const handleStart = (e: React.MouseEvent | React.TouchEvent, type: 'primary' | 'secondary') => {
    e.preventDefault();
    setDragging(type);
  };

  const handleMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!dragging) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const dx = x - center;
    const dy = y - center;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // 限制在色轮内
    let newX = x;
    let newY = y;
    if (distance > radius) {
      const ratio = radius / distance;
      newX = center + dx * ratio;
      newY = center + dy * ratio;
    }

    const newColor = positionToColor(newX, newY);

    if (dragging === 'primary') {
      setPrimaryPos({ x: newX, y: newY });
      onPrimaryChange(newColor);
    } else {
      setSecondaryPos({ x: newX, y: newY });
      onSecondaryChange(newColor);
    }
  }, [dragging, center, radius, positionToColor, onPrimaryChange, onSecondaryChange]);

  const handleEnd = useCallback(() => {
    setDragging(null);
  }, []);

  // 添加全局事件监听
  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleMove);
      window.addEventListener('touchend', handleEnd);

      return () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mouseup', handleEnd);
        window.removeEventListener('touchmove', handleMove);
        window.removeEventListener('touchend', handleEnd);
      };
    }
  }, [dragging, handleMove, handleEnd]);

  return (
    <div className={cn("relative inline-block", className)}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="rounded-full cursor-crosshair"
      />
      
      {/* 主色选择器 */}
      <div
        className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full border-3 border-white shadow-lg cursor-grab active:cursor-grabbing transition-transform hover:scale-110"
        style={{
          left: primaryPos.x,
          top: primaryPos.y,
          backgroundColor: primaryColor,
          boxShadow: `0 2px 8px rgba(0,0,0,0.3), inset 0 0 0 2px white`,
          zIndex: dragging === 'primary' ? 10 : 5
        }}
        onMouseDown={(e) => handleStart(e, 'primary')}
        onTouchStart={(e) => handleStart(e, 'primary')}
      />

      {/* 次色选择器 */}
      <div
        className="absolute w-5 h-5 -ml-2.5 -mt-2.5 rounded-full border-3 border-white shadow-lg cursor-grab active:cursor-grabbing transition-transform hover:scale-110"
        style={{
          left: secondaryPos.x,
          top: secondaryPos.y,
          backgroundColor: secondaryColor,
          boxShadow: `0 2px 8px rgba(0,0,0,0.3), inset 0 0 0 2px white`,
          zIndex: dragging === 'secondary' ? 10 : 4
        }}
        onMouseDown={(e) => handleStart(e, 'secondary')}
        onTouchStart={(e) => handleStart(e, 'secondary')}
      />

      {/* 图例 */}
      <div className="absolute -bottom-8 left-0 right-0 flex justify-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full border-2 border-white shadow" style={{ backgroundColor: primaryColor }} />
          <span>主色</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full border-2 border-white shadow" style={{ backgroundColor: secondaryColor }} />
          <span>次色</span>
        </div>
      </div>
    </div>
  );
}

// HSL转RGB辅助函数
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
