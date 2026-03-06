import chroma from 'chroma-js';

export type ColorHarmonyType = 
  | 'complementary'    // 互补色
  | 'analogous'        // 类似色
  | 'triadic'          // 三角色
  | 'splitComplementary' // 分裂互补色
  | 'tetradic'         // 四角色
  | 'monochromatic'    // 单色
  | 'square';          // 方形色

export interface ColorHarmony {
  type: ColorHarmonyType;
  name: string;
  description: string;
  colors: string[];
}

/**
 * 将十六进制颜色转换为HSL对象
 */
function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const hsl = chroma(hex).hsl();
  return {
    h: isNaN(hsl[0]) ? 0 : hsl[0],
    s: hsl[1] * 100,
    l: hsl[2] * 100
  };
}

/**
 * 将HSL对象转换为十六进制颜色
 */
function hslToHex(h: number, s: number, l: number): string {
  return chroma.hsl(h, s / 100, l / 100).hex().toLowerCase();
}

/**
 * 标准化色相到0-360范围
 */
function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360;
}

/**
 * 生成互补色配色方案
 * 在色轮上相对位置的颜色（相差180度）
 */
function generateComplementary(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  const complementaryHue = normalizeHue(hsl.h + 180);
  return [
    baseColor,
    hslToHex(complementaryHue, hsl.s, hsl.l)
  ];
}

/**
 * 生成类似色配色方案
 * 在色轮上相邻的颜色（相差30度）
 */
function generateAnalogous(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex(normalizeHue(hsl.h - 30), hsl.s, hsl.l),
    baseColor,
    hslToHex(normalizeHue(hsl.h + 30), hsl.s, hsl.l)
  ];
}

/**
 * 生成三角色配色方案
 * 在色轮上均匀分布的三个颜色（相差120度）
 */
function generateTriadic(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(normalizeHue(hsl.h + 120), hsl.s, hsl.l),
    hslToHex(normalizeHue(hsl.h + 240), hsl.s, hsl.l)
  ];
}

/**
 * 生成分裂互补色配色方案
 * 基础色 + 互补色两侧的颜色
 */
function generateSplitComplementary(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  const complementaryHue = normalizeHue(hsl.h + 180);
  return [
    baseColor,
    hslToHex(normalizeHue(complementaryHue - 30), hsl.s, hsl.l),
    hslToHex(normalizeHue(complementaryHue + 30), hsl.s, hsl.l)
  ];
}

/**
 * 生成四角色配色方案
 * 在色轮上形成矩形的四个颜色
 */
function generateTetradic(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(normalizeHue(hsl.h + 60), hsl.s, hsl.l),
    hslToHex(normalizeHue(hsl.h + 180), hsl.s, hsl.l),
    hslToHex(normalizeHue(hsl.h + 240), hsl.s, hsl.l)
  ];
}

/**
 * 生成单色配色方案
 * 同一色相的不同明度和饱和度
 */
function generateMonochromatic(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    hslToHex(hsl.h, hsl.s, Math.max(20, hsl.l - 30)),
    hslToHex(hsl.h, hsl.s, hsl.l),
    hslToHex(hsl.h, hsl.s, Math.min(80, hsl.l + 30))
  ];
}

/**
 * 生成方形配色方案
 * 在色轮上均匀分布的四个颜色（相差90度）
 */
function generateSquare(baseColor: string): string[] {
  const hsl = hexToHsl(baseColor);
  return [
    baseColor,
    hslToHex(normalizeHue(hsl.h + 90), hsl.s, hsl.l),
    hslToHex(normalizeHue(hsl.h + 180), hsl.s, hsl.l),
    hslToHex(normalizeHue(hsl.h + 270), hsl.s, hsl.l)
  ];
}

/**
 * 根据基础色生成所有配色方案
 */
export function generateColorHarmonies(baseColor: string): ColorHarmony[] {
  const harmonies: ColorHarmony[] = [
    {
      type: 'complementary',
      name: '互补色',
      description: '色轮上相对位置的颜色，对比强烈',
      colors: generateComplementary(baseColor)
    },
    {
      type: 'analogous',
      name: '类似色',
      description: '色轮上相邻的颜色，和谐统一',
      colors: generateAnalogous(baseColor)
    },
    {
      type: 'triadic',
      name: '三角色',
      description: '色轮上均匀分布的三个颜色，平衡且丰富',
      colors: generateTriadic(baseColor)
    },
    {
      type: 'splitComplementary',
      name: '分裂互补色',
      description: '基础色加互补色两侧的颜色，对比柔和',
      colors: generateSplitComplementary(baseColor)
    },
    {
      type: 'tetradic',
      name: '四角色',
      description: '色轮上形成矩形的四个颜色，丰富多彩',
      colors: generateTetradic(baseColor)
    },
    {
      type: 'monochromatic',
      name: '单色',
      description: '同一色相的不同明度，简洁优雅',
      colors: generateMonochromatic(baseColor)
    },
    {
      type: 'square',
      name: '方形色',
      description: '色轮上均匀分布的四个颜色，平衡稳定',
      colors: generateSquare(baseColor)
    }
  ];

  return harmonies;
}

/**
 * 计算两种颜色之间的对比度
 * 基于WCAG标准
 */
export function getContrastRatio(color1: string, color2: string): number {
  return chroma.contrast(color1, color2);
}

/**
 * 根据对比度推荐最佳配色方案
 * 优先返回对比度适中（4.5-7之间）的方案
 */
export function getRecommendedHarmony(
  baseColor: string, 
  harmonies?: ColorHarmony[]
): ColorHarmony {
  const allHarmonies = harmonies || generateColorHarmonies(baseColor);
  
  // 计算每个方案的对比度分数
  const scoredHarmonies = allHarmonies.map(harmony => {
    let totalContrast = 0;
    let pairs = 0;
    
    for (let i = 0; i < harmony.colors.length; i++) {
      for (let j = i + 1; j < harmony.colors.length; j++) {
        totalContrast += getContrastRatio(harmony.colors[i], harmony.colors[j]);
        pairs++;
      }
    }
    
    const avgContrast = pairs > 0 ? totalContrast / pairs : 0;
    
    // 理想对比度在4.5-7之间
    let score = 0;
    if (avgContrast >= 4.5 && avgContrast <= 7) {
      score = 100; // 最佳范围
    } else if (avgContrast < 4.5) {
      score = (avgContrast / 4.5) * 80; // 对比度偏低
    } else {
      score = Math.max(0, 100 - (avgContrast - 7) * 5); // 对比度过高
    }
    
    return { harmony, score, avgContrast };
  });
  
  // 按分数排序，返回最高分
  scoredHarmonies.sort((a, b) => b.score - a.score);
  return scoredHarmonies[0].harmony;
}

/**
 * 从色轮位置计算颜色
 * @param angle 角度（0-360）
 * @param saturation 饱和度（0-100）
 * @param lightness 明度（0-100）
 */
export function colorFromWheelPosition(
  angle: number, 
  saturation: number = 75, 
  lightness: number = 50
): string {
  return hslToHex(normalizeHue(angle), saturation, lightness);
}

/**
 * 从颜色获取色轮位置
 */
export function getWheelPosition(color: string): { angle: number; saturation: number; lightness: number } {
  const hsl = hexToHsl(color);
  return {
    angle: hsl.h,
    saturation: hsl.s,
    lightness: hsl.l
  };
}

/**
 * 生成渐变预览
 */
export function generateGradientPreview(colors: string[]): string {
  if (colors.length < 2) {
    return colors[0] || '#000000';
  }
  return `linear-gradient(135deg, ${colors.join(', ')})`;
}
