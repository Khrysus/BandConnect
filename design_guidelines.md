# Design Guidelines: Musician Social Network Platform

## Design Approach
**Reference-Based Design** drawing inspiration from SoundCloud's music-first interface, Spotify's sophisticated dark aesthetic, and Instagram's social engagement patterns. This creates a vibrant, creative platform optimized for multimedia content and artist discovery.

## Core Design Principles
1. **Music-First Visual Language**: Bold, energetic design that celebrates creativity
2. **Content Amplification**: Design that makes music and videos the hero
3. **Social Connection**: Intuitive discovery and collaboration flows
4. **Professional Creative**: Polished yet artistic, serious yet inspiring

---

## Color Palette

### Dark Mode (Primary)
- **Background Base**: 12 8% 8% (deep charcoal)
- **Surface Elevated**: 12 8% 12% (slightly lighter panels)
- **Surface Interactive**: 12 8% 16% (hover/active states)

### Brand Colors
- **Primary Vibrant**: 280 85% 65% (electric purple - music energy)
- **Primary Muted**: 280 45% 55% (softer purple for secondary uses)
- **Accent Energy**: 340 85% 60% (vibrant pink - creative spark)
- **Success/Active**: 155 70% 55% (music green - play/recording)

### Semantic Colors
- **Text Primary**: 0 0% 95% (near white)
- **Text Secondary**: 0 0% 65% (muted for metadata)
- **Text Tertiary**: 0 0% 45% (subtle labels)
- **Border Subtle**: 12 8% 20% (dividers)
- **Border Interactive**: 280 50% 50% (focused states)

### Light Mode Adjustments
- Background Base: 0 0% 98%
- Surface Elevated: 0 0% 100%
- Text Primary: 12 8% 15%
- Maintain vibrant brand colors for consistency

---

## Typography

### Font Stack
- **Primary**: 'Inter Variable', system-ui, sans-serif (clean, modern, versatile)
- **Display/Headers**: 'Outfit', 'Inter Variable', sans-serif (bold, creative personality)

### Scale & Hierarchy
- **Hero Display**: text-7xl md:text-8xl, font-bold, tracking-tight (landing hero)
- **Page Titles**: text-4xl md:text-5xl, font-bold, Outfit font
- **Section Headers**: text-2xl md:text-3xl, font-semibold
- **Card Titles**: text-lg font-semibold
- **Body Text**: text-base leading-relaxed
- **Metadata**: text-sm text-secondary
- **Micro Labels**: text-xs uppercase tracking-wide

---

## Layout System

### Spacing Primitives
Primary units: **2, 4, 6, 8, 12, 16** (p-2, m-4, gap-6, py-8, space-y-12, px-16)

### Grid Structure
- **Max Content Width**: max-w-7xl (main container)
- **Feed Width**: max-w-4xl (optimal for music cards)
- **Profile Width**: max-w-6xl (room for sidebar)
- **Padding**: px-4 md:px-6 lg:px-8

### Responsive Breakpoints
- Mobile: base (single column)
- Tablet: md: (2-column grids)
- Desktop: lg: (3-column where appropriate)
- Wide: xl: (max layout width)

---

## Component Library

### Navigation
- **Top Bar**: Fixed, backdrop-blur-lg, bg-background/80, border-b
- **Logo**: Bold wordmark with music icon, primary color accent
- **Search**: Prominent center position, rounded-full, icon-left
- **Profile Menu**: Avatar with dropdown, notification badge
- **Mobile**: Hamburger menu, slide-in drawer

### Music Cards
- **Upload Card**: Rounded-2xl, overflow-hidden, hover:scale-[1.02] transition
  - Cover Art: aspect-square, gradient overlay
  - Waveform Visual: Thin bar visualization (decorative)
  - Play Button: Centered overlay, backdrop-blur, rounded-full
  - Artist Info: p-4, flex layout
  - Actions: Icon buttons (like, comment, share, collaborate)
  - Genre Tags: Pill badges with brand colors

### User Profiles
- **Profile Header**: Banner image optional, large avatar, centered layout
- **Bio Section**: max-w-2xl, centered text
- **Stats Bar**: Followers, Following, Uploads, Collaborations (flex row)
- **Instruments Tags**: Colorful pills showing skills
- **Looking For Badge**: Prominent if active (border-2 border-accent)

### Feed Components
- **Story-Style Highlights**: Horizontal scroll, circular avatars with gradients
- **Upload Feed**: Masonry grid on desktop, single column mobile
- **Filter Bar**: Sticky below nav, horizontal scroll chips (Genre, Instrument, Location)
- **Infinite Scroll**: Load more indicator at bottom

### Messaging
- **Chat List**: Sidebar on desktop, full-screen mobile
- **Message Threads**: WhatsApp-style bubbles, sent messages use primary color
- **Audio Preview**: Inline player in messages, compact controls

### AI Matching
- **Match Cards**: Large format, side-by-side comparison
  - Split layout showing both artists
  - Compatibility percentage (circular progress)
  - Shared genres highlighted
  - "Connect" CTA prominently placed

### Forms & Inputs
- **Text Fields**: Rounded-lg, p-3, border-2, focus:border-primary
- **File Upload**: Drag-drop zone, rounded-xl, dashed border, music note icon
- **Audio Player**: Custom controls, waveform progress, skip buttons
- **Video Player**: 16:9 aspect ratio, custom controls matching theme

### Buttons
- **Primary**: bg-primary, hover:bg-primary-muted, rounded-full, font-semibold
- **Secondary**: variant="outline", border-2, hover:bg-surface
- **Icon Buttons**: rounded-full, p-2, hover:bg-surface-interactive
- **Floating Action**: Fixed bottom-right, rounded-full, shadow-2xl (upload)

### Social Elements
- **Comments**: Nested threads, like counts, timestamps
- **Reactions**: Music-themed (🎵 🔥 💜 👏)
- **Share Modal**: Grid of sharing options, copy link prominent

---

## Images & Media

### Hero Section
**Large Hero Image**: Full-width banner showing diverse musicians collaborating
- Aspect: 21:9 on desktop, 16:9 on mobile
- Overlay: Dark gradient bottom (for text contrast)
- Placement: Top of landing page

### Profile Images
- Artist performing live or in studio
- Band rehearsal scenes
- Instrument close-ups for instrument-specific profiles

### Upload Thumbnails
- Album art style square images
- Gradient overlays for text legibility
- Consistent aspect ratios (1:1 preferred)

---

## Animations & Interactions

### Micro-Interactions (Minimal Use)
- Audio waveform pulse on play (subtle)
- Card hover scale (1.02)
- Button press feedback (scale-95)
- Notification badge bounce (once on new)
- **Avoid**: Excessive scroll animations, parallax, rotating elements

### Transitions
- Default: transition-all duration-200 ease-in-out
- Modals: Fade in with slight scale-up
- Drawers: Slide from appropriate edge

---

## Special Music Platform Considerations

### Audio Visualization
- Use libraries like WaveSurfer.js for waveforms
- Color waveforms with brand gradient
- Interactive seek on click

### Collaboration Indicators
- "Open to Collaborate" badges
- Feature request buttons on uploads
- Duet/remix functionality UI

### Genre & Instrument Tags
- Consistent color coding per genre
- Icon system for instruments (use Heroicons music category)
- Filter by clicking tags throughout app

### Match Algorithm Display
- Visual similarity indicators
- Percentage bars with gradient fills
- "Why matched" explanation cards

This design creates an energetic, professional platform where musicians feel inspired to share, discover, and collaborate. The dark-first aesthetic with vibrant accents mirrors music production software familiarity while the social features encourage community building.