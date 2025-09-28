# Design Guidelines for Secure File Sharing Service

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern security-focused applications like 1Password, Bitwarden, and Signal, combined with file sharing platforms like WeTransfer and Dropbox. The design emphasizes trust, security, and seamless user experience.

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Dark Purple: 260 82% 25% (Primary brand color - #4B0082)
- Medium Purple: 260 82% 42% (Secondary - #6A0DAD)
- Light Purple: 260 50% 85% (Light mode accents)

**Supporting Colors:**
- Background Dark: 260 15% 8% (Dark mode primary background)
- Background Light: 260 10% 98% (Light mode primary background)
- Surface Dark: 260 12% 12% (Cards and panels in dark mode)
- Surface Light: 0 0% 100% (Cards and panels in light mode)
- Success: 142 76% 36% (Upload success, file operations)
- Warning: 38 92% 50% (Pattern strength warnings)
- Error: 0 84% 60% (Failed operations, authentication errors)

### B. Typography
**Primary Font**: Inter (Google Fonts)
- Headers: 600-700 weight, larger sizes for hero elements
- Body: 400-500 weight for readability
- Monospace: JetBrains Mono for file paths and technical details

### C. Layout System
**Tailwind Spacing Units**: Consistent use of 2, 4, 6, 8, 12, 16, 24 units
- Micro spacing: p-2, m-2 for tight elements
- Standard spacing: p-4, p-6, m-4, m-6 for general layout
- Section spacing: p-8, p-12, m-8, m-12 for major sections
- Large spacing: p-16, p-24 for hero areas and major separations

### D. Component Library

**Navigation**
- Clean header with logo, user status, and sign-in/out
- Subtle gradient background with glass morphism effect
- Consistent purple accent for active states

**Pattern Lock Component**
- 3×3 grid with circular touch points
- Animated line drawing with purple gradient trail
- Hover states with subtle glow effects
- Pattern strength indicator with color-coded feedback

**File Upload Area**
- Large drag-and-drop zone with dashed border
- Animated hover states and file acceptance feedback
- Progress indicators with smooth transitions
- File type icons and validation states

**File List/Dashboard**
- Clean table design with alternating row backgrounds
- Hover effects for interactive elements
- Owner badges and permission indicators
- Smooth row insertion/deletion animations

**Modals and Overlays**
- Backdrop blur with dark overlay
- Rounded corners with subtle shadows
- Purple accent borders for primary actions
- Confirmation dialogs with clear action hierarchy

**Forms and Inputs**
- Consistent border radius and padding
- Focus states with purple accent colors
- Clear validation feedback
- Disabled states with reduced opacity

**Buttons**
- Primary: Purple gradient backgrounds
- Secondary: Outline style with purple borders
- When placed over images: Blurred background with outline variant
- Consistent hover and active states throughout

### E. Animations
**Minimal and Purposeful**
- Pattern drawing animations (smooth line connections)
- File upload progress (linear progress bars)
- Row insertion/deletion (fade and slide effects)
- Loading states (subtle pulse effects)
- Modal entrance/exit (scale and fade)

## Security-Focused Design Elements

**Trust Indicators**
- Lock icons and security badges
- Client-side encryption messaging
- Pattern strength visual feedback
- Clear ownership and permission states

**File Type Recognition**
- Distinct icons for different file types
- MIME type display with clear formatting
- File size formatting with appropriate units
- Upload timestamp with relative time display

**Error Handling**
- Clear error messages with actionable guidance
- Toast notifications for operations
- Inline validation with helpful hints
- Graceful degradation for failed operations

## Footer Requirement
- "Made by Ujwal Guru" text prominently displayed
- Consistent placement across all pages
- Subtle styling that complements the overall design
- Purple accent color for brand consistency

## Dark Mode Implementation
- Consistent dark theme across all components
- Proper contrast ratios for accessibility
- Smooth transitions between light/dark modes
- Form inputs and text fields maintain theme consistency

This design system creates a cohesive, security-focused experience that builds user trust while maintaining modern aesthetics and smooth functionality.