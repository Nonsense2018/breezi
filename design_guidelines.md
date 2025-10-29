# Breezi Design Guidelines
**Health Monitoring PWA - Material Design Approach**

## Design Approach

**Selected System:** Material Design 3  
**Rationale:** Breezi is a utility-focused health monitoring application where clarity, data accessibility, and reliability are paramount. Material Design 3 provides robust patterns for information-dense interfaces, excellent mobile-first components, and strong accessibility support essential for health applications.

**Key Principles:**
- Information hierarchy drives every layout decision
- Data readability trumps visual flourish
- Quick interaction patterns for time-sensitive actions
- Trust signals throughout (EPA standards, data sources, timestamps)

---

## Typography System

**Font Family:** Roboto (via Google Fonts CDN)
- Primary: Roboto Regular (400), Medium (500), Bold (700)
- Monospace for data: Roboto Mono (for AQI numbers, timestamps)

**Type Scale:**
- Display (AQI numbers): 72px / font-bold / Roboto Mono
- H1 (Screen titles): 32px / font-bold
- H2 (Section headers): 24px / font-medium  
- H3 (Card titles): 18px / font-medium
- Body: 16px / font-normal / line-height 1.5
- Caption (timestamps, metadata): 14px / font-normal / opacity-70
- Small (labels): 12px / font-medium / uppercase / letter-spacing-wider

**Hierarchy Rules:**
- Health data (AQI, severity) uses display typography with ample space
- Form labels use small typography consistently
- Status indicators use medium weight for scannability

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4 (cards), p-6 (forms), p-8 (screen containers)
- Vertical spacing: space-y-6 (between sections), space-y-4 (within sections)
- Card gaps: gap-4 (grids)
- Touch targets: minimum h-12 w-12

**Grid System:**
- Mobile-first: Single column base, max-w-md mx-auto for forms
- Tablet (md:): grid-cols-2 for stat cards, dashboard widgets
- Desktop (lg:): max-w-6xl with sidebar navigation option

**Container Strategy:**
- Screen wrapper: px-4 py-6 (mobile), px-6 py-8 (desktop)
- Cards: rounded-2xl with shadow-md elevation
- Bottom sheets: rounded-t-3xl with drag handle

---

## Navigation Architecture

**Bottom Navigation (Mobile Primary):**
- Fixed bottom bar with 5 items: Home, Log, History, Alerts, Map
- Icons from Material Icons (via CDN): home, add_circle, timeline, notifications, map
- Active state: icon filled variant + label bold
- Height: h-16 with safe-area-inset-bottom
- Labels: 12px / always visible

**Top App Bar:**
- Sticky header: h-14 with screen title and contextual actions
- Profile avatar (top-right) → Settings
- Back navigation (left) on sub-screens
- Search icon on Map screen

---

## Component Library

### Core Data Display

**AQI Status Card (Home Hero):**
- Large centered card: min-h-64, rounded-3xl, shadow-lg
- AQI number: 72px Roboto Mono, centered
- Category label: 24px, medium weight, below number
- Pollutant chip: small rounded-full badge with icon
- Last updated: caption text, opacity-60, bottom-right
- Pull-to-refresh indicator at top

**Forecast Strip:**
- Horizontal scroll: flex flex-nowrap gap-3 overflow-x-auto
- Mini cards: w-24 h-32, rounded-xl
- Hour label (top): 14px
- AQI number (center): 32px medium
- Icon/indicator (bottom): 24x24

**Weather Snippet:**
- Inline flex row: gap-6
- Icons: 20x20 (temp, humidity, wind)
- Values: 16px regular

### Forms & Input

**Symptom Log Form:**
- Full-screen modal or sheet
- DateTime picker: tap to open native selector
- Severity slider: 4 discrete stops (none/mild/moderate/severe) with labels
- Symptom chips: multi-select, rounded-full, gap-2, wrap
- Inhaler toggle: Material switch with puff counter (appears when on)
- Trigger tags: similar to symptoms, different section
- Notes: textarea, min-h-32, rounded-lg, p-4
- Save button: w-full h-12 rounded-lg, fixed bottom with safe area

**Alert Rule Form (Bottom Sheet):**
- Threshold slider: 50-200 with value label above thumb
- Category chips: PM2.5, Ozone (multi-select)
- Location chips: + Add button to search
- Schedule radio group: Morning / Evening / Both
- Forecast toggle with day selector
- Save/Cancel buttons: flex gap-4 at bottom

### Data Visualization

**History List:**
- Filter bar: sticky below header, horizontal chip scroll
- Entry cards: rounded-xl, p-4, space-y-2
  - Header: flex justify-between (severity badge + date)
  - Body: symptoms as inline chips
  - Footer: AQI + location caption
- Swipe actions: Edit (left), Delete (right)

**Charts Section:**
- Tabs: Severity / AQI Buckets / Inhaler Use
- Chart container: aspect-ratio-video, p-6
- Legend: flex flex-wrap gap-4 below chart
- Date range selector: dropdown button top-right

**Map Interface:**
- Full-screen map canvas
- Search bar: absolute top, mx-4 my-safe, rounded-full, shadow-lg
- Markers: custom with AQI number overlay
- Station sheet: bottom drawer, rounded-t-3xl
  - Station name: h3
  - Current AQI: display size
  - Readings list: grid-cols-2 gap-2 (pollutant cards)
  - "Set as Default" button: full-width at bottom

### Settings & Profile

**Settings List:**
- Section headers: 12px uppercase, px-4 py-2, opacity-60
- List items: h-14, flex items-center justify-between, px-4
- Icons: 24x24 left-aligned, gap-4 with text
- Chevrons: right-aligned for navigation items
- Toggles: Material switches for boolean settings
- Sliders: full-width for text scale, below label

**Profile Section:**
- Avatar: w-20 h-20 rounded-full, centered
- Name: h2, centered, mt-4
- Edit button: outlined, rounded-full, mt-2

---

## Interaction Patterns

**Loading States:**
- Skeleton screens for data cards
- Shimmer animation on placeholders
- Spinner: 40x40 centered for full-screen loads

**Empty States:**
- Icon: 80x80, centered, opacity-40
- Message: h3, centered, mt-4
- Action button: rounded-lg, mt-6

**Error States:**
- Toast/Snackbar: bottom (above nav), rounded-lg, flex gap-2
- Icons: 20x20 warning/error icons
- Offline mode: persistent banner at top with retry action

**Gesture Feedback:**
- Pull-to-refresh: standard iOS/Android behavior
- Swipe actions: reveal buttons with haptic feedback
- Long press: context menu for log entries

---

## Accessibility Requirements

**Touch Targets:**
- Minimum: 48x48px (h-12 w-12)
- Buttons: h-12 rounded-lg
- Icon buttons: h-12 w-12 rounded-full
- Chips: h-8 px-4 rounded-full

**Focus States:**
- Visible outline: 2px solid with offset
- Focus trap in modals and sheets
- Keyboard navigation for all interactive elements

**Screen Reader:**
- ARIA labels on all icons
- Role attributes on custom controls
- Live regions for dynamic AQI updates
- Status announcements for form submissions

**Contrast:**
- EPA AQI status indicators maintain WCAG AA
- Text on data display backgrounds: ensure readability
- Chart elements: distinct patterns + no color-only encoding

---

## Images

**Home Screen Hero:**
- Optional: Subtle background gradient or texture behind AQI card
- No large hero image—prioritize data visibility

**Onboarding Screens:**
- Illustration style: Simple line art or icons (240x240)
- Welcome: Lungs + air quality visualization
- Features: App screenshot mockups
- Privacy: Shield/lock icon

**Empty States:**
- History: Calendar with checkmark icon
- Alerts: Bell icon with plus
- No data: Chart icon with zero line

**Map:**
- Live map tiles from provider (Mapbox/Google Maps)
- Custom AQI marker icons with number badges

---

## Mobile-First Considerations

**Portrait Optimization:**
- Single-column layouts for all content
- Sticky headers and bottom navigation
- Scrollable content between chrome

**Safe Areas:**
- Top: account for notch/status bar (pt-safe)
- Bottom: account for gesture bar + nav (pb-safe)

**Performance:**
- Lazy load charts when tab becomes visible
- Virtual scroll for long history lists
- Cache AQI data in IndexedDB
- Optimize map markers for viewport