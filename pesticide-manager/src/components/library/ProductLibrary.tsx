"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppIcon, Card, StatusBadge } from "@/components/ui";

export interface LibraryProduct {
  id: string;
  name: string;
  activeIngredient: string;
  isRestricted: boolean;
  isFavourite: boolean;
  costPerLiterInr: number | null;
  labels: Array<{
    id: string;
    crop: string;
    targetPests: string[];
    phiDays: number;
    reiHours: number;
    recommendedRateMlPerHa: number;
  }>;
}

interface ProductLibraryProps {
  products: LibraryProduct[];
}

export function ProductLibrary({ products }: ProductLibraryProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [cropOnly, setCropOnly] = useState(false);
  const [pestOnly, setPestOnly] = useState(false);
  const [restrictedOnly, setRestrictedOnly] = useState(false);
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [items, setItems] = useState(products);
  const [error, setError] = useState<string>();

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items.filter((product) => {
      const crops = product.labels.map((label) => label.crop).join(" ");
      const pests = product.labels.flatMap((label) => label.targetPests).join(" ");
      const haystack = `${product.name} ${product.activeIngredient} ${crops} ${pests}`.toLowerCase();
      if (query && !haystack.includes(query)) return false;
      if (restrictedOnly && !product.isRestricted) return false;
      if (favouritesOnly && !product.isFavourite) return false;
      if (cropOnly && !crops) return false;
      if (pestOnly && !pests) return false;
      return true;
    });
  }, [items, search, cropOnly, pestOnly, restrictedOnly, favouritesOnly]);

  async function toggleFavourite(product: LibraryProduct) {
    setError(undefined);
    try {
      const response = await fetch(`/api/products/${product.id}/favorite`, { method: "POST" });
      const data = await response.json().catch(() => ({})) as { favourite?: boolean; error?: string };
      if (!response.ok) {
        setError(data.error ?? "Unable to update favourite.");
        return;
      }
      setItems((current) =>
        current.map((item) =>
          item.id === product.id
            ? { ...item, isFavourite: data.favourite ?? !item.isFavourite }
            : item
        )
      );
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    }
  }

  function FilterButton({
    label,
    pressed,
    onClick,
  }: {
    label: string;
    pressed: boolean;
    onClick: () => void;
  }) {
    return (
      <button
        type="button"
        aria-pressed={pressed}
        onClick={onClick}
        className={
          pressed
            ? "min-h-touch-target px-gutter-md py-gutter-xs rounded bg-tint text-on-tint border border-primary font-label text-label-md"
            : "min-h-touch-target px-gutter-md py-gutter-xs rounded bg-surface text-on-surface border border-outline-variant font-label text-label-md"
        }
      >
        {label}
      </button>
    );
  }

  return (
    <>
      {error ? (
        <Card className="border-status-blocked bg-status-blocked-container text-on-status-blocked-container">
          {error}
        </Card>
      ) : null}

      <section aria-label="Search and filters" className="flex flex-col gap-gutter-sm">
        <div className="relative flex items-center">
          <AppIcon name="search" size="lg" className="absolute left-gutter-md text-on-surface-variant pointer-events-none" />
          <label htmlFor="product-search" className="sr-only">Search by product, ingredient, crop or pest</label>
          <input
            id="product-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Product, ingredient, crop, or pest"
            className="min-h-touch-target w-full pl-11 pr-gutter-md py-gutter-sm rounded bg-surface text-on-surface border border-outline-variant font-body text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="flex flex-wrap gap-gutter-sm" role="group" aria-label="Filter products">
          <FilterButton label="Crop" pressed={cropOnly} onClick={() => setCropOnly((value) => !value)} />
          <FilterButton label="Pest" pressed={pestOnly} onClick={() => setPestOnly((value) => !value)} />
          <FilterButton label="Restricted use" pressed={restrictedOnly} onClick={() => setRestrictedOnly((value) => !value)} />
          <FilterButton label="Favourites" pressed={favouritesOnly} onClick={() => setFavouritesOnly((value) => !value)} />
        </div>
      </section>

      <section aria-labelledby="products-heading" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 id="products-heading" className="font-headline text-headline-md text-on-background">Registered products</h2>
          <span className="font-label text-label-md text-on-surface-variant tabular-nums">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {filtered.map((product) => {
            const cropNames = Array.from(new Set(product.labels.map((label) => label.crop))).join(", ");
            const pests = Array.from(new Set(product.labels.flatMap((label) => label.targetPests))).join(", ");
            const label = product.labels[0];
            return (
              <Card key={product.id} className="flex flex-col gap-gutter-sm">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <Link
                        href={`/plan/product/${product.id}`}
                        className="font-title text-title-md text-on-surface hover:underline"
                      >
                        {product.name}
                      </Link>
                      {product.isRestricted ? <StatusBadge status="warning" label="Restricted" size="sm" /> : null}
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {product.activeIngredient} · {cropNames || "Crop information unavailable"}
                    </p>
                    <p className="font-label text-label-sm text-status-warning">Sample data — not for real-world use</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`${product.isFavourite ? "Remove" : "Add"} ${product.name} ${product.isFavourite ? "from" : "to"} favourites`}
                    aria-pressed={product.isFavourite}
                    onClick={() => toggleFavourite(product)}
                    className={
                      product.isFavourite
                        ? "min-h-touch-target min-w-touch-target rounded text-primary inline-flex items-center justify-center shrink-0"
                        : "min-h-touch-target min-w-touch-target rounded text-on-surface-variant inline-flex items-center justify-center shrink-0"
                    }
                  >
                    <AppIcon name="star" size="lg" filled={product.isFavourite} />
                  </button>
                </div>

                <p className="font-body text-body-md text-on-surface">
                  Targets: {pests || "See label documentation"}
                </p>

                {label ? (
                  <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant font-label text-label-sm text-on-surface-variant tabular-nums">
                    <span>PHI: {label.phiDays} days · REI: {label.reiHours}h</span>
                    <span>
                      {Number(label.recommendedRateMlPerHa).toFixed(0)} mL/ha ·
                      {" "}Rs {Number(product.costPerLiterInr ?? 0).toFixed(0)}/L
                    </span>
                  </div>
                ) : null}
              </Card>
            );
          })}

          {filtered.length === 0 ? (
            <Card>
              <p className="font-body text-body-md text-on-surface-variant">
                No sample products match these filters.
              </p>
            </Card>
          ) : null}
        </div>
      </section>
    </>
  );
}
