export interface MockWeather {
  updatedAt: string;
  windKmh: number;
  rainChancePct: number;
  temperatureC: number;
  status: "OK" | "WARNING" | "BLOCKED";
  hint: string;
}

export function getMockWeather(latitude?: number | null): MockWeather {
  const seed = Math.abs(Math.round((latitude ?? 19) * 10)) % 5;
  const windKmh = 7 + seed;
  const rainChancePct = (seed * 5) % 30;
  const temperatureC = 24 + (seed % 3);

  let status: MockWeather["status"] = "OK";
  let hint = "Low drift risk. Suitable to spray with a 2 m waterway buffer.";
  if (windKmh >= 15) {
    status = "BLOCKED";
    hint = "Wind exceeds the 15 km/h spray limit. Wait for calmer conditions.";
  } else if (windKmh >= 12 || rainChancePct >= 20) {
    status = "WARNING";
    hint = "Near the wind or rain limit. Check conditions again before spraying.";
  }

  return {
    updatedAt: new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date()),
    windKmh,
    rainChancePct,
    temperatureC,
    status,
    hint,
  };
}
