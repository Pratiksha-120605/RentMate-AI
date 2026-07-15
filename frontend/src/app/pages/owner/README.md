# RentMate AI - Owner Module Documentation

## Overview

The Owner module provides a complete property management system for landlords and property owners. It includes listing management, tenant request handling, and direct messaging capabilities.

## File Structure

```
src/app/pages/owner/
├── OwnerDashboard.tsx          # Main dashboard with statistics and quick actions
├── CreateListingPage.tsx       # Form to create new property listings
├── MyListingsPage.tsx          # Grid view of all owner's listings with actions
├── RequestsPage.tsx            # View and manage interested tenant applications
└── OwnerMessagesPage.tsx       # WhatsApp-like chat interface
```

## Pages

### 1. OwnerDashboard.tsx

**Purpose**: Provides an overview of owner's business metrics and recent activity.

**Features**:
- **Statistics Cards**: 
  - Total Listings count
  - Active Listings count
  - Filled Listings count
  - Pending Requests count
- **Recent Listings Section**: Shows the 3 most recent listings with key details
- **Quick Actions**: Buttons for common tasks (Create listing, View all listings, etc.)

**Data Flow**:
1. Fetches listings owned by current user using `listingService.listByOwner(user.id)`
2. Fetches interests for owner's listings using `interestService.listForOwner(user.id)`
3. Calculates statistics based on listing status and interest status
4. Displays data in responsive grid layout

**Key Components**:
- `StatCard`: Reusable card component for displaying metrics with icons

### 2. CreateListingPage.tsx

**Purpose**: Allow owners to create new property listings.

**Form Fields**:
- Room Title (required)
- Location (required)
- Description (required, multi-line)
- Monthly Rent in ₹ (required, numeric)
- Available From Date (required, date picker)
- Room Type (required, dropdown):
  - Single
  - Shared
  - Studio
  - 1 BHK
  - 2 BHK
- Furnishing Status (required, dropdown):
  - Furnished
  - Semi-furnished
  - Unfurnished
- Photo URL (optional, with preview)

**Features**:
- Real-time image preview for selected photo URL
- Form validation before submission
- Helpful tooltip about photo sources (Unsplash)
- Loading state during submission
- Toast notifications for success/error
- Automatic redirect to listings page after successful creation

**Data Flow**:
1. Form data collected via React state
2. On submit, validates all required fields
3. Calls `listingService.create()` with form data
4. On success, navigates to `/owner/listings`
5. On error, displays toast notification

**Reusable Components**:
- `Field`: Wrapper component for form labels and inputs

### 3. MyListingsPage.tsx

**Purpose**: Display and manage all owner's listings.

**Features**:
- **Listing Cards** with:
  - Property image with hover zoom effect
  - Status badge (Active/Filled)
  - Title and location
  - Rent, room type, available date, furnishing type
  - Action buttons (Edit, Delete, Mark as Filled)
- **Empty State**: Shows when owner has no listings with CTA to create first listing
- **Delete Confirmation**: Prevents accidental deletion with confirmation dialog
- **Status Management**: Ability to mark active listings as filled

**Data Flow**:
1. Loads listings on component mount using `listingService.listByOwner(user.id)`
2. Displays in responsive grid (1 col mobile, 2 cols tablet, 3 cols desktop)
3. On delete, confirms with user then calls `listingService.remove(id)`
4. On mark as filled, calls `listingService.update(id, { status: "filled" })`
5. Updates local state to reflect changes immediately

**Actions**:
- **Edit**: Navigates to edit page (route: `/owner/listings/:id/edit`) - currently placeholder

- **Delete**: Removes listing after confirmation
- **Mark as Filled**: Changes listing status to "filled" (disabled when already filled)

### 4. RequestsPage.tsx

**Purpose**: Review and manage tenant applications for owner's listings.

**Features**:
- **Request Cards** organized in two sections:
  1. **Pending Requests**: Applications awaiting owner's decision
  2. **Processed Requests**: Accepted or rejected applications (read-only)
- **Compatibility Score**: AI-generated match score (60-99%) with color coding:
  - Green: 80-99% match
  - Blue: 60-79% match
  - Yellow: <60% match
- **Tenant Information**:
  - Full name
  - Preferred location
  - Budget range (₹)
  - Optional message from tenant
- **Action Buttons** (pending only):
  - Accept: Changes interest status to "accepted"
  - Reject: Changes interest status to "rejected"

**Data Flow**:
1. Fetches interests for owner's listings using `interestService.listForOwner(user.id)`
2. For each interest, enriches with:
   - Associated listing details via `listingService.get()`
   - Tenant profile via `userService.getTenantProfile()`
   - Generated compatibility score
3. Sorts by most recent first
4. Separates into pending and processed
5. On accept/reject, updates status via `interestService.updateStatus()`

**Compatibility Score**:
Currently uses mock data (60-99% random). Ready to integrate AI matching algorithm.

### 5. OwnerMessagesPage.tsx

**Purpose**: WhatsApp-style chat interface for direct communication with tenants.

**UI Layout**:
- **Left Sidebar** (1/3 width on desktop):
  - Search bar for conversations
  - Conversation list with:
    - User avatar
    - Name
    - Last message preview
    - Timestamp
    - Online status indicator (green dot)
    - Unread badge (red)
- **Chat Area** (2/3 width on desktop):
  - **Header**: User info, online status, action buttons (call, video)
  - **Messages Area**: Scrollable message history
    - Owner messages: Right-aligned, primary color
    - Tenant messages: Left-aligned, muted color
    - Typing indicator with animated dots
  - **Input Area**: Message input + send button

**Features**:
- **Online Status**: Visual indicator of tenant availability
- **Unread Badge**: Shows count of unread messages
- **Typing Indicator**: Animated dots when tenant is typing
- **Search**: Filter conversations by tenant name
- **Responsive**: Sidebar collapses on mobile, chat area takes full width
- **Auto-scroll**: Scrolls to latest message on send

**Data Flow** (Mock Implementation):
1. Loads dummy conversations and messages from static data
2. On conversation select, updates message view
3. On message send:
   - Adds owner message immediately
   - Shows typing indicator
   - After 2 seconds, adds mock tenant reply
4. Real implementation would integrate with `chatService`

**Mock Data Included**:
- 4 sample conversations with different statuses
- Sample messages for each conversation
- Realistic timestamps and message content

## Integration Points

### Services Used

1. **listingService**: Property listing CRUD operations
   - `list()`, `get()`, `listByOwner()`, `create()`, `update()`, `remove()`
2. **interestService**: Tenant interest/application management
   - `listForOwner()`, `updateStatus()`
3. **userService**: User profile information
   - `getTenantProfile()`
4. **interestService**: Already used for interest management

### Routes

```
/owner                      → OwnerDashboard
/owner/create-listing       → CreateListingPage
/owner/listings             → MyListingsPage
/owner/listings/:id/edit    → EditListingPage (TODO)
/owner/requests             → RequestsPage
/owner/messages             → OwnerMessagesPage
```

### Authentication

All owner routes are protected by `<ProtectedRoute roles={["owner"]}>` in `AppRouter.tsx`.

## UI Components Used

- `Card`, `CardContent`, `CardHeader`, `CardTitle`: Layout containers
- `Button`: Action buttons with variants (default, outline, ghost)
- `Badge`: Status badges and tags
- `Input`, `Textarea`: Form inputs
- `Select`, `SelectTrigger`, `SelectContent`, `SelectItem`: Dropdowns
- `ScrollArea`: Scrollable container (used in chat)
- `LoadingState`: Loading indicator
- Icons from `lucide-react`: Plus, Trash2, Edit, Check, X, MapPin, IndianRupee, etc.

## Styling

- **TailwindCSS**: All styling uses utility classes
- **shadcn/ui**: Pre-built components
- **Responsive Design**: Mobile-first approach with breakpoints:
  - `sm`: 640px
  - `md`: 768px
  - `lg`: 1024px

## State Management

- **React Hooks**: `useState`, `useEffect`, `useRef`
- **Local Component State**: Form data, listings, messages
- **Context**: `useAuth()` for current user
- **Loading States**: Manage async operations and UI feedback

## Error Handling

- **Toast Notifications**: Error and success messages via `sonner`
- **Form Validation**: Required field checks before submission
- **Async Error Catching**: Try-catch blocks with user feedback

## Future Enhancements

1. **EditListingPage**: Edit existing listings
2. **Real Chat Integration**: Connect to backend messaging service
3. **Image Upload**: Support file uploads instead of just URLs
4. **AI Matching**: Integrate real compatibility scoring algorithm
5. **Analytics Dashboard**: Detailed metrics on listing performance
6. **Bulk Operations**: Select and manage multiple listings at once
7. **Scheduled Showings**: Calendar integration for property viewings
8. **Payment Integration**: Rent collection tracking
9. **Tenant Reviews**: Rating and review system
10. **Notifications**: Push notifications for new requests and messages

## Testing

### Manual Testing Checklist

- [ ] Owner can see dashboard with correct statistics
- [ ] Create listing form validates all fields
- [ ] New listings appear in My Listings page
- [ ] Delete listing works with confirmation
- [ ] Mark as filled updates listing status
- [ ] View pending and processed tenant requests
- [ ] Accept/reject tenant requests updates status
- [ ] Chat loads conversations and messages
- [ ] Search conversations filters by name
- [ ] Sending message shows in chat and triggers reply
- [ ] All pages are responsive on mobile/tablet/desktop

## Code Style

- **TypeScript**: Strict mode enabled
- **React**: Functional components with hooks
- **Naming**: Descriptive names for functions and variables
- **Comments**: Minimal, only for complex logic
- **Formatting**: Prettier auto-formatting

## Dependencies

All required dependencies are already installed in the project:
- React Router
- Shadcn/UI
- TailwindCSS
- Lucide Icons
- Sonner (toast notifications)
- Date handling (native Date API)

## Performance Considerations

- **Lazy Loading**: Images loaded with `loading="lazy"`
- **Conditional Rendering**: Components only render when needed
- **Memoization**: Ready for React.memo optimization if needed
- **Scroll Area**: ScrollArea component handles large message lists efficiently

## Security

- **Protected Routes**: All owner pages require authentication
- **User Isolation**: Owners can only see their own listings and interests
- **Input Validation**: Form data validated before submission

## Accessibility

- **Semantic HTML**: Uses semantic form elements
- **ARIA Labels**: Buttons and interactive elements properly labeled
- **Color Contrast**: Follows accessibility guidelines
- **Keyboard Navigation**: All interactive elements keyboard accessible
