"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AppIcon, Button, Card, SelectField, StatusBanner } from "@/components/ui";

interface FieldOption {
  id: string;
  name: string;
  crop: string;
  areaHa: number;
}

interface ProductOption {
  id: string;
  name: string;
  activeIngredient: string;
  labels: Array<{
    id: string;
    crop: string;
    targetPests: string[];
    minRateMlPerHa: number;
    maxRateMlPerHa: number;
    recommendedRateMlPerHa: number;
    waterVolumeLPerHa: number;
  }>;
}

interface SprayPlannerFormProps {
  farmId: string;
  fields: FieldOption[];
  products: ProductOption[];
  prefill: {
    productId?: string;
    labelId?: string;
    crop?: string;
    targetPest?: string;
    rate?: string;
  };
}

const HECTARES_PER_ACRE = 0.404686;
const LITRES_PER_GALLON = 3.78541;
const ML_PER_FLOZ = 29.5735;

export function SprayPlannerForm({
  farmId,
  fields,
  products,
  prefill,
}: SprayPlannerFormProps) {
  const router = useRouter();
  const [unitSystem, setUnitSystem] = useState<"METRIC" | "IMPERIAL">("METRIC");
  const initialField = fields.find((field) =>
    prefill.crop ? field.crop === prefill.crop : true
  ) ?? fields[0];
  const initialProduct =
    products.find((product) => product.id === prefill.productId) ?? products[0];
  const initialLabel =
    initialProduct?.labels.find((label) => label.id === prefill.labelId) ??
    initialProduct?.labels.find((label) => label.crop === (prefill.crop || initialField?.crop)) ??
    initialProduct?.labels[0];

  const [fieldId, setFieldId] = useState(initialField?.id ?? "");
  const [productId, setProductId] = useState(initialProduct?.id ?? "");
  const [labelId, setLabelId] = useState(initialLabel?.id ?? "");
  const [crop, setCrop] = useState(initialField?.crop ?? prefill.crop ?? "");
  const [targetPest, setTargetPest] = useState(
    prefill.targetPest ?? initialLabel?.targetPests[0] ?? ""
  );
  const [areaHa, setAreaHa] = useState(
    initialField ? String(initialField.areaHa) : ""
  );
  const [tankSizeL, setTankSizeL] = useState("200");
  const [rateMlPerHa, setRateMlPerHa] = useState(
    prefill.rate ?? String(initialLabel?.recommendedRateMlPerHa ?? "")
  );
  const [waterVolLPerHa, setWaterVolLPerHa] = useState(
    String(initialLabel?.waterVolumeLPerHa ?? 200)
  );
  const [sprayDate, setSprayDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [harvestDate, setHarvestDate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const product = products.find((item) => item.id === productId);
  const label = product?.labels.find((item) => item.id === labelId);

  const selectedField = fields.find((field) => field.id === fieldId);

  const displayedArea = unitSystem === "METRIC"
    ? areaHa
    : String(areaHa ? (Number(areaHa) / HECTARES_PER_ACRE).toFixed(2) : "");
  const displayedTank = unitSystem === "METRIC"
    ? tankSizeL
    : String(tankSizeL ? (Number(tankSizeL) / LITRES_PER_GALLON).toFixed(2) : "");
  const displayedRate = unitSystem === "METRIC"
    ? rateMlPerHa
    : String(rateMlPerHa
        ? (Number(rateMlPerHa) * HECTARES_PER_ACRE / ML_PER_FLOZ).toFixed(2)
        : "");
  const displayedWater = unitSystem === "METRIC"
    ? waterVolLPerHa
    : String(waterVolLPerHa
        ? (Number(waterVolLPerHa) * HECTARES_PER_ACRE / LITRES_PER_GALLON).toFixed(2)
        : "");

  const canonicalArea = unitSystem === "METRIC"
    ? Number(areaHa)
    : Number(displayedArea) * HECTARES_PER_ACRE;
  const canonicalTank = unitSystem === "METRIC"
    ? Number(tankSizeL)
    : Number(displayedTank) * LITRES_PER_GALLON;
  const canonicalRate = unitSystem === "METRIC"
    ? Number(rateMlPerHa)
    : Number(displayedRate) * ML_PER_FLOZ / HECTARES_PER_ACRE;
  const canonicalWater = unitSystem === "METRIC"
    ? Number(waterVolLPerHa)
    : Number(displayedWater) * LITRES_PER_GALLON / HECTARES_PER_ACRE;

  function setUnit(next: "METRIC" | "IMPERIAL") {
    setUnitSystem(next);
  }

  function handleFieldChange(nextId: string) {
    setFieldId(nextId);
    const nextField = fields.find((field) => field.id === nextId);
    if (nextField) {
      setCrop(nextField.crop);
      setAreaHa(String(nextField.areaHa));
      const matchingLabel = product?.labels.find((item) => item.crop === nextField.crop);
      if (matchingLabel) {
        setLabelId(matchingLabel.id);
        setRateMlPerHa(String(matchingLabel.recommendedRateMlPerHa));
        setWaterVolLPerHa(String(matchingLabel.waterVolumeLPerHa));
        setTargetPest(matchingLabel.targetPests[0] ?? "");
      }
    }
  }

  function handleProductChange(nextId: string) {
    setProductId(nextId);
    const nextProduct = products.find((item) => item.id === nextId);
    const matchingLabel =
      nextProduct?.labels.find((item) => item.crop === crop) ?? nextProduct?.labels[0];
    if (matchingLabel) {
      setLabelId(matchingLabel.id);
      setCrop(matchingLabel.crop);
      setRateMlPerHa(String(matchingLabel.recommendedRateMlPerHa));
      setWaterVolLPerHa(String(matchingLabel.waterVolumeLPerHa));
      setTargetPest(matchingLabel.targetPests[0] ?? "");
    }
  }

  function handleLabelChange(nextId: string) {
    setLabelId(nextId);
    const matchingLabel = product?.labels.find((item) => item.id === nextId);
    if (matchingLabel) {
      setCrop(matchingLabel.crop);
      setRateMlPerHa(String(matchingLabel.recommendedRateMlPerHa));
      setWaterVolLPerHa(String(matchingLabel.waterVolumeLPerHa));
      setTargetPest(matchingLabel.targetPests[0] ?? "");
    }
  }

  const rangeWarning = useMemo(() => {
    if (!label || !canonicalRate) return null;
    if (canonicalRate < label.minRateMlPerHa || canonicalRate > label.maxRateMlPerHa) {
      return `Outside the ${label.minRateMlPerHa}–${label.maxRateMlPerHa} mL/ha legal label range for ${crop}.`;
    }
    return null;
  }, [label, canonicalRate, crop]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(undefined);

    const nextErrors: Record<string, string> = {};
    if (!fieldId) nextErrors.field = "Select a field.";
    if (!productId) nextErrors.product = "Select a product.";
    if (!crop) nextErrors.crop = "Select a crop.";
    if (!targetPest) nextErrors.pest = "Enter or select a target pest.";
    if (!Number.isFinite(canonicalArea) || canonicalArea <= 0) nextErrors.area = "Enter a valid area.";
    if (!Number.isFinite(canonicalTank) || canonicalTank <= 0) nextErrors.tank = "Enter a valid tank size.";
    if (!Number.isFinite(canonicalRate) || canonicalRate <= 0) nextErrors.rate = "Enter a valid product rate.";
    if (!Number.isFinite(canonicalWater) || canonicalWater <= 0) nextErrors.water = "Enter a valid water volume.";
    if (!sprayDate) nextErrors.sprayDate = "Select a spray date.";
    if (harvestDate && harvestDate < sprayDate) nextErrors.harvestDate = "Harvest date must be on or after spray date.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fieldId,
          farmId,
          productId,
          labelId,
          crop,
          targetPest,
          areaHa: canonicalArea,
          tankSizeL: canonicalTank,
          rateMlPerHa: canonicalRate,
          waterVolLPerHa: canonicalWater,
          sprayDate,
          harvestDate: harvestDate || null,
          unitSystem,
        }),
      });
      const data = await response.json().catch(() => ({})) as { error?: string; planId?: string };
      if (!response.ok) {
        setFormError(data.error ?? "Unable to calculate and save the plan.");
        return;
      }
      router.push(`/plan/result/${data.planId}`);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex flex-col gap-gutter-lg" onSubmit={handleSubmit} noValidate>
      {formError ? <StatusBanner tone="blocked" title="Plan error">{formError}</StatusBanner> : null}

      <div className="flex items-center justify-between gap-gutter-md">
        <span className="font-label text-label-md text-on-surface">Units</span>
        <div role="radiogroup" aria-label="Measurement units" className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded bg-surface-container border border-outline-variant">
          {(["METRIC", "IMPERIAL"] as const).map((unit) => (
            <button
              key={unit}
              type="button"
              role="radio"
              aria-checked={unitSystem === unit}
              onClick={() => setUnit(unit)}
              className={
                unitSystem === unit
                  ? "min-h-touch-target px-gutter-md rounded bg-tint text-on-tint border border-primary font-label text-label-md"
                  : "min-h-touch-target px-gutter-md rounded bg-surface text-on-surface-variant border border-transparent font-label text-label-md"
              }
            >
              {unit === "METRIC" ? "Metric" : "Imperial"}
            </button>
          ))}
        </div>
      </div>

      <Card className="flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-md text-on-surface">Target &amp; product</h2>
        <SelectField id="plan-field" label="Field" value={fieldId} onChange={(event) => handleFieldChange(event.target.value)}>
          {fields.map((field) => (
            <option key={field.id} value={field.id}>
              {field.name} ({Number(field.areaHa).toFixed(1)} ha)
            </option>
          ))}
        </SelectField>
        {errors.field ? <p role="alert" className="font-label text-label-sm text-status-blocked">{errors.field}</p> : null}

        <div className="grid grid-cols-2 gap-gutter-md">
          <SelectField id="plan-crop" label="Crop" value={crop} onChange={(event) => setCrop(event.target.value)}>
            {selectedField ? <option value={selectedField.crop}>{selectedField.crop}</option> : null}
          </SelectField>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="plan-pest" className="font-label text-label-md text-on-surface">Pest</label>
            {label ? (
              <select
                id="plan-pest"
                value={targetPest}
                onChange={(event) => setTargetPest(event.target.value)}
                className="min-h-touch-target w-full px-gutter-md py-gutter-sm rounded bg-surface border border-outline-variant font-body text-body-md"
              >
                {label.targetPests.map((pest) => <option key={pest}>{pest}</option>)}
              </select>
            ) : (
              <input
                id="plan-pest"
                value={targetPest}
                onChange={(event) => setTargetPest(event.target.value)}
                className="min-h-touch-target w-full px-gutter-md py-gutter-sm rounded bg-surface border border-outline-variant"
              />
            )}
            {errors.pest ? <p role="alert" className="font-label text-label-sm text-status-blocked">{errors.pest}</p> : null}
          </div>
        </div>

        <SelectField id="plan-product" label="Product" value={productId} onChange={(event) => handleProductChange(event.target.value)}>
          {products.map((item) => (
            <option key={item.id} value={item.id}>{item.name} ({item.activeIngredient})</option>
          ))}
        </SelectField>
        {errors.product ? <p role="alert" className="font-label text-label-sm text-status-blocked">{errors.product}</p> : null}

        {product && product.labels.length > 1 ? (
          <SelectField id="plan-label" label="Crop label" value={labelId} onChange={(event) => handleLabelChange(event.target.value)}>
            {product.labels.map((item) => <option key={item.id} value={item.id}>{item.crop}</option>)}
          </SelectField>
        ) : null}
      </Card>

      <Card className="flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-md text-on-surface">Dosage &amp; tank</h2>
        <div className="grid grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="plan-area" className="font-label text-label-md">Area ({unitSystem === "METRIC" ? "ha" : "ac"})</label>
            <input id="plan-area" type="number" step="0.1" value={unitSystem === "METRIC" ? areaHa : displayedArea}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (unitSystem === "METRIC") setAreaHa(event.target.value);
                else setAreaHa(value ? String(value * HECTARES_PER_ACRE) : "");
              }}
              className="min-h-touch-target w-full px-gutter-md rounded bg-surface border border-outline-variant font-body text-body-lg tabular-nums" />
            {errors.area ? <p role="alert" className="font-label text-label-sm text-status-blocked">{errors.area}</p> : null}
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="plan-tank" className="font-label text-label-md">Tank size ({unitSystem === "METRIC" ? "L" : "gal"})</label>
            <input id="plan-tank" type="number" step="1" value={unitSystem === "METRIC" ? tankSizeL : displayedTank}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (unitSystem === "METRIC") setTankSizeL(event.target.value);
                else setTankSizeL(value ? String(value * LITRES_PER_GALLON) : "");
              }}
              className="min-h-touch-target w-full px-gutter-md rounded bg-surface border border-outline-variant font-body text-body-lg tabular-nums" />
            {errors.tank ? <p role="alert" className="font-label text-label-sm text-status-blocked">{errors.tank}</p> : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="plan-rate" className="font-label text-label-md">Product rate ({unitSystem === "METRIC" ? "mL/ha" : "fl oz/ac"})</label>
            <input id="plan-rate" type="number" step="0.1" value={unitSystem === "METRIC" ? rateMlPerHa : displayedRate}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (unitSystem === "METRIC") setRateMlPerHa(event.target.value);
                else setRateMlPerHa(value ? String(value * ML_PER_FLOZ / HECTARES_PER_ACRE) : "");
              }}
              className="min-h-touch-target w-full px-gutter-md rounded bg-surface border border-outline-variant font-body text-body-lg tabular-nums" />
            {errors.rate ? <p role="alert" className="font-label text-label-sm text-status-blocked">{errors.rate}</p> : null}
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="plan-water" className="font-label text-label-md">Water vol ({unitSystem === "METRIC" ? "L/ha" : "gal/ac"})</label>
            <input id="plan-water" type="number" step="1" value={unitSystem === "METRIC" ? waterVolLPerHa : displayedWater}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (unitSystem === "METRIC") setWaterVolLPerHa(event.target.value);
                else setWaterVolLPerHa(value ? String(value * LITRES_PER_GALLON / HECTARES_PER_ACRE) : "");
              }}
              className="min-h-touch-target w-full px-gutter-md rounded bg-surface border border-outline-variant font-body text-body-lg tabular-nums" />
            {errors.water ? <p role="alert" className="font-label text-label-sm text-status-blocked">{errors.water}</p> : null}
          </div>
        </div>

        {label ? (
          <div className="flex flex-col gap-gutter-sm">
            <p className="font-label text-label-sm text-on-surface-variant tabular-nums">
              Allowed label range: {label.minRateMlPerHa}–{label.maxRateMlPerHa} mL/ha
            </p>
            {rangeWarning ? (
              <StatusBanner tone="warning" title="Warning: Rate outside label range">
                {rangeWarning}
              </StatusBanner>
            ) : null}
          </div>
        ) : null}
      </Card>

      <Card className="flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-md text-on-surface">Schedule</h2>
        <div className="grid grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="plan-spray-date" className="font-label text-label-md">Spray date</label>
            <input id="plan-spray-date" type="date" value={sprayDate} onChange={(event) => setSprayDate(event.target.value)}
              className="min-h-touch-target w-full px-gutter-sm rounded bg-surface border border-outline-variant font-body text-body-md tabular-nums" />
            {errors.sprayDate ? <p role="alert" className="font-label text-label-sm text-status-blocked">{errors.sprayDate}</p> : null}
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="plan-harvest-date" className="font-label text-label-md">Harvest date</label>
            <input id="plan-harvest-date" type="date" value={harvestDate} onChange={(event) => setHarvestDate(event.target.value)}
              className="min-h-touch-target w-full px-gutter-sm rounded bg-surface border border-outline-variant font-body text-body-md tabular-nums" />
            {errors.harvestDate ? <p role="alert" className="font-label text-label-sm text-status-blocked">{errors.harvestDate}</p> : null}
          </div>
        </div>
      </Card>

      <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
        <AppIcon name="calculate" size="lg" />
        <span>{isSubmitting ? "Calculating..." : "Calculate and check"}</span>
      </Button>
    </form>
  );
}
