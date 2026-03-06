# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview, interactive color wheel, and AI-powered color recommendations.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Visually select colors using an intuitive color wheel interface
- **Dual Color Selection Modes**:
  - **Free Selection Mode**: Manually choose any two colors on the color wheel
  - **Recommendation Mode**: Select a base color and let the system recommend optimal color harmonies
- **Color Harmony Algorithms**: Based on color theory principles:
  - Complementary (互补色)
  - Analogous (类似色)
  - Triadic (三角色)
  - Split Complementary (分裂互补色)
  - Tetradic (四角色)
  - Monochromatic (单色)
  - Square (方形色)
- **Smart Recommendations**: Algorithm analyzes contrast ratios to suggest the best color combinations
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
npm install
# or
yarn install
```

### Development

Run the Next.js development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Color Selection Features

### Color Wheel Interface

The new color selection module features an interactive color wheel where you can:
- **Primary Color**: The larger selector for your main color
- **Secondary Color**: The smaller selector for your accent color
- Drag either selector around the wheel to change hue and saturation
- Use the color input fields for precise hex color entry

### Selection Modes

#### Free Selection Mode (自由选择)
- Full control over both primary and secondary colors
- Drag either selector independently on the color wheel
- Manually input hex color codes
- Perfect for custom color combinations

#### Recommendation Mode (推荐选择)
1. Select your base color using the primary selector
2. The system automatically generates 7 color harmony schemes
3. View the "Recommended" badge for the optimal scheme based on contrast analysis
4. Click any harmony card to apply it to your gradient
5. The secondary color is automatically adjusted based on the selected harmony

### Color Harmony Theory

The recommendation system uses established color theory principles:

| Harmony Type | Description | Best For |
|-------------|-------------|----------|
| **Complementary** | Colors opposite on the color wheel (180° apart) | High contrast, vibrant designs |
| **Analogous** | Colors adjacent on the color wheel (±30°) | Harmonious, natural feel |
| **Triadic** | Three colors evenly spaced (120° apart) | Balanced, colorful designs |
| **Split Complementary** | Base color + two adjacent to its complement | Strong contrast, less tension |
| **Tetradic** | Four colors forming a rectangle on the wheel | Rich, complex palettes |
| **Monochromatic** | Variations in lightness/saturation of one hue | Clean, elegant designs |
| **Square** | Four colors evenly spaced (90° apart) | Balanced, diverse palettes |

## Testing

Run the test suite to verify color recommendation algorithms:

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm test -- --watch
```

### Test Coverage

The test suite covers:
- Color harmony generation (all 7 types)
- Contrast ratio calculations
- Color wheel position conversions
- Edge cases (black, white, gray colors)
- Gradient preview generation

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or
yarn preview
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or
yarn deploy
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

### Example API Calls

```bash
# Simple two-color gradient
curl "https://gbg.nuclearrockstone.xyz/api?colors=hex_5135FF&colors=hex_FF5828&width=1200&height=800"

# Multi-color gradient
curl "https://gbg.nuclearrockstone.xyz/api?colors=hex_FF6B6B&colors=hex_4ECDC4&colors=hex_45B7D1&width=1920&height=1080"
```

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   ├── page.tsx           # Main page
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # UI components (Button, Input, etc.)
│   ├── ColorWheel.tsx    # Interactive color wheel
│   └── DualColorSelector.tsx  # Color selection with modes
├── hooks/                # Custom React hooks
│   └── useGradientGenerator.tsx
├── lib/                  # Utility functions
│   ├── services/        # Business logic
│   ├── colorRecommendation.ts  # Color theory algorithms
│   ├── constants.ts     # Color presets
│   └── utils.ts         # Helper functions
└── __tests__/           # Test files
    └── colorRecommendation.test.ts
```

## Technologies Used

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI primitives
- **Color Theory**: chroma-js for color manipulation
- **Testing**: Jest + ts-jest
- **Deployment**: Cloudflare Pages

## Color Algorithm Details

### Contrast Ratio Calculation
The recommendation system uses the WCAG (Web Content Accessibility Guidelines) contrast ratio formula:
- Ratio = (L1 + 0.05) / (L2 + 0.05)
- Where L is the relative luminance
- Ideal contrast for gradients: 4.5 - 7.0

### Harmony Scoring
Each harmony is scored based on:
1. Average contrast ratio between all color pairs
2. Optimal range bonus (4.5-7.0)
3. Penalty for extremely high contrast (>10)

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs) - Next.js features and API
- [Color Theory Basics](https://www.colormatters.com/color-and-design/basic-color-theory) - Understanding color harmonies
- [WCAG Contrast Guidelines](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html) - Accessibility standards

## License

This project is open source and available under the MIT License.
