# Planning Guide

An intelligent personal finance management system that automates expense tracking through multiple input methods (manual, CSV import, photo OCR), provides AI-powered financial insights, and empowers users with secure authentication and smart spending recommendations.

**Experience Qualities**: 
1. **Empowering** - Users should feel in control of their finances with clear visibility into where their money goes
2. **Intelligent** - AI-driven insights and automation reduce manual work and provide actionable recommendations
3. **Seamless** - Multiple input methods (manual, CSV, photo) make expense tracking effortless

**Complexity Level**: Complex Application (advanced functionality with multiple features)
This is a sophisticated financial management platform with user authentication, multiple data import methods, OCR integration, AI-powered analysis, and comprehensive data visualization requiring state management across multiple views.

## Essential Features

### User Authentication
- **Functionality**: Secure user registration, login, logout, and session management
- **Purpose**: Protects user financial data and enables personalized experience
- **Trigger**: App loads without authentication or user clicks login/register
- **Progression**: Open app → Login screen → Enter credentials → Authenticate → Redirect to dashboard
- **Success criteria**: Secure token-based authentication, protected routes, session persistence, logout clears data

### Expense Logging (Manual)
- **Functionality**: Add, edit, and delete individual expense entries with amount, category, description, and date
- **Purpose**: Creates a complete spending record for analysis and awareness
- **Trigger**: User clicks "Add Expense" button or opens the expense form
- **Progression**: Click Add Expense → Fill form (amount, category, description, date) → Submit → Expense appears in list with visual confirmation
- **Success criteria**: Expense persists in storage, appears in the list immediately, updates relevant budget and totals

### CSV Import
- **Functionality**: Upload and parse CSV files containing multiple expense entries
- **Purpose**: Enables bulk import of bank statements or credit card data
- **Trigger**: User clicks "Import CSV" and selects a file
- **Progression**: Click Import CSV → Upload file → System parses and validates → Preview data with edit capability → Confirm import → Expenses added to database
- **Success criteria**: Validates CSV structure, handles errors gracefully, shows preview before saving, supports common bank export formats

### Photo/Receipt OCR
- **Functionality**: Upload photo of receipt or invoice, extract data automatically via OCR
- **Purpose**: Eliminates manual data entry for physical receipts
- **Trigger**: User clicks "Scan Receipt" and uploads/captures photo
- **Progression**: Click Scan Receipt → Upload/capture image → AI extracts amount, date, merchant → Show preview with edit fields → Confirm → Expense saved
- **Success criteria**: Accurately extracts key fields (amount, date, merchant), allows manual correction, handles various receipt formats

### AI Financial Analysis
- **Functionality**: Analyze spending patterns and provide personalized recommendations
- **Purpose**: Helps users identify savings opportunities and optimize spending
- **Trigger**: Automatic analysis runs periodically or user requests insights
- **Progression**: AI analyzes expense history → Identifies patterns (high spending categories, unusual transactions, recurring costs) → Generates actionable recommendations → Displays insights on dashboard
- **Success criteria**: Recommendations are specific and actionable, identifies real patterns (not generic advice), updates based on new data

### Category Budgets
- **Functionality**: Set monthly budget limits for spending categories (groceries, transport, entertainment, etc.)
- **Purpose**: Provides spending guardrails and alerts when approaching limits
- **Trigger**: User navigates to budget settings and sets amounts per category
- **Progression**: Open Budget Settings → Select category → Enter monthly limit → Save → Progress bars update showing current spending vs. budget
- **Success criteria**: Budget limits persist, progress indicators accurately reflect spending percentage, visual warning when exceeding budget

### Spending Overview Dashboard
- **Functionality**: Dashboard view showing total spending, category breakdown, budget status, and AI insights
- **Purpose**: Provides at-a-glance financial health check with intelligent recommendations
- **Trigger**: Default view after authentication
- **Progression**: User logs in → Dashboard displays total spending for current month → Category cards show spending vs. budget → AI insights panel shows recommendations → Quick add expense always accessible
- **Success criteria**: All data reflects current state, calculations are accurate, loads instantly, AI insights are prominent

### Spending Trends Visualization
- **Functionality**: Charts showing spending over time and category distribution
- **Purpose**: Reveals patterns and helps identify spending habits
- **Trigger**: User switches to "Trends" view/tab
- **Progression**: Click Trends tab → View spending over time chart (last 30 days) → View category pie/bar chart → Filter by date range
- **Success criteria**: Charts accurately represent data, update when new expenses added, responsive on mobile

### Dark Mode Toggle
- **Functionality**: Switch between light and dark color schemes with persistent theme preference
- **Purpose**: Reduces eye strain in low-light conditions and provides user preference flexibility
- **Trigger**: User clicks theme toggle button in header
- **Progression**: Click theme toggle → Theme switches instantly → Preference persists across sessions
- **Success criteria**: Smooth transition between themes, all colors maintain proper contrast ratios, preference saves automatically

## Edge Case Handling

- **Authentication Failures**: Clear error messages for wrong credentials, expired sessions redirect to login
- **Unauthenticated Access**: All routes except login/register redirect to login page
- **Session Expiry**: Graceful handling with notification and redirect to login
- **Empty State**: First-time users see welcoming empty state with call-to-action to add first expense or set budgets
- **No Budget Set**: Categories without budgets show spending total only, with prompt to set budget
- **Budget Exceeded**: Visual warning (red indicator) when category spending exceeds budget, not blocking
- **Invalid CSV Format**: Clear validation errors showing which rows/columns failed, allow retry
- **OCR Extraction Failures**: If OCR cannot read receipt, allow full manual entry as fallback
- **Low Confidence OCR**: Flag uncertain extractions for user review before saving
- **Duplicate Expenses**: Detect potential duplicates (same amount/date/merchant) and warn user
- **AI Analysis with Insufficient Data**: Show message encouraging more expense entries for better insights
- **Invalid Input**: Form validation prevents negative amounts, future dates beyond today, empty required fields
- **Deletion Confirmation**: Confirm before deleting expenses to prevent accidental data loss
- **No Data for Charts**: Trends view shows helpful message encouraging user to log expenses
- **Network Errors**: Handle offline state gracefully with retry mechanisms
- **Large CSV Files**: Progress indicator for parsing large files, limit file size

## Design Direction

The design should feel modern, intelligent, and confidence-inspiring—like a sophisticated financial tool powered by AI that's both capable and approachable. It should balance data density with breathing room, making numbers feel manageable rather than overwhelming. The aesthetic should evoke trust through clean organization while maintaining warmth through thoughtful color use. Smart features like OCR and AI insights should feel like helpful assistants, not intrusive automation.

## Color Selection

A sophisticated palette centered around financial trust and clarity, with strategic accent colors for budget status indication. The app supports both light and dark themes with carefully calibrated colors for optimal readability in both modes.

**Light Theme:**
- **Primary Color**: Deep Navy `oklch(0.25 0.05 250)` - Conveys professionalism, trust, and financial stability
- **Secondary Colors**: 
  - Soft Slate `oklch(0.45 0.02 250)` for supporting UI elements and less prominent actions
  - Cool Gray `oklch(0.90 0.01 250)` for backgrounds and cards to create subtle depth
- **Accent Color**: Vibrant Teal `oklch(0.60 0.15 200)` - Energetic highlight for CTAs and important interactions, suggesting forward progress
- **Foreground/Background Pairings**: 
  - Primary (Deep Navy): White text `oklch(0.98 0 0)` - Ratio 9.2:1 ✓
  - Accent (Vibrant Teal): White text `oklch(0.98 0 0)` - Ratio 4.9:1 ✓
  - Background (Cool Gray): Deep Navy text `oklch(0.25 0.05 250)` - Ratio 8.8:1 ✓
  - Card (White): Soft Slate text `oklch(0.45 0.02 250)` - Ratio 5.1:1 ✓
- **Status Colors**:
  - Success/Under Budget: Fresh Green `oklch(0.65 0.18 145)`
  - Warning/Near Limit: Warm Amber `oklch(0.70 0.15 70)`
  - Over Budget: Alert Red `oklch(0.60 0.20 25)`

**Dark Theme:**
- **Primary Color**: Light Slate `oklch(0.85 0.02 250)` - Soft, readable primary color for dark backgrounds
- **Secondary Colors**: 
  - Medium Slate `oklch(0.35 0.02 250)` for secondary UI elements
  - Deep Charcoal `oklch(0.25 0.02 250)` for muted backgrounds
- **Accent Color**: Bright Teal `oklch(0.55 0.15 200)` - Slightly adjusted for dark mode visibility
- **Background**: Rich Dark Blue `oklch(0.15 0.02 250)` - Deep, comfortable background for extended use
- **Foreground/Background Pairings**: 
  - Background (Dark Blue): Light Slate text `oklch(0.95 0.01 250)` - Ratio 8.5:1 ✓
  - Card (Dark Charcoal): Light Slate text `oklch(0.95 0.01 250)` - Ratio 7.8:1 ✓
  - Primary (Light Slate): Dark background `oklch(0.15 0.02 250)` - Ratio 8.5:1 ✓
  - Accent (Bright Teal): White text `oklch(0.98 0 0)` - Ratio 4.6:1 ✓
- **Status Colors**: 
  - Success/Under Budget: Soft Green `oklch(0.60 0.18 145)`
  - Warning/Near Limit: Bright Amber `oklch(0.65 0.15 70)`
  - Over Budget: Warm Red `oklch(0.55 0.20 25)`

## Font Selection

Typefaces should project clarity and precision—appropriate for financial data—while remaining friendly and readable for extended use.

- **Primary Font**: Space Grotesk - A geometric sans-serif with technical precision that feels modern without being cold, perfect for UI elements and headings
- **Secondary Font**: Inter - For body text and data displays, offering excellent legibility at all sizes with tabular figures for aligned numbers

- **Typographic Hierarchy**: 
  - H1 (Page Titles): Space Grotesk Bold/32px/tight letter-spacing (-0.5px)
  - H2 (Section Headers): Space Grotesk Semibold/24px/normal
  - H3 (Card Titles): Space Grotesk Medium/18px/normal
  - Body (Descriptions): Inter Regular/15px/relaxed line-height (1.6)
  - Data Display (Numbers/Amounts): Inter Semibold/16px/tabular-nums
  - Labels: Inter Medium/13px/slight letter-spacing (0.3px)
  - Buttons: Space Grotesk Medium/15px/normal

## Animations

Animations should reinforce financial actions and provide satisfying feedback without delaying user tasks. Focus on purposeful micro-interactions that confirm actions and guide attention.

- **Expense Addition**: Slide-in animation (300ms) when new expense appears in list, with subtle bounce to create moment of satisfaction
- **Budget Progress**: Smooth fill animation on progress bars when values update, emphasizing change in spending
- **Form Interactions**: Soft focus state transitions (150ms) with subtle scale on inputs to guide data entry
- **Success States**: Brief checkmark animation (400ms) with fade when saving completes
- **Chart Loading**: Fade-in with slight upward motion (400ms) as data visualizes
- **Delete Confirmation**: Gentle shake animation (200ms) on delete button to emphasize caution

## Component Selection

- **Components**:
  - **Card**: Primary container for expense list, budget summaries, chart displays, and AI insights with subtle shadow
  - **Button**: Primary (accent teal) for "Add Expense", secondary (outline) for filters and actions, destructive variant for delete
  - **Dialog**: For add/edit expense form, providing focus without navigation
  - **Sheet**: For CSV import and OCR preview screens on mobile
  - **Form + Input + Label**: Structured expense entry with clean validation states
  - **Select**: Category picker with custom options per user needs
  - **Progress**: Budget progress bars with color-coded fill (green→amber→red)
  - **Tabs**: Switch between Dashboard, Expenses, Trends, and Budget views
  - **Calendar**: Date picker for expense date selection
  - **Alert**: Budget warnings, AI insights, and authentication errors
  - **Separator**: Visual dividers between expense entries and sections
  - **Badge**: Category tags on expenses, color-coded by type, confidence indicators for OCR
  - **Scroll Area**: Smooth scrolling for expense lists
  - **Skeleton**: Loading states for AI analysis and data fetching
  - **Avatar**: User profile display in header
  - **Tooltip**: Helpful explanations for AI recommendations

- **Customizations**:
  - **Expense List Item**: Custom component with left border color-coded by category, showing amount prominently
  - **Budget Card**: Custom component combining progress bar, spent/limit display, and visual status indicator
  - **Stat Card**: Large number display for total spending with comparison context
  - **Chart Container**: Wrapper for D3/Recharts visualizations with consistent styling
  - **AI Insight Card**: Distinctive card showing AI-generated recommendations with icon and action buttons
  - **OCR Preview Card**: Shows extracted data with confidence indicators and edit fields
  - **CSV Preview Table**: Scrollable table showing parsed data before import

- **States**:
  - **Buttons**: Hover lifts slightly (2px shadow increase), active state scales down (0.98), disabled grays out with reduced opacity, loading state shows spinner
  - **Inputs**: Focus state with accent border glow and subtle scale (1.01), error state with red border and shake, loading state for OCR fields
  - **Cards**: Hover state subtle shadow increase on interactive cards (expense items), pulse animation on AI insight cards
  - **Progress Bars**: Animated fill with color transition as percentage increases (green→amber at 80%→red at 100%)
  - **Authentication Forms**: Loading state during authentication, error state with shake animation

- **Icon Selection**:
  - Plus (Add expense), PencilSimple (Edit), Trash (Delete), Wallet (Budget/Finance general), ChartLine (Trends), Calendar (Date), Funnel (Filter), Check (Success), Warning (Budget alert), CaretDown (Dropdowns/Select), Upload (CSV/Photo import), Camera (Photo capture), Sparkle (AI insights), User (Profile), SignOut (Logout), Lock (Security), FileArrowUp (Import), ScanSmiley (OCR scanning), Robot (AI features), Moon (Dark mode), Sun (Light mode)

- **Spacing**:
  - Section gaps: gap-8 (2rem) for major sections
  - Card padding: p-6 (1.5rem) for comfortable interior space
  - Form fields: space-y-4 (1rem) for clear field separation
  - Expense list items: py-3 (0.75rem) for touch-friendly tap targets
  - Button padding: px-6 py-2.5 for balanced clickable area
  - Container max-width: max-w-7xl for optimal reading width

- **Mobile**:
  - Tabs convert to bottom navigation bar on mobile for thumb accessibility
  - Expense form takes full screen on mobile as sheet/drawer
  - Cards stack vertically with full width
  - Charts scale down with simplified displays (fewer data points visible)
  - Floating action button (FAB) for "Add Expense" positioned bottom-right with secondary FAB menu for import options
  - Budget cards show progress bars more prominently, numbers stack vertically
  - Table views convert to card-based lists with key info prioritized
  - OCR camera opens native camera on mobile devices
  - CSV import uses native file picker
