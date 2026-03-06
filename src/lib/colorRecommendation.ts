import chroma from 'chroma-js';

export type ColorHarmonyType = 
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'splitComplementary'
  | 'tetradic'
  | 'monochromatic'
  | 'square';

export interface ColorHarmony {
  type: ColorHarmonyType;
  name: string;
  description: string;
  colors: string[];
  score: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface WheelPosition {
  angle: number;
  saturation: number;
  lightness: number;
}

const IDEAL_CONTRAST_MIN = 4.5;
const IDEAL_CONTRAST_MAX = 7.0;

export class ColorUtils {
  static hexToHsl(hex: string): HSL {
    const hsl = chroma(hex).hsl();
    return {
      h: isNaN(hsl[0]) ? 0 : hsl[0],
      s: hsl[1] * 100,
      l: hsl[2] * 100
    };
  }

  static hslToHex(h: number, s: number, l: number): string {
    return chroma.hsl(h, s / 100, l / 100).hex().toLowerCase();
  }

  static normalizeHue(hue: number): number {
    return ((hue % 360) + 360) % 360;
  }

  static getContrastRatio(color1: string, color2: string): number {
    return chroma.contrast(color1, color2);
  }

  static isGrayish(hex: string): boolean {
    const hsl = this.hexToHsl(hex);
    return hsl.s < 15;
  }
}

export class HarmonyGenerator {
  private static generateHarmonyColors(
    baseColor: string,
    hueOffsets: number[],
    adjustLightness = false
  ): string[] {
    const baseHsl = ColorUtils.hexToHsl(baseColor);
    const colors: string[] = [];

    hueOffsets.forEach((offset, index) => {
      let newHue = ColorUtils.normalizeHue(baseHsl.h + offset);
      let newSaturation = baseHsl.s;
      let newLightness = baseHsl.l;

      if (adjustLightness && index > 0) {
        newLightness = Math.max(20, Math.min(80, baseHsl.l + (index % 2 === 0 ? 15 : -15)));
      }

      colors.push(ColorUtils.hslToHex(newHue, newSaturation, newLightness));
    });

    return colors;
  }

  static complementary(baseColor: string): string[] {
    return this.generateHarmonyColors(baseColor, [0, 180]);
  }

  static analogous(baseColor: string): string[] {
    return this.generateHarmonyColors(baseColor, [-30, 0, 30]);
  }

  static triadic(baseColor: string): string[] {
    return this.generateHarmonyColors(baseColor, [0, 120, 240]);
  }

  static splitComplementary(baseColor: string): string[] {
    return this.generateHarmonyColors(baseColor, [0, 150, 210]);
  }

  static tetradic(baseColor: string): string[] {
    return this.generateHarmonyColors(baseColor, [0, 60, 180, 240], true);
  }

  static monochromatic(baseColor: string): string[] {
    const baseHsl = ColorUtils.hexToHsl(baseColor);
    return [
      ColorUtils.hslToHex(baseHsl.h, baseHsl.s, Math.max(20, baseHsl.l - 25)),
      baseColor,
      ColorUtils.hslToHex(baseHsl.h, baseHsl.s, Math.min(80, baseHsl.l + 25))
    ];
  }

  static square(baseColor: string): string[] {
    return this.generateHarmonyColors(baseColor, [0, 90, 180, 270], true);
  }
}

export class HarmonyScorer {
  static calculateContrastScore(colors: string[]): number {
    if (colors.length < 2) return 0;

    let totalContrast = 0;
    let pairs = 0;

    for (let i = 0; i < colors.length; i++) {
      for (let j = i + 1; j < colors.length; j++) {
        totalContrast += ColorUtils.getContrastRatio(colors[i], colors[j]);
        pairs++;
      }
    }

    return pairs > 0 ? totalContrast / pairs : 0;
  }

  static calculateHarmonyScore(avgContrast: number): number {
    let score = 0;

    if (avgContrast >= IDEAL_CONTRAST_MIN && avgContrast <= IDEAL_CONTRAST_MAX) {
      score = 100;
    } else if (avgContrast < IDEAL_CONTRAST_MIN) {
      score = (avgContrast / IDEAL_CONTRAST_MIN) * 80;
    } else {
      score = Math.max(0, 100 - (avgContrast - IDEAL_CONTRAST_MAX) * 5);
    }

    return Math.round(score);
  }

  static scoreHarmony(harmony: Omit<ColorHarmony, 'score'>): ColorHarmony {
    const avgContrast = this.calculateContrastScore(harmony.colors);
    const score = this.calculateHarmonyScore(avgContrast);
    return { ...harmony, score };
  }
}

const HARMONY_CONFIGS: Array<{
  type: ColorHarmonyType;
  name: string;
  description: string;
  generator: (color: string) => string[];
}> = [
  {
    type: 'complementary',
    name: '互补色',
    description: '色轮上相对位置，对比强烈鲜明',
    generator: (c) => HarmonyGenerator.complementary(c)
  },
  {
    type: 'analogous',
    name: '类似色',
    description: '色轮上相邻位置，和谐自然',
    generator: (c) => HarmonyGenerator.analogous(c)
  },
  {
    type: 'triadic',
    name: '三角色',
    description: '色轮上均匀分布，平衡丰富',
    generator: (c) => HarmonyGenerator.triadic(c)
  },
  {
    type: 'splitComplementary',
    name: '分裂互补色',
    description: '基础色加互补色两侧，对比柔和',
    generator: (c) => HarmonyGenerator.splitComplementary(c)
  },
  {
    type: 'tetradic',
    name: '四角色',
    description: '色轮上形成矩形，多彩多样',
    generator: (c) => HarmonyGenerator.tetradic(c)
  },
  {
    type: 'monochromatic',
    name: '单色',
    description: '同一色相不同明度，简洁优雅',
    generator: (c) => HarmonyGenerator.monochromatic(c)
  },
  {
    type: 'square',
    name: '方形色',
    description: '色轮上均匀分布四点，平衡稳定',
    generator: (c) => HarmonyGenerator.square(c)
  }
];

export function generateColorHarmonies(baseColor: string): ColorHarmony[] {
  return HARMONY_CONFIGS.map(config => {
    const harmony = {
      type: config.type,
      name: config.name,
      description: config.description,
      colors: config.generator(baseColor)
    };
    return HarmonyScorer.scoreHarmony(harmony);
  });
}

export function getRecommendedHarmony(
  baseColor: string,
  harmonies?: ColorHarmony[]
): ColorHarmony {
  const allHarmonies = harmonies || generateColorHarmonies(baseColor);
  return [...allHarmonies].sort((a, b) => b.score - a.score)[0];
}

export function colorFromWheelPosition(
  angle: number,
  saturation: number = 75,
  lightness: number = 50
): string {
  return ColorUtils.hslToHex(ColorUtils.normalizeHue(angle), saturation, lightness);
}

export function getWheelPosition(color: string): WheelPosition {
  const hsl = ColorUtils.hexToHsl(color);
  return {
    angle: hsl.h,
    saturation: hsl.s,
    lightness: hsl.l
  };
}

export function generateGradientPreview(colors: string[]): string {
  if (colors.length < 2) {
    return colors[0] || '#000000';
  }
  return `linear-gradient(135deg, ${colors.join(', ')})`;
}

export const getContrastRatio = ColorUtils.getContrastRatio;
