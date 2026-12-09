"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  AppIcon,
  Button,
  Card,
  SelectField,
  StatusBanner,
  TextField,
} from "@/components/ui";
import type { BoundaryPolygon } from "./MapBoundary";

const MapBoundary = dynamic(
  () => import("./MapBoundary").then((mod) => mod.MapBoundary),
  {
    ssr: false,
    loading: () => (
      <div className="h-48 rounded-md border border-outline-variant bg-surface-container flex items-center justify-center">
        <span className="font-body text-body-md text-on-surface-variant">
          Loading map...
        </span>
      </div>
    ),
  }
);

export interface FieldSummary {
  id: string;
  name: string;
  crop: string;
  areaValue: number;
  areaUnit: "HECTARE" | "ACRE";
  areaHa: number;
  boundaryGeoJson: BoundaryPolygon | null;
}

interface FarmSetupFormProps {
  latitude: number | null;
  longitude: number | null;
  initialFields: FieldSummary[];
  freePlan: boolean;
}

const crops = ["Paddy", "Tomato", "Mango", "Wheat", "Cotton", "Sugarcane"];

export function FarmSetupForm({
  latitude,
  longitude,
  initialFields,
  freePlan,
}: FarmSetupFormProps) {
  const router = useRouter();
  const [fields, setFields] = useState(initialFields);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [areaValue, setAreaValue] = useState("");
  const [areaUnit, setAreaUnit] = useState<"HECTARE" | "ACRE">("HECTARE");
  const [crop, setCrop] = useState("Tomato");
  const [boundary, setBoundary] = useState<BoundaryPolygon | null>(null);
  const [nameError, setNameError] = useState<string>();
  const [areaError, setAreaError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  function resetForm() {
    setEditingId(null);
    setName("");
    setAreaValue("");
    setAreaUnit("HECTARE");
    setCrop("Tomato");
    setBoundary(null);
    setNameError(undefined);
    setAreaError(undefined);
  }

  function startEdit(field: FieldSummary) {
    setEditingId(field.id);
    setName(field.name);
    setAreaValue(String(field.areaValue));
    setAreaUnit(field.areaUnit);
    setCrop(field.crop);
    setBoundary(field.boundaryGeoJson);
    setFormError(undefined);
  }

  async function saveField(event: FormEvent) {
    event.preventDefault();
    setFormError(undefined);

    let valid = true;
    if (name.trim().length < 2) {
      setNameError("Enter a field name.");
      valid = false;
    } else {
      setNameError(undefined);
    }
    const area = Number(areaValue);
    if (!Number.isFinite(area) || area <= 0) {
      setAreaError("Enter an area greater than zero.");
      valid = false;
    } else {
      setAreaError(undefined);
    }
    if (!valid) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(
        editingId ? `/api/fields/${editingId}` : "/api/fields",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            crop,
            areaValue: area,
            areaUnit,
            boundaryGeoJson: boundary,
          }),
        }
      );
      const data = await response.json().catch(() => ({})) as {
        error?: string;
        field?: {
          id: string;
          name: string;
          crop: string;
          areaValue: number;
          areaUnit: "HECTARE" | "ACRE";
          areaHa: number;
          boundaryGeoJson: BoundaryPolygon | null;
        };
      };
      if (!response.ok) {
        setFormError(data.error ?? "Unable to save the field.");
        return;
      }
      if (data.field) {
        const saved: FieldSummary = {
          ...data.field,
          areaValue: Number(data.field.areaValue),
          areaHa: Number(data.field.areaHa),
        };
        setFields((prev) =>
          editingId
            ? prev.map((field) => (field.id === editingId ? saved : field))
            : [...prev, saved]
        );
      }
      resetForm();
      router.refresh();
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteField(field: FieldSummary) {
    if (!window.confirm(`Delete ${field.name}?`)) return;
    setIsSubmitting(true);
    setFormError(undefined);
    try {
      const response = await fetch(`/api/fields/${field.id}`, { method: "DELETE" });
      const data = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) {
        setFormError(data.error ?? "Unable to delete the field.");
        return;
      }
      setFields((prev) => prev.filter((item) => item.id !== field.id));
      if (editingId === field.id) resetForm();
      router.refresh();
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const atFreeLimit = freePlan && fields.length >= 3;

  return (
    <>
      {formError ? (
        <StatusBanner tone="blocked" title="Field setup error">
          {formError}
        </StatusBanner>
      ) : null}

      <Card variant="outlined" className="flex flex-col gap-gutter-md">
        <form className="flex flex-col gap-gutter-md" onSubmit={saveField} noValidate>
          <h2 className="font-title text-title-md text-on-surface">
            {editingId ? "Edit field" : "Field details"}
          </h2>

          <TextField
            id="field-name"
            label="Field name"
            placeholder="e.g. East Ridge"
            value={name}
            error={nameError}
            onChange={(event) => {
              setName(event.target.value);
              if (nameError) setNameError(undefined);
            }}
          />

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="field-area" className="font-label text-label-md text-on-surface">
              Area
            </label>
            <div className="flex items-center gap-gutter-sm">
              <input
                id="field-area"
                type="number"
                step="0.1"
                min="0.1"
                placeholder="1.2"
                value={areaValue}
                onChange={(event) => {
                  setAreaValue(event.target.value);
                  if (areaError) setAreaError(undefined);
                }}
                className={`min-h-touch-target flex-1 min-w-0 px-gutter-md py-gutter-sm rounded bg-surface text-on-surface border font-body text-body-lg tabular-nums placeholder:text-outline focus:outline-none focus:ring-2 ${
                  areaError
                    ? "border-status-blocked focus:ring-status-blocked"
                    : "border-outline-variant focus:ring-primary"
                }`}
              />
              <div role="radiogroup" aria-label="Area unit" className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded bg-surface-container border border-outline-variant shrink-0">
                {(["HECTARE", "ACRE"] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    role="radio"
                    aria-checked={areaUnit === unit}
                    onClick={() => setAreaUnit(unit)}
                    className={
                      areaUnit === unit
                        ? "min-h-touch-target px-gutter-md rounded bg-tint text-on-tint border border-primary font-label text-label-md"
                        : "min-h-touch-target px-gutter-md rounded bg-surface text-on-surface-variant border border-transparent font-label text-label-md"
                    }
                  >
                    {unit === "HECTARE" ? "Hectare" : "Acre"}
                  </button>
                ))}
              </div>
            </div>
            {areaError ? (
              <p role="alert" className="font-label text-label-sm text-status-blocked">{areaError}</p>
            ) : null}
          </div>

          <SelectField id="field-crop" label="Crop" value={crop} onChange={(event) => setCrop(event.target.value)}>
            {crops.map((option) => <option key={option}>{option}</option>)}
          </SelectField>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface">Map boundary (optional)</span>
              <span className="font-label text-label-sm text-on-surface-variant">
                {boundary ? "Drawn" : "Not drawn"}
              </span>
            </div>
            <MapBoundary
              latitude={latitude}
              longitude={longitude}
              value={boundary}
              onChange={setBoundary}
            />
          </div>

          <div className="flex gap-gutter-sm">
            {editingId ? (
              <Button type="button" variant="secondary-neutral" size="lg" onClick={resetForm} disabled={isSubmitting}>
                <span>Cancel</span>
              </Button>
            ) : null}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting || (!editingId && atFreeLimit)}
            >
              <span>{isSubmitting ? "Saving..." : editingId ? "Save changes" : "Save field"}</span>
            </Button>
          </div>
        </form>
      </Card>

      <section aria-labelledby="added-fields-heading" className="flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 id="added-fields-heading" className="font-headline text-headline-md text-on-background">
            Added fields
          </h2>
          <span className="font-label text-label-md text-on-surface-variant tabular-nums">
            {fields.length} {fields.length === 1 ? "field" : "fields"}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {fields.map((field) => (
            <Card key={field.id} className="p-gutter-md">
              <div className="flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <h3 className="font-title text-title-md text-on-surface truncate">
                    {field.name} · {Number(field.areaHa).toFixed(2)} ha
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {field.crop} · {field.boundaryGeoJson ? "Boundary set" : "No boundary"}
                  </p>
                </div>
                <div className="flex items-center gap-gutter-xs shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${field.name}`}
                    onClick={() => startEdit(field)}
                    className="min-h-touch-target min-w-touch-target rounded bg-surface text-primary border border-outline-variant inline-flex items-center justify-center"
                  >
                    <AppIcon name="edit" size="lg" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${field.name}`}
                    onClick={() => deleteField(field)}
                    className="min-h-touch-target min-w-touch-target rounded bg-surface text-status-blocked border border-outline-variant inline-flex items-center justify-center"
                  >
                    <AppIcon name="delete" size="lg" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {atFreeLimit ? (
        <StatusBanner tone="warning" title="Free plan limit reached">
          You have 3 fields. Upgrade to add another field.
        </StatusBanner>
      ) : null}

      <section className="mt-auto pt-gutter-sm flex flex-col gap-gutter-sm">
        {!editingId ? (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            disabled={atFreeLimit}
            onClick={() => {
              resetForm();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <AppIcon name="add" size="lg" />
            <span>Add another field</span>
          </Button>
        ) : null}
        <Button
          type="button"
          variant="primary"
          size="lg"
          onClick={() => router.push("/dashboard")}
        >
          <span>Go to dashboard</span>
          <AppIcon name="arrow_forward" size="lg" />
        </Button>
      </section>
    </>
  );
}
