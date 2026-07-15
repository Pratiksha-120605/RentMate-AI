import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/app/context/AuthContext";
import { listingService } from "@/app/services/listingService";
import type { RoomType, Furnishing } from "@/app/types";
import { Upload, Loader2 } from "lucide-react";

export function CreateListingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    rent: "",
    availableFrom: new Date().toISOString().slice(0, 10),
    roomType: "single" as RoomType,
    furnishing: "furnished" as Furnishing,
    imageUrl:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.location.trim() ||
      !form.rent
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSaving(true);
    try {
      await listingService.create({
        ownerId: user.id,
        ownerName: user.name,
        ownerPhone: user.phone || "",
        title: form.title,
        description: form.description,
        location: form.location,
        rent: Number(form.rent),
        availableFrom: form.availableFrom,
        roomType: form.roomType,
        furnishing: form.furnishing,
        imageUrl: form.imageUrl,
      });
      toast.success("Listing created successfully");
      navigate("/owner/listings");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create listing");
    } finally {
      setSaving(false);
    }
  }

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>Create a new listing</CardTitle>
          <p className="text-sm text-muted-foreground">
            Add your room details to attract qualified tenants.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Room title *">
                <Input
                  placeholder="e.g., Sunny single room in Koregaon Park"
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  required
                />
              </Field>
              <Field label="Location *">
                <Input
                  placeholder="e.g., Pune, Koregaon Park"
                  value={form.location}
                  onChange={(e) => set("location", e.target.value)}
                  required
                />
              </Field>
            </div>

            <Field label="Description *">
              <Textarea
                placeholder="Describe your room, amenities, and house rules..."
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={5}
                required
              />
            </Field>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Monthly rent (₹) *">
                <Input
                  type="number"
                  placeholder="13500"
                  value={form.rent}
                  onChange={(e) => set("rent", e.target.value)}
                  required
                />
              </Field>
              <Field label="Available from *">
                <Input
                  type="date"
                  value={form.availableFrom}
                  onChange={(e) => set("availableFrom", e.target.value)}
                  required
                />
              </Field>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Room type *">
                <Select value={form.roomType} onValueChange={(v) => set("roomType", v as RoomType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="shared">Shared</SelectItem>
                    <SelectItem value="studio">Studio</SelectItem>
                    <SelectItem value="1bhk">1 BHK</SelectItem>
                    <SelectItem value="2bhk">2 BHK</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Furnishing status *">
                <Select value={form.furnishing} onValueChange={(v) => set("furnishing", v as Furnishing)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="furnished">Furnished</SelectItem>
                    <SelectItem value="semi-furnished">Semi-furnished</SelectItem>
                    <SelectItem value="unfurnished">Unfurnished</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field label="Photo URL">
              <div className="space-y-3">
                <Input
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={form.imageUrl}
                  onChange={(e) => set("imageUrl", e.target.value)}
                />
                {form.imageUrl && (
                  <div className="relative aspect-video overflow-hidden rounded-lg bg-muted">
                    <img
                      src={form.imageUrl}
                      alt="Preview"
                      className="h-full w-full object-cover"
                      onError={() => set("imageUrl", "")}
                    />
                  </div>
                )}
                <div className="flex items-center gap-2 rounded-lg border-2 border-dashed p-4 text-center">
                  <Upload className="h-5 w-5 text-muted-foreground" />
                  <div className="text-sm text-muted-foreground">
                    <p className="font-medium">Tip: Use image URL from Unsplash or similar</p>
                    <p className="text-xs">Photos help attract more interest from tenants</p>
                  </div>
                </div>
              </div>
            </Field>

            <div className="flex gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create listing"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/owner/listings")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
