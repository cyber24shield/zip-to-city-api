# ZIP Code to City and State API

A small API inspired by the tutorial: send a US ZIP code and receive its city and state. Built as a Cloudflare Worker, version-controlled with GitHub, and ready to connect to RapidAPI.

## Endpoints

- `GET /health` — service health check
- `GET /zip-to-city?zip=89102` — look up a US ZIP code

Example successful response (actual location data is returned by the provider):

```json
{
  "success": true,
  "zip": "89102",
  "country": "United States",
  "country_abbreviation": "US",
  "city": "Las Vegas",
  "state": "Nevada",
  "state_abbreviation": "NV",
  "places": [
    {
      "city": "Las Vegas",
      "state": "Nevada",
      "state_abbreviation": "NV",
      "latitude": "36.14",
      "longitude": "-115.22"
    }
  ],
  "source": "Zippopotam.us"
}
```

## Data provider

The Worker calls `https://api.zippopotam.us/us/{zip}`. This MVP depends on that third-party service for lookup data and availability. Review its terms and service limits before commercial launch. This is not an independent or proprietary ZIP database.

## Run locally

Requirements: Node.js 20+.

```bash
npm install
npm test
npm run dev
```

Then test:

```bash
curl "http://localhost:8787/health"
curl "http://localhost:8787/zip-to-city?zip=89102"
```

## Deploy to Cloudflare Workers

1. Install dependencies with `npm install`.
2. Authenticate Wrangler with `npx wrangler login`.
3. Deploy with `npm run deploy`.
4. Wrangler prints the deployed `workers.dev` URL.

You can also connect the GitHub repository to Cloudflare Workers Builds for automatic deployments on pushes.

## Connect to RapidAPI

1. Create an API in RapidAPI Studio.
2. Set its Base URL to the exact deployed Worker URL (no endpoint path).
3. Add a GET endpoint with path `/zip-to-city`.
4. Add query parameter `zip` (string, required; example `89102`).
5. Test the endpoint and save a successful example response.
6. Configure plans only after reviewing RapidAPI's current fees, payout rules and eligibility.

RapidAPI is the marketplace/gateway; Cloudflare Workers hosts this API code.

## Scope and limitations

- Initial version supports US ZIP codes only.
- Accepts five-digit ZIP and ZIP+4 input; ZIP+4 is looked up using its five-digit base ZIP.
- Lookup depends on an external provider.
- This MVP does not include user accounts, a proprietary ZIP database, or commercial uptime guarantees.
- Configure rate limits and monitor provider terms and Cloudflare usage before public launch.
