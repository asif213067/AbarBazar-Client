import { ListingForm } from "@/components/dashboard/seller/ListingForm";

export default function AddListingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-foreground">
          Add New Listing
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a new pre-owned product listing for admin review.
        </p>
      </div>
      <ListingForm mode="create" />
    </div>
  );
}
