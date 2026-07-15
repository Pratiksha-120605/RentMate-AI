import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/app/context/AuthContext";
import { userService } from "@/app/services/userService";
import type { RoomType, TenantProfile } from "@/app/types";
import { LoadingState } from "@/app/components/common/LoadingState";

export function TenantProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<TenantProfile | null>(null);

  useEffect(() => {
    if (!user) return;
    userService.getTenantProfile(user.id).then((p) => {
      setForm(
        p ?? {
          userId: user.id,
          fullName: user.name,
          email: user.email,
          phone: user.phone ?? "",
          preferredLocation: "Pune",
          minBudget: 10000,
          maxBudget: 15000,
          moveInDate: new Date().toISOString().slice(0, 10),
          roomPreference: "single",
        },
      );
      setLoading(false);
    });
  }, [user]);

  if (loading || !form) return <LoadingState />;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (form.minBudget > form.maxBudget) {
      toast.error("Min budget cannot exceed max budget.");
      return;
    }
    setSaving(true);
    try {
      await userService.saveTenantProfile(form);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  const set = <K extends keyof TenantProfile>(k: K, v: TenantProfile[K]) =>
    setForm((f) => (f ? { ...f, [k]: v } : f));

  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>Tenant profile</CardTitle>
          <p className="text-sm text-muted-foreground">
            Used to compute your AI compatibility score for every listing.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
            <Field label="Full name">
              <Input value={form.fullName} onChange={(e) => set("fullName", e.target.value)} required />
            </Field>
            <Field label="Email">
              <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
            </Field>
            <Field label="Phone">
              <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} required />
            </Field>
            <Field label="Preferred location">
              <Input value={form.preferredLocation} onChange={(e) => set("preferredLocation", e.target.value)} required />
            </Field>
            <Field label="Minimum budget (₹)">
              <Input type="number" value={form.minBudget} onChange={(e) => set("minBudget", Number(e.target.value))} required />
            </Field>
            <Field label="Maximum budget (₹)">
              <Input type="number" value={form.maxBudget} onChange={(e) => set("maxBudget", Number(e.target.value))} required />
            </Field>
            <Field label="Preferred move-in date">
              <Input type="date" value={form.moveInDate} onChange={(e) => set("moveInDate", e.target.value)} required />
            </Field>
            <Field label="Room preference">
              <Select value={form.roomPreference} onValueChange={(v) => set("roomPreference", v as RoomType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single</SelectItem>
                  <SelectItem value="shared">Shared</SelectItem>
                  <SelectItem value="studio">Studio</SelectItem>
                  <SelectItem value="1bhk">1 BHK</SelectItem>
                  <SelectItem value="2bhk">2 BHK</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <div className="md:col-span-2">
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save profile"}</Button>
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
