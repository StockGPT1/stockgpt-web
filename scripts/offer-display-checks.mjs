import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { MONTHLY_PRICE, ANNUAL_PRICE } from "../lib/core-pricing.ts";

const source = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("Core shows standard pricing without a launch promotion", () => {
  assert.equal(MONTHLY_PRICE, "£39.99");
  assert.equal(ANNUAL_PRICE, "£189.99");
  for (const path of ["app/pricing/page.tsx", "app/signup/page.tsx", "app/checkout/confirm/page.tsx", "app/landing/ScrollLandingClient.tsx", "app/landing/LandingSections.tsx", "app/landing/LandingClient.tsx", "app/layout.tsx", "components/marketing/MarketingSeoPage.tsx", "components/demo/DemoInfoBox.tsx"]) {
    assert.doesNotMatch(source(path), /founding offer|OfferPill|LandingOfferPopup|50PORTFOLIO2026|£4\.99|£18\.99/i, path);
  }
});

test("new monthly checkouts use the verified GBP price and ignore legacy offers", () => {
  const route = source("app/api/create-checkout-session/route.ts");
  assert.ok(route.includes('price_1UnQgtIldrSzUOixJJiBtd4Z'));
  assert.match(route, /return MONTHLY_PRICE_ID;/);
  assert.match(route, /allow_promotion_codes: false/);
  assert.doesNotMatch(route, /LIMITED_OFFER|discounts:|subscriptions\.update/);
});
