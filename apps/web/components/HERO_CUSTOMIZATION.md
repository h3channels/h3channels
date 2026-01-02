# Hero Section Customization Guide

## Overview
The hero section consists of two main components:
- `Hero.tsx` - Main hero content (headline, CTAs, trust indicators)
- `HeroBackground.tsx` - Animated background with corner frames

## Customization Points

### 1. Number of Frames
**File:** `apps/web/components/HeroBackground.tsx`

Locate the `frames` array (around line 150):
```typescript
const frames = [
  { width: 320, height: 200, delay: 0, duration: 20, x: 10, y: 50, opacity: 0.25 },
  // ... add or remove frames here
];
```

- **Add frames:** Duplicate an existing frame object and adjust `x`, `y`, `delay`, `duration`, `opacity`
- **Remove frames:** Delete frame objects from the array
- **Recommended:** 4-7 frames for optimal visual balance

### 2. Animation Speed
**File:** `apps/web/components/HeroBackground.tsx`

Each frame has a `duration` property (in seconds):
- Lower values = faster animation (e.g., `15`)
- Higher values = slower animation (e.g., `30`)
- **Recommended range:** 18-25 seconds

**File:** `apps/web/app/globals.css`

The keyframe animations (`float-x-*`, `float-y-*`, `breathe-*`) control the movement speed. To make all animations faster/slower, adjust the `duration` multiplier in `HeroBackground.tsx`:
```typescript
animation: `float-x-${frameIndex} ${duration}s ...` // Change duration here
```

### 3. Glow Intensity
**File:** `apps/web/components/HeroBackground.tsx`

**Corner frame glow:**
- Line 64: `stdDeviation="2"` - Increase for stronger glow (e.g., `3` or `4`)
- Line 79, 95: `stroke="#3b82f6"` - Change color for different glow hue

**Background glow layer:**
- Line 183: `opacity-30` - Adjust Tailwind class (e.g., `opacity-20` for subtle, `opacity-40` for stronger)
- Line 185: `rgba(59, 130, 246, 0.15)` - Adjust alpha value (0.1-0.3 range)

### 4. Parallax Strength
**File:** `apps/web/components/HeroBackground.tsx`

Line 139-140:
```typescript
const offsetX = (e.clientX - centerX) * 0.02; // Change multiplier
const offsetY = (e.clientY - centerY) * 0.02; // Change multiplier
```

- Lower values (0.01) = subtle parallax
- Higher values (0.05) = stronger parallax
- **Recommended:** 0.02-0.03

Line 39-40 (frame-level parallax):
```typescript
const parallaxX = prefersReducedMotion ? 0 : parallaxOffset.x * 0.3; // Adjust multiplier
const parallaxY = prefersReducedMotion ? 0 : parallaxOffset.y * 0.3; // Adjust multiplier
```

### 5. Frame Colors
**File:** `apps/web/components/HeroBackground.tsx`

Line 79, 95: `stroke="#3b82f6"` - Change to any hex color
- Blue variants: `#3b82f6` (current), `#2563eb`, `#1d4ed8`
- Cyan: `#06b6d4`, `#0891b2`
- Purple: `#8b5cf6`, `#7c3aed`

### 6. Background Darkness
**File:** `apps/web/components/HeroBackground.tsx`

Line 166: `from-[#0a0a0a] via-[#111111] to-[#0a0a0a]`
- Lighter: `from-[#1a1a1a] via-[#222222] to-[#1a1a1a]`
- Darker: `from-[#000000] via-[#0a0a0a] to-[#000000]`

### 7. Frame Opacity
**File:** `apps/web/components/HeroBackground.tsx`

Each frame object has an `opacity` property:
- Range: 0.1 (very subtle) to 0.5 (more visible)
- **Recommended:** 0.2-0.3

Line 170: Container opacity for mobile:
- `opacity-50 sm:opacity-100` - Adjust `opacity-50` to change mobile visibility

### 8. Animation Staggering
**File:** `apps/web/components/HeroBackground.tsx`

Line 59: `animationDelay: ${delay * 0.3}s`
- Increase multiplier (0.5) for more spacing between frame animations
- Decrease (0.2) for tighter timing

### 9. Corner Size
**File:** `apps/web/components/HeroBackground.tsx`

Line 28: `const cornerSize = 40;`
- Smaller: `30` (more subtle)
- Larger: `60` (more prominent)

### 10. Mobile Responsiveness
**File:** `apps/web/components/Hero.tsx`

- Line 13: `min-h-[80vh] sm:min-h-[85vh]` - Adjust hero height
- Line 16: Text sizes are responsive via Tailwind breakpoints
- Line 170 in `HeroBackground.tsx`: Frame opacity reduction on mobile

## Performance Notes

- All animations use CSS transforms/opacity (GPU-accelerated)
- Parallax uses `transform` with `transition` for smooth updates
- `prefers-reduced-motion` is respected - animations disable automatically
- `will-change` is not needed due to transform usage

## Accessibility

- `aria-hidden="true"` on background (decorative only)
- Keyboard focus states on CTAs
- Semantic HTML (`<h1>`, `<section>`)
- Reduced motion support via media query

