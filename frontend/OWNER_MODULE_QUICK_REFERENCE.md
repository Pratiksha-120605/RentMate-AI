# Owner Module - Quick Reference Guide

## 🎯 Quick Start for Developers

### Module Structure
```
src/app/pages/owner/
├── OwnerDashboard.tsx        - Main dashboard
├── CreateListingPage.tsx     - Create new listings
├── MyListingsPage.tsx        - Manage listings
├── RequestsPage.tsx          - Manage tenant requests
├── OwnerMessagesPage.tsx     - Chat interface
└── README.md                 - Full documentation
```

### Routes Quick Reference
| Route | Component | Purpose |
|-------|-----------|---------|
| `/owner` | OwnerDashboard | Overview & stats |
| `/owner/create-listing` | CreateListingPage | Create new listing |
| `/owner/listings` | MyListingsPage | Manage all listings |
| `/owner/requests` | RequestsPage | Manage applications |
| `/owner/messages` | OwnerMessagesPage | Chat with tenants |

## 📚 Common Patterns

### Fetching Data
```typescript
import { useAuth } from "@/app/context/AuthContext";
import { listingService } from "@/app/services/listingService";
import { useState, useEffect } from "react";

const { user } = useAuth();
const [listings, setListings] = useState<Listing[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  if (!user) return;
  listingService.listByOwner(user.id).then(data => {
    setListings(data);
    setLoading(false);
  });
}, [user]);
```

### Form Handling
```typescript
const [form, setForm] = useState({ title: "", rent: "" });
const set = <K extends keyof typeof form>(k: K, v: typeof form[K]) =>
  setForm(f => ({ ...f, [k]: v }));

// Usage:
<Input value={form.title} onChange={e => set("title", e.target.value)} />
```

### Toast Notifications
```typescript
import { toast } from "sonner";

try {
  await listingService.create(data);
  toast.success("Listing created!");
} catch (err) {
  toast.error("Failed to create listing");
}
```

### Responsive Layout
```typescript
// Use grid classes for responsive layouts
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
  {items.map(item => <Card key={item.id}>{item.title}</Card>)}
</div>
```

## 🔧 Common Tasks

### Add a New Feature to OwnerDashboard
1. Add state: `const [data, setData] = useState(null)`
2. Add useEffect to fetch: `useEffect(() => { loadData() }, [user])`
3. Add JSX section in return statement
4. Style with TailwindCSS classes

### Update Listing Status
```typescript
const updated = await listingService.update(id, { status: "filled" });
if (updated) {
  setListings(listings.map(l => l.id === id ? updated : l));
  toast.success("Listing updated");
}
```

### Handle Delete with Confirmation
```typescript
if (!confirm("Are you sure?")) return;
try {
  await listingService.remove(id);
  setListings(listings.filter(l => l.id !== id));
  toast.success("Deleted");
} catch (err) {
  toast.error("Failed to delete");
}
```

## 🎨 UI Components Cheat Sheet

### Cards
```typescript
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content</CardContent>
</Card>
```

### Buttons
```typescript
import { Button } from "@/components/ui/button";

<Button>Default</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button size="sm">Small</Button>
<Button disabled>Disabled</Button>
```

### Badges
```typescript
import { Badge } from "@/components/ui/badge";

<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Destructive</Badge>
```

### Forms
```typescript
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

<div className="space-y-1.5">
  <Label>Field Label</Label>
  <Input type="text" placeholder="..." />
</div>

<Select value={value} onValueChange={setValue}>
  <SelectTrigger><SelectValue /></SelectTrigger>
  <SelectContent>
    <SelectItem value="opt1">Option 1</SelectItem>
    <SelectItem value="opt2">Option 2</SelectItem>
  </SelectContent>
</Select>
```

### Icons
```typescript
import { Plus, Trash2, Edit, Check, X, Home, MapPin, Calendar } from "lucide-react";

<Button><Plus className="h-4 w-4" /></Button>
```

## 📊 Data Types

### Listing
```typescript
interface Listing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  title: string;
  description: string;
  location: string;
  rent: number;
  roomType: RoomType;
  furnishing: Furnishing;
  availableFrom: string;
  imageUrl: string;
  status: "active" | "filled";
  createdAt: string;
}
```

### Interest
```typescript
interface Interest {
  id: string;
  listingId: string;
  tenantId: string;
  ownerId: string;
  status: InterestStatus; // "pending" | "accepted" | "rejected"
  createdAt: string;
  message?: string;
}
```

### TenantProfile
```typescript
interface TenantProfile {
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  preferredLocation: string;
  minBudget: number;
  maxBudget: number;
  moveInDate: string;
  roomPreference: RoomType;
}
```

## 🧪 Testing Tips

### Test Listing Creation
1. Go to `/owner/create-listing`
2. Fill form with test data
3. Should redirect to `/owner/listings`
4. New listing should appear at top

### Test Request Management
1. Go to `/owner/requests`
2. Find pending request
3. Click Accept/Reject
4. Should move to processed section

### Test Chat
1. Go to `/owner/messages`
2. Click conversation
3. Type message and send
4. Should see reply after 2 seconds

## 🐛 Debugging

### Check Service Calls
```typescript
// Add logging in useEffect
useEffect(() => {
  if (!user) return;
  console.log("Fetching listings for user:", user.id);
  listingService.listByOwner(user.id).then(data => {
    console.log("Listings loaded:", data);
    setListings(data);
  });
}, [user]);
```

### Check State Updates
```typescript
// Use React DevTools to inspect state
// or add console logs:
console.log("Form state:", form);
console.log("Listings state:", listings);
```

### Check Routes
```typescript
// Verify routes in src/app/router/AppRouter.tsx
// Should have:
<Route path="/owner" element={<OwnerDashboard />} />
<Route path="/owner/create-listing" element={<CreateListingPage />} />
// etc.
```

## 💡 Pro Tips

1. **Reuse StatCard component** for new dashboard metrics
2. **Use Field wrapper** for consistent form styling
3. **Always validate forms** before calling services
4. **Show loading states** during async operations
5. **Use toast notifications** for user feedback
6. **Keep components focused** - one responsibility each
7. **Extract repeated JSX** into reusable components
8. **Use descriptive variable names** for clarity
9. **Add PropTypes/TypeScript types** for all components
10. **Test on mobile** - use responsive design

## 🚀 Performance

- Images use `loading="lazy"` for lazy loading
- Use `React.memo()` for expensive components
- Debounce search inputs for performance
- Avoid unnecessary re-renders with proper dependencies

## 📝 Code Style

- Use arrow functions for components
- Use const for variables (not let)
- Use template literals for strings: `${variable}`
- Use destructuring: `const { user } = useAuth()`
- Keep lines under 100 characters where possible
- Add comments only for complex logic

## 🔗 Related Files

- Routes: `src/app/router/AppRouter.tsx`
- Sidebar: `src/app/components/ui-shell/AppSidebar.tsx`
- Services: `src/app/services/*.ts`
- Types: `src/app/types/index.ts`
- Context: `src/app/context/AuthContext.tsx`

## 📖 Documentation

- Full docs: `src/app/pages/owner/README.md`
- Project README: `OWNER_MODULE_SUMMARY.md`

---

**Last Updated**: 2026-07-10
**Status**: ✅ Production Ready
