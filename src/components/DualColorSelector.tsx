'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  generateColorHarmonies, 
  getRecommendedHarmony, 
  ColorHarmony,
  ColorHarmonyType,
  generateGradientPreview 
} from '@/lib/colorRecommendation';
import { 
  Palette, 
  Sparkles, 
  Shuffle, 
  Check,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SelectionMode = 'free' | 'recommend';

interface DualColorSelectorProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
  className?: string;
}

// Harmony type labels for future use (i18n support)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _harmonyTypeLabels: Record<ColorHarmonyType, { name: string; description: string }> = {
  complementary: { name: '互补色', description: '色轮上相对位置的颜色，对比强烈' },
  analogous: { name: '类似色', description: '色轮上相邻的颜色，和谐统一' },
  triadic: { name: '三角色', description: '色轮上均匀分布的三个颜色' },
  splitComplementary: { name: '分裂互补色', description: '基础色加互补色两侧的颜色' },
  tetradic: { name: '四角色', description: '色轮上形成矩形的四个颜色' },
  monochromatic: { name: '单色', description: '同一色相的不同明度' },
  square: { name: '方形色', description: '色轮上均匀分布的四个颜色' }
};

export function DualColorSelector({
  colors,
  onColorsChange,
  maxColors = 8,
  className
}: DualColorSelectorProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [primaryColor, setPrimaryColor] = useState(colors[0] || '#5135FF');
  const [secondaryColor, setSecondaryColor] = useState(colors[1] || '#FF5828');
  const [harmonies, setHarmonies] = useState<ColorHarmony[]>([]);
  const [selectedHarmony, setSelectedHarmony] = useState<ColorHarmony | null>(null);
  const [recommendedHarmony, setRecommendedHarmony] = useState<ColorHarmony | null>(null);

  // 当主色变化时，生成配色方案
  useEffect(() => {
    const newHarmonies = generateColorHarmonies(primaryColor);
    setHarmonies(newHarmonies);
    const recommended = getRecommendedHarmony(primaryColor, newHarmonies);
    setRecommendedHarmony(recommended);
  }, [primaryColor]);

  // 同步外部颜色变化
  useEffect(() => {
    if (colors.length >= 2) {
      setPrimaryColor(colors[0]);
      setSecondaryColor(colors[1]);
    }
  }, [colors]);

  // 应用颜色到父组件
  const applyColors = useCallback((newColors: string[]) => {
    const limitedColors = newColors.slice(0, maxColors);
    onColorsChange(limitedColors);
  }, [maxColors, onColorsChange]);

  // 处理主色变化
  const handlePrimaryChange = useCallback((color: string) => {
    setPrimaryColor(color);
    if (mode === 'recommend' && recommendedHarmony) {
      // 推荐模式下，使用推荐方案的配色
      applyColors(recommendedHarmony.colors);
    } else {
      // 自由模式下，只更新主色
      const newColors = [color, secondaryColor, ...colors.slice(2)];
      applyColors(newColors);
    }
  }, [mode, recommendedHarmony, secondaryColor, colors, applyColors]);

  // 处理次色变化（只在自由模式下）
  const handleSecondaryChange = useCallback((color: string) => {
    setSecondaryColor(color);
    const newColors = [primaryColor, color, ...colors.slice(2)];
    applyColors(newColors);
  }, [primaryColor, colors, applyColors]);

  // 选择配色方案
  const selectHarmony = useCallback((harmony: ColorHarmony) => {
    setSelectedHarmony(harmony);
    applyColors(harmony.colors);
    // 更新主次色显示
    if (harmony.colors.length >= 2) {
      setPrimaryColor(harmony.colors[0]);
      setSecondaryColor(harmony.colors[1]);
    }
  }, [applyColors]);

  // 随机生成颜色
  const randomizeColors = useCallback(() => {
    const randomHue = Math.floor(Math.random() * 360);
    const newPrimary = generateRandomColor(randomHue);
    const newSecondary = generateRandomColor((randomHue + 180) % 360);
    setPrimaryColor(newPrimary);
    setSecondaryColor(newSecondary);
    applyColors([newPrimary, newSecondary]);
  }, [applyColors]);

  // 切换模式
  const handleModeChange = useCallback((newMode: SelectionMode) => {
    setMode(newMode);
    if (newMode === 'recommend' && recommendedHarmony) {
      applyColors(recommendedHarmony.colors);
    } else {
      applyColors([primaryColor, secondaryColor]);
    }
  }, [recommendedHarmony, primaryColor, secondaryColor, applyColors]);

  return (
    <div className={cn("space-y-6", className)}>
      {/* 模式切换 */}
      <div className="flex gap-2 p-1 bg-muted rounded-xl">
        <button
          onClick={() => handleModeChange('free')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all",
            mode === 'free' 
              ? "bg-background text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Palette className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => handleModeChange('recommend')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all",
            mode === 'recommend' 
              ? "bg-background text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="w-4 h-4" />
          推荐选择
        </button>
      </div>

      {/* 色轮区域 */}
      <div className="bg-card rounded-2xl border border-border p-6">
        <div className="flex flex-col items-center gap-6">
          {/* 色轮 */}
          <ColorWheel
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            onPrimaryChange={handlePrimaryChange}
            onSecondaryChange={handleSecondaryChange}
            size={260}
          />

          {/* 颜色输入 */}
          <div className="w-full grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">主色</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => handlePrimaryChange(e.target.value)}
                  className="w-12 h-10 p-1 rounded-lg cursor-pointer"
                />
                <Input
                  type="text"
                  value={primaryColor.toUpperCase()}
                  onChange={(e) => handlePrimaryChange(e.target.value)}
                  className="flex-1 font-mono text-sm uppercase"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">次色</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={secondaryColor}
                  onChange={(e) => handleSecondaryChange(e.target.value)}
                  className="w-12 h-10 p-1 rounded-lg cursor-pointer"
                  disabled={mode === 'recommend'}
                />
                <Input
                  type="text"
                  value={secondaryColor.toUpperCase()}
                  onChange={(e) => handleSecondaryChange(e.target.value)}
                  className="flex-1 font-mono text-sm uppercase"
                  disabled={mode === 'recommend'}
                />
              </div>
            </div>
          </div>

          {/* 随机按钮 */}
          <Button
            variant="outline"
            size="sm"
            onClick={randomizeColors}
            className="w-full"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            随机颜色
          </Button>
        </div>
      </div>

      {/* 推荐模式下的配色方案 */}
      {mode === 'recommend' && harmonies.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="font-display font-semibold text-lg">配色方案</h3>
          </div>

          {/* 推荐方案 */}
          {recommendedHarmony && (
            <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                  推荐
                </span>
                <span className="font-medium text-sm">{recommendedHarmony.name}</span>
                <span className="text-xs text-muted-foreground">
                  {recommendedHarmony.description}
                </span>
              </div>
              <button
                onClick={() => selectHarmony(recommendedHarmony)}
                className={cn(
                  "w-full rounded-lg overflow-hidden border-2 transition-all",
                  selectedHarmony?.type === recommendedHarmony.type
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-transparent hover:border-primary/50"
                )}
              >
                <div 
                  className="h-12 w-full"
                  style={{ background: generateGradientPreview(recommendedHarmony.colors) }}
                />
                <div className="flex h-8">
                  {recommendedHarmony.colors.map((color, idx) => (
                    <div
                      key={idx}
                      className="flex-1"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </button>
            </div>
          )}

          {/* 所有方案 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {harmonies
              .filter(h => h.type !== recommendedHarmony?.type)
              .map((harmony) => (
              <button
                key={harmony.type}
                onClick={() => selectHarmony(harmony)}
                className={cn(
                  "group rounded-xl border-2 overflow-hidden transition-all text-left",
                  selectedHarmony?.type === harmony.type
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-primary/50"
                )}
              >
                <div 
                  className="h-10 w-full"
                  style={{ background: generateGradientPreview(harmony.colors) }}
                />
                <div className="p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{harmony.name}</span>
                    {selectedHarmony?.type === harmony.type && (
                      <Check className="w-3.5 h-3.5 text-primary" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {harmony.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 当前颜色预览 */}
      <div className="bg-muted/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">当前颜色</span>
          <span className="text-xs text-muted-foreground ml-auto">
            {colors.length} 种颜色
          </span>
        </div>
        <div className="flex gap-2 flex-wrap">
          {colors.map((color, idx) => (
            <div
              key={idx}
              className="w-10 h-10 rounded-lg border-2 border-white shadow-sm"
              style={{ backgroundColor: color }}
              title={color.toUpperCase()}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// 辅助函数：生成随机颜色
function generateRandomColor(hue?: number): string {
  const h = hue !== undefined ? hue : Math.floor(Math.random() * 360);
  const s = Math.floor(Math.random() * 40) + 50; // 50-90%
  const l = Math.floor(Math.random() * 30) + 40; // 40-70%
  return hslToHex(h, s, l);
}

function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
