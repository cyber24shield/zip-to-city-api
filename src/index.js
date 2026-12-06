const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "public, max-age=3600",
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  });
}

function isValidUSZip(zip) {
  return /^\\d{5}(?:-\\d{4})?$/.test(zip);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method !== "GET") {
      return json({
        success: false,
        error: "method_not_allowed",
        message: "Only GET requests are supported.",
      }, 405, { allow: "GET" });
    }

    if (url.pathname === "/health") {
      return json({
        success: true,
        service: "ZIP Code to City and State API",
        status: "healthy",
        version: "1.0.0",
      });
    }

    if (url.pathname !== "/zip-to-city") {
      return json({
        success: false,
        error: "not_found",
        message: "Endpoint not found. Try GET /zip-to-city?zip=89102",
      }, 404);
    }

    const zip = (url.searchParams.get("zip") || "").trim();

    if (!zip) {
      return json({
        success: false,
        error: "missing_zip",
        message: "The required query parameter 'zip' is missing.",
        example: "/zip-to-city?zip=89102",
      }, 400);
    }

    if (!isValidUSZip(zip)) {
      return json({
        success: false,
        error: "invalid_zip",
        message: "ZIP code must be 5 digits or ZIP+4 (12345 or 12345-6789).",
      }, 400);
    }

    const baseZip = zip.slice(0, 5);

    try {
      const upstream = await fetch(
        `https://api.zippopotam.us/us/${encodeURIComponent(baseZip)}`,
        {
          headers: { accept: "application/json" },
          signal: AbortSignal.timeout(8000),
        }
      );

      if (upstream.status === 404) {
        return json({
          success: false,
          error: "zip_not_found",
          message: `No location was found for ZIP code ${baseZip}.`,
          zip: baseZip,
        }, 404);
      }

      if (!upstream.ok) {
        return json({
          success: false,
          error: "lookup_provider_error",
          message: "The location lookup provider could not complete the request.",
        }, 502);
      }

      const data = await upstream.json();
      const places = (data.places || []).map((place) => ({
        city: place["place name"],
        state: place.state,
        state_abbreviation: place["state abbreviation"],
        latitude: place.latitude,
        longitude: place.longitude,
      }));

      if (places.length === 0) {
        return json({
          success: false,
          error: "zip_not_found",
          message: `No location was found for ZIP code ${baseZip}.`,
          zip: baseZip,
        }, 404);
      }

      return json({
        success: true,
        zip: baseZip,
        country: data.country,
        country_abbreviation: data["country abbreviation"],
        city: places[0].city,
        state: places[0].state,
        state_abbreviation: places[0].state_abbreviation,
        places,
        source: "Zippopotam.us",
      });
    } catch (error) {
      return json({
        success: false,
        error: "lookup_unavailable",
        message: "The location lookup service is temporarily unavailable. Please try again.",
      }, 502);
    }
  },
};
