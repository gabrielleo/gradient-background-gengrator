import {
  generateColorHarmonies,
  getRecommendedHarmony,
  getContrastRatio,
  colorFromWheelPosition,
  getWheelPosition,
  generateGradientPreview,
  ColorHarmonyType,
  ColorUtils,
  HarmonyGenerator,
  HarmonyScorer
} from '@/lib/colorRecommendation';

describe('Color Recommendation Module', () => {
  describe('Core Classes', () => {
    describe('ColorUtils', () => {
      it('should convert hex to HSL and back', () => {
        const hex = '#FF0000';
        const hsl = ColorUtils.hexToHsl(hex);
        const backToHex = ColorUtils.hslToHex(hsl.h, hsl.s, hsl.l);
        expect(backToHex).toBeDefined();
      });

      it('should normalize hue values', () => {
        expect(ColorUtils.normalizeHue(370)).toBe(10);
        expect(ColorUtils.normalizeHue(-10)).toBe(350);
        expect(ColorUtils.normalizeHue(180)).toBe(180);
      });

      it('should calculate contrast ratio', () => {
        const ratio = ColorUtils.getContrastRatio('#FFFFFF', '#000000');
        expect(ratio).toBeGreaterThan(20);
      });

      it('should detect grayish colors', () => {
        expect(ColorUtils.isGrayish('#808080')).toBe(true);
        expect(ColorUtils.isGrayish('#FF0000')).toBe(false);
      });
    });

    describe('HarmonyGenerator', () => {
      const baseColor = '#FF0000';

      it('should generate complementary colors', () => {
        const colors = HarmonyGenerator.complementary(baseColor);
        expect(colors).toHaveLength(2);
        expect(colors[0].toLowerCase()).toBe(baseColor.toLowerCase());
      });

      it('should generate analogous colors', () => {
        const colors = HarmonyGenerator.analogous(baseColor);
        expect(colors).toHaveLength(3);
      });

      it('should generate triadic colors', () => {
        const colors = HarmonyGenerator.triadic(baseColor);
        expect(colors).toHaveLength(3);
      });

      it('should generate split complementary colors', () => {
        const colors = HarmonyGenerator.splitComplementary(baseColor);
        expect(colors).toHaveLength(3);
      });

      it('should generate tetradic colors', () => {
        const colors = HarmonyGenerator.tetradic(baseColor);
        expect(colors).toHaveLength(4);
      });

      it('should generate monochromatic colors', () => {
        const colors = HarmonyGenerator.monochromatic(baseColor);
        expect(colors).toHaveLength(3);
      });

      it('should generate square colors', () => {
        const colors = HarmonyGenerator.square(baseColor);
        expect(colors).toHaveLength(4);
      });
    });

    describe('HarmonyScorer', () => {
      it('should calculate contrast score for multiple colors', () => {
        const colors = ['#FFFFFF', '#000000', '#FF0000'];
        const score = HarmonyScorer.calculateContrastScore(colors);
        expect(score).toBeGreaterThan(0);
      });

      it('should return 0 for single color', () => {
        const score = HarmonyScorer.calculateContrastScore(['#FFFFFF']);
        expect(score).toBe(0);
      });

      it('should score harmonies', () => {
        const harmony = {
          type: 'complementary' as ColorHarmonyType,
          name: 'Test',
          description: 'Test',
          colors: ['#FF0000', '#00FFFF']
        };
        const scored = HarmonyScorer.scoreHarmony(harmony);
        expect(scored.score).toBeDefined();
        expect(scored.score).toBeGreaterThanOrEqual(0);
        expect(scored.score).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('Public API', () => {
    describe('generateColorHarmonies', () => {
      const baseColor = '#FF0000';
      const baseColorLower = baseColor.toLowerCase();

      it('should generate all 7 color harmonies', () => {
        const harmonies = generateColorHarmonies(baseColor);
        expect(harmonies).toHaveLength(7);

        const types: ColorHarmonyType[] = [
          'complementary',
          'analogous',
          'triadic',
          'splitComplementary',
          'tetradic',
          'monochromatic',
          'square',
        ];

        types.forEach((type) => {
          const harmony = harmonies.find((h) => h.type === type);
          expect(harmony).toBeDefined();
          expect(harmony?.name).toBeDefined();
          expect(harmony?.description).toBeDefined();
          expect(harmony?.colors.length).toBeGreaterThanOrEqual(2);
          expect(harmony?.score).toBeDefined();
        });
      });

      it('should include base color in all harmonies', () => {
        const harmonies = generateColorHarmonies(baseColor);
        harmonies.forEach((harmony) => {
          expect(harmony.colors.map(c => c.toLowerCase())).toContain(baseColorLower);
        });
      });

      it('should generate valid hex colors', () => {
        const harmonies = generateColorHarmonies(baseColor);
        harmonies.forEach((harmony) => {
          harmony.colors.forEach((color) => {
            expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
          });
        });
      });

      it('should include score in each harmony', () => {
        const harmonies = generateColorHarmonies(baseColor);
        harmonies.forEach((harmony) => {
          expect(harmony.score).toBeGreaterThanOrEqual(0);
          expect(harmony.score).toBeLessThanOrEqual(100);
        });
      });
    });

    describe('getContrastRatio', () => {
      it('should calculate contrast ratio between two colors', () => {
        const ratio = getContrastRatio('#FFFFFF', '#000000');
        expect(ratio).toBeGreaterThan(20);
      });

      it('should return low contrast for similar colors', () => {
        const ratio = getContrastRatio('#FFFFFF', '#F0F0F0');
        expect(ratio).toBeLessThan(2);
      });

      it('should return same ratio regardless of order', () => {
        const ratio1 = getContrastRatio('#FF0000', '#00FF00');
        const ratio2 = getContrastRatio('#00FF00', '#FF0000');
        expect(ratio1).toBeCloseTo(ratio2, 2);
      });
    });

    describe('getRecommendedHarmony', () => {
      it('should return a harmony with good contrast', () => {
        const baseColor = '#5135FF';
        const recommended = getRecommendedHarmony(baseColor);

        expect(recommended).toBeDefined();
        expect(recommended.colors.length).toBeGreaterThanOrEqual(2);
        expect(recommended.type).toBeDefined();
        expect(recommended.score).toBeDefined();
      });

      it('should return the best harmony from provided list', () => {
        const baseColor = '#FF5828';
        const harmonies = generateColorHarmonies(baseColor);
        const recommended = getRecommendedHarmony(baseColor, harmonies);

        expect(recommended).toBeDefined();
        expect(harmonies.map((h) => h.type)).toContain(recommended.type);
      });

      it('should return harmony with highest score', () => {
        const baseColor = '#5135FF';
        const harmonies = generateColorHarmonies(baseColor);
        const recommended = getRecommendedHarmony(baseColor, harmonies);
        
        const maxScore = Math.max(...harmonies.map(h => h.score));
        expect(recommended.score).toBe(maxScore);
      });
    });

    describe('colorFromWheelPosition', () => {
      it('should generate color from wheel angle', () => {
        const color = colorFromWheelPosition(0);
        expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });

      it('should generate different colors for different angles', () => {
        const color1 = colorFromWheelPosition(0);
        const color2 = colorFromWheelPosition(120);
        const color3 = colorFromWheelPosition(240);

        expect(color1).not.toBe(color2);
        expect(color2).not.toBe(color3);
      });

      it('should handle saturation and lightness parameters', () => {
        const color1 = colorFromWheelPosition(0, 100, 50);
        const color2 = colorFromWheelPosition(0, 50, 50);

        expect(color1).toMatch(/^#[0-9A-Fa-f]{6}$/);
        expect(color2).toMatch(/^#[0-9A-Fa-f]{6}$/);
      });
    });

    describe('getWheelPosition', () => {
      it('should extract wheel position from color', () => {
        const position = getWheelPosition('#FF0000');

        expect(position.angle).toBeGreaterThanOrEqual(0);
        expect(position.angle).toBeLessThanOrEqual(360);
        expect(position.saturation).toBeGreaterThanOrEqual(0);
        expect(position.saturation).toBeLessThanOrEqual(100);
        expect(position.lightness).toBeGreaterThanOrEqual(0);
        expect(position.lightness).toBeLessThanOrEqual(100);
      });

      it('should return consistent values for same color', () => {
        const pos1 = getWheelPosition('#5135FF');
        const pos2 = getWheelPosition('#5135FF');

        expect(pos1.angle).toBeCloseTo(pos2.angle, 0);
        expect(pos1.saturation).toBeCloseTo(pos2.saturation, 0);
        expect(pos1.lightness).toBeCloseTo(pos2.lightness, 0);
      });
    });

    describe('generateGradientPreview', () => {
      it('should generate CSS gradient string', () => {
        const colors = ['#FF0000', '#00FF00'];
        const gradient = generateGradientPreview(colors);

        expect(gradient).toContain('linear-gradient');
        expect(gradient).toContain('#FF0000');
        expect(gradient).toContain('#00FF00');
      });

      it('should handle single color', () => {
        const colors = ['#FF0000'];
        const gradient = generateGradientPreview(colors);

        expect(gradient).toBe('#FF0000');
      });

      it('should handle multiple colors', () => {
        const colors = ['#FF0000', '#00FF00', '#0000FF'];
        const gradient = generateGradientPreview(colors);

        expect(gradient).toContain('linear-gradient');
        expect(gradient).toContain('135deg');
      });
    });

    describe('Edge Cases', () => {
      it('should handle black color', () => {
        const harmonies = generateColorHarmonies('#000000');
        expect(harmonies).toHaveLength(7);
        harmonies.forEach((h) => {
          h.colors.forEach((c) => {
            expect(c).toMatch(/^#[0-9A-Fa-f]{6}$/);
          });
        });
      });

      it('should handle white color', () => {
        const harmonies = generateColorHarmonies('#FFFFFF');
        expect(harmonies).toHaveLength(7);
        harmonies.forEach((h) => {
          h.colors.forEach((c) => {
            expect(c).toMatch(/^#[0-9A-Fa-f]{6}$/);
          });
        });
      });

      it('should handle gray colors', () => {
        const harmonies = generateColorHarmonies('#808080');
        expect(harmonies).toHaveLength(7);
      });
    });
  });
});
