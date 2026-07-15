import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { ListingFilters } from "@/app/services/listingService";

export function RoomFilters({
  value,
  onChange,
  onReset,
}: {
  value: ListingFilters;
  onChange: (v: ListingFilters) => void;
  onReset: () => void;
}) {
  const set = <K extends keyof ListingFilters>(k: K, v: ListingFilters[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="grid gap-4 rounded-xl border bg-card p-4 md:grid-cols-3 lg:grid-cols-6">
      <div className="space-y-1.5">
        <Label>Location</Label>
        <Input
          placeholder="e.g. Pune"
          value={value.location ?? ""}
          onChange={(e) => set("location", e.target.value)}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Min rent</Label>
        <Input
          type="number"
          placeholder="0"
          value={value.minRent ?? ""}
          onChange={(e) => set("minRent", e.target.value ? Number(e.target.value) : undefined)}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Max rent</Label>
        <Input
          type="number"
          placeholder="50000"
          value={value.maxRent ?? ""}
          onChange={(e) => set("maxRent", e.target.value ? Number(e.target.value) : undefined)}
        />
      </div>
      <div className="space-y-1.5">
        <Label>Room type</Label>
        <Select
          value={value.roomType ?? "any"}
          onValueChange={(v) => set("roomType", v as ListingFilters["roomType"])}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="single">Single</SelectItem>
            <SelectItem value="shared">Shared</SelectItem>
            <SelectItem value="studio">Studio</SelectItem>
            <SelectItem value="1bhk">1 BHK</SelectItem>
            <SelectItem value="2bhk">2 BHK</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Furnishing</Label>
        <Select
          value={value.furnishing ?? "any"}
          onValueChange={(v) => set("furnishing", v as ListingFilters["furnishing"])}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any</SelectItem>
            <SelectItem value="furnished">Furnished</SelectItem>
            <SelectItem value="semi-furnished">Semi-furnished</SelectItem>
            <SelectItem value="unfurnished">Unfurnished</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label>Available from</Label>
        <div className="flex gap-2">
          <Input
            type="date"
            value={value.availableFrom ?? ""}
            onChange={(e) => set("availableFrom", e.target.value || undefined)}
          />
          <Button type="button" variant="outline" onClick={onReset}>Reset</Button>
        </div>
      </div>
    </div>
  );
}
