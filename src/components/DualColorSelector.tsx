'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  generateColorHarmonies, 
  getRecommendedHarmony, 
  ColorHarmony,
  generateGradientPreview 
} from '@/lib/colorRecommendation';
import { 
  Palette, 
  Sparkles, 
  Shuffle, 
  Check,
  Info,
  Star
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SelectionMode = 'free' | 'recommend';

interface DualColorSelectorProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
  className?: string;
}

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
  const [selectedHarmonyType, setSelectedHarmonyType] = useState<string | null>(null);

  const recommendedHarmony = useMemo(() => {
    if (harmonies.length === 0) return null;
    return getRecommendedHarmony(primaryColor, harmonies);
  }, [primaryColor, harmonies]);

  useEffect(() => {
    const newHarmonies = generateColorHarmonies(primaryColor);
    setHarmonies(newHarmonies);
  }, [primaryColor]);

  useEffect(() => {
    if (colors.length >= 2) {
      setPrimaryColor(colors[0]);
      setSecondaryColor(colors[1]);
    }
  }, [colors]);

  const updateColors = useCallback((newColors: string[]) => {
    const limitedColors = newColors.slice(0, maxColors);
    onColorsChange(limitedColors);
  }, [maxColors, onColorsChange]);

  const handlePrimaryChange = useCallback((color: string) => {
    setPrimaryColor(color);
    
    if (mode === 'recommend' && recommendedHarmony) {
      updateColors(recommendedHarmony.colors);
    } else {
      const newColors = [color, secondaryColor, ...colors.slice(2)];
      updateColors(newColors);
    }
  }, [mode, recommendedHarmony, secondaryColor, colors, updateColors]);

  const handleSecondaryChange = useCallback((color: string) => {
    setSecondaryColor(color);
    const newColors = [primaryColor, color, ...colors.slice(2)];
    updateColors(newColors);
  }, [primaryColor, colors, updateColors]);

  const selectHarmony = useCallback((harmony: ColorHarmony) => {
    setSelectedHarmonyType(harmony.type);
    updateColors(harmony.colors);
    
    if (harmony.colors.length >= 2) {
      setPrimaryColor(harmony.colors[0]);
      setSecondaryColor(harmony.colors[1]);
    }
  }, [updateColors]);

  const randomizeColors = useCallback(() => {
    const randomHue = Math.floor(Math.random() * 360);
    const newPrimary = generateRandomColor(randomHue);
    const newSecondary = generateRandomColor((randomHue + 180) % 360);
    setPrimaryColor(newPrimary);
    setSecondaryColor(newSecondary);
    setSelectedHarmonyType(null);
    updateColors([newPrimary, newSecondary]);
  }, [updateColors]);

  const handleModeChange = useCallback((newMode: SelectionMode) => {
    setMode(newMode);
    setSelectedHarmonyType(null);
    
    if (newMode === 'recommend' && recommendedHarmony) {
      updateColors(recommendedHarmony.colors);
    } else {
      updateColors([primaryColor, secondaryColor]);
    }
  }, [recommendedHarmony, primaryColor, secondaryColor, updateColors]);

  const sortedHarmonies = useMemo(() => {
    return [...harmonies].sort((a, b) => b.score - a.score);
  }, [harmonies]);

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex gap-2 p-1 bg-muted/80 rounded-xl backdrop-blur-sm">
        <ModeButton
          active={mode === 'free'}
          onClick={() => handleModeChange('free')}
          icon={<Palette className="w-4 h-4" />}
          label="自由选择"
        />
        <ModeButton
          active={mode === 'recommend'}
          onClick={() => handleModeChange('recommend')}
          icon={<Sparkles className="w-4 h-4" />}
          label="推荐选择"
        />
      </div>

      <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
        <div className="flex flex-col items-center gap-6">
          <ColorWheel
            primaryColor={primaryColor}
            secondaryColor={secondaryColor}
            onPrimaryChange={handlePrimaryChange}
            onSecondaryChange={handleSecondaryChange}
            size={260}
            disabled={mode === 'recommend'}
          />

          <div className="w-full grid grid-cols-2 gap-4">
            <ColorInput
              label="主色"
              value={primaryColor}
              onChange={handlePrimaryChange}
            />
            <ColorInput
              label="次色"
              value={secondaryColor}
              onChange={handleSecondaryChange}
              disabled={mode === 'recommend'}
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={randomizeColors}
            className="w-full h-10 gap-2 hover:bg-muted/50 transition-colors"
          >
            <Shuffle className="w-4 h-4" />
            随机颜色
          </Button>
        </div>
      </div>

      {mode === 'recommend' && harmonies.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-border/50">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="font-display font-semibold text-lg">配色方案</h3>
          </div>

          {recommendedHarmony && (
            <RecommendedCard
              harmony={recommendedHarmony}
              isSelected={selectedHarmonyType === recommendedHarmony.type}
              onClick={() => selectHarmony(recommendedHarmony)}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sortedHarmonies
              .filter(h => h.type !== recommendedHarmony?.type)
              .map((harmony) => (
              <HarmonyCard
                key={harmony.type}
                harmony={harmony}
                isSelected={selectedHarmonyType === harmony.type}
                onClick={() => selectHarmony(harmony)}
              />
            ))}
          </div>
        </div>
      )}

      <div className="bg-muted/40 rounded-xl p-4 border border-border/30">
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
              className="w-10 h-10 rounded-lg border-2 border-white shadow-sm hover:scale-105 transition-transform"
              style={{ backgroundColor: color }}
              title={color.toUpperCase()}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  label
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200",
        active 
          ? "bg-background text-foreground shadow-sm ring-1 ring-border/50" 
          : "text-muted-foreground hover:text-foreground hover:bg-background/50"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function ColorInput({
  label,
  value,
  onChange,
  disabled = false
}: {
  label: string;
  value: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <div className="flex gap-2">
        <Input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "w-12 h-10 p-1 rounded-lg cursor-pointer border-2",
            disabled && "opacity-50 cursor-not-allowed"
          )}
          disabled={disabled}
        />
        <Input
          type="text"
          value={value.toUpperCase()}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "flex-1 font-mono text-sm uppercase",
            disabled && "opacity-50 cursor-not-allowed"
          )}
          disabled={disabled}
        />
      </div>
    </div>
  );
}

function RecommendedCard({
  harmony,
  isSelected,
  onClick
}: {
  harmony: ColorHarmony;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <div className="bg-primary/5 rounded-xl p-4 border border-primary/20 ring-1 ring-primary/10">
      <div className="flex items-center gap-2 mb-3">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
          <Star className="w-3.5 h-3.5" />
          推荐
        </span>
        <span className="font-semibold text-sm text-foreground">{harmony.name}</span>
        <span className="text-xs text-muted-foreground ml-auto">
          分数: {harmony.score}
        </span>
      </div>
      <p className="text-xs text-muted-foreground mb-3">{harmony.description}</p>
      <button
        onClick={onClick}
        className={cn(
          "w-full rounded-xl overflow-hidden border-2 transition-all duration-200",
          isSelected
            ? "border-primary ring-2 ring-primary/30 shadow-md"
            : "border-transparent hover:border-primary/40 hover:shadow-sm"
        )}
      >
        <div 
          className="h-14 w-full"
          style={{ background: generateGradientPreview(harmony.colors) }}
        />
        <div className="flex h-10 bg-background/50">
          {harmony.colors.map((color, idx) => (
            <div
              key={idx}
              className="flex-1 transition-transform hover:scale-105"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </button>
    </div>
  );
}

function HarmonyCard({
  harmony,
  isSelected,
  onClick
}: {
  harmony: ColorHarmony;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group rounded-xl border-2 overflow-hidden transition-all duration-200 text-left",
        isSelected
          ? "border-primary ring-2 ring-primary/20 shadow-md"
          : "border-border/60 hover:border-primary/30 hover:shadow-sm hover:-translate-y-0.5"
      )}
    >
      <div 
        className="h-12 w-full"
        style={{ background: generateGradientPreview(harmony.colors) }}
      />
      <div className="p-3.5 bg-card">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="font-semibold text-sm text-foreground">{harmony.name}</span>
          <span className="text-[10px] text-muted-foreground ml-auto">
            {harmony.score}分
          </span>
          {isSelected && (
            <Check className="w-3.5 h-3.5 text-primary" />
          )}
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {harmony.description}
        </p>
      </div>
    </button>
  );
}

function generateRandomColor(hue?: number): string {
  const h = hue !== undefined ? hue : Math.floor(Math.random() * 360);
  const s = Math.floor(Math.random() * 40) + 55;
  const l = Math.floor(Math.random() * 30) + 40;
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
