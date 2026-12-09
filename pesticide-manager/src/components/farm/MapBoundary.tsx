"use client";

import { useEffect, useMemo, useState } from "react";
import { MapContainer, Polygon, TileLayer, useMapEvents } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";

export interface BoundaryPolygon {
  type: "Polygon";
  coordinates: number[][][];
}

interface MapBoundaryProps {
  latitude?: number | null;
  longitude?: number | null;
  value?: BoundaryPolygon | null;
  onChange: (value: BoundaryPolygon | null) => void;
}

function BoundaryEditor({
  drawing,
  points,
  onAdd,
}: {
  drawing: boolean;
  points: [number, number][];
  onAdd: (point: [number, number]) => void;
}) {
  useMapEvents({
    click(event) {
      if (drawing) onAdd([event.latlng.lat, event.latlng.lng]);
    },
  });
  return points.length >= 3 ? (
    <Polygon positions={points as LatLngExpression[]} />
  ) : null;
}

export function MapBoundary({
  latitude,
  longitude,
  value,
  onChange,
}: MapBoundaryProps) {
  const [drawing, setDrawing] = useState(false);
  const [points, setPoints] = useState<[number, number][]>(
    value?.coordinates?.[0]?.map(([lng, lat]) => [lat, lng]) ?? []
  );

  useEffect(() => {
    setPoints(
      value?.coordinates?.[0]?.map(([lng, lat]) => [lat, lng]) ?? []
    );
  }, [value]);

  const center = useMemo<[number, number]>(
    () => [
      typeof latitude === "number" ? latitude : 19.076,
      typeof longitude === "number" ? longitude : 72.8777,
    ],
    [latitude, longitude]
  );

  function finish() {
    if (points.length < 3) return;
    const closed = [...points, points[0]];
    onChange({
      type: "Polygon",
      coordinates: [closed.map(([lat, lng]) => [lng, lat])],
    });
    setDrawing(false);
  }

  function clear() {
    setPoints([]);
    onChange(null);
    setDrawing(false);
  }

  return (
    <div className="rounded-md border border-outline-variant overflow-hidden">
      <div className="h-48 bg-surface-container">
        <MapContainer
          center={center}
          zoom={13}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <BoundaryEditor
            drawing={drawing}
            points={points}
            onAdd={(point) => setPoints((prev) => [...prev, point])}
          />
        </MapContainer>
      </div>
      <div className="p-gutter-md flex flex-wrap gap-gutter-sm bg-surface">
        <button
          type="button"
          onClick={() => {
            setPoints([]);
            setDrawing(true);
          }}
          className="min-h-touch-target px-gutter-md rounded bg-surface text-primary border border-outline-variant font-label text-label-md"
        >
          {drawing ? "Tap map to add points" : "Draw boundary"}
        </button>
        {drawing && points.length >= 3 ? (
          <button
            type="button"
            onClick={finish}
            className="min-h-touch-target px-gutter-md rounded bg-primary text-on-primary font-label text-label-md"
          >
            Finish boundary
          </button>
        ) : null}
        {points.length > 0 ? (
          <button
            type="button"
            onClick={clear}
            className="min-h-touch-target px-gutter-md rounded bg-surface text-status-blocked border border-outline-variant font-label text-label-md"
          >
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}
