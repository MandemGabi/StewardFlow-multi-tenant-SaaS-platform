import { describe, expect, it } from "vitest";
import { createOrganizationSchema, organizationBrandingSchema } from "./organization";

const validInput = {
  name: "Grace Community Church",
  slug: "grace-community-church",
  contactEmail: "office@gracechurch.org",
  contactPhone: "",
  timezone: "Africa/Lagos",
  currency: "usd",
  adminFirstName: "Jane",
  adminLastName: "Doe",
  adminEmail: "jane@gracechurch.org",
};

describe("createOrganizationSchema", () => {
  it("accepts a valid payload and lowercases the slug / uppercases the currency", () => {
    const result = createOrganizationSchema.parse(validInput);
    expect(result.slug).toBe("grace-community-church");
    expect(result.currency).toBe("USD");
  });

  it("rejects a slug with uppercase letters or spaces", () => {
    expect(() => createOrganizationSchema.parse({ ...validInput, slug: "Grace Church" })).toThrow();
  });

  it("rejects an invalid administrator email", () => {
    expect(() => createOrganizationSchema.parse({ ...validInput, adminEmail: "not-an-email" })).toThrow();
  });

  it("rejects a currency code that isn't exactly 3 letters", () => {
    expect(() => createOrganizationSchema.parse({ ...validInput, currency: "US" })).toThrow();
  });

  it("requires an administrator first and last name", () => {
    expect(() => createOrganizationSchema.parse({ ...validInput, adminFirstName: "" })).toThrow();
  });
});

describe("organizationBrandingSchema", () => {
  it("accepts empty strings for optional branding fields", () => {
    expect(() =>
      organizationBrandingSchema.parse({ logoUrl: "", primaryColor: "", secondaryColor: "", receiptFooter: "" }),
    ).not.toThrow();
  });

  it("rejects a malformed hex color", () => {
    expect(() => organizationBrandingSchema.parse({ primaryColor: "blue" })).toThrow();
  });

  it("accepts a valid hex color", () => {
    expect(() => organizationBrandingSchema.parse({ primaryColor: "#1A2B3C" })).not.toThrow();
  });
});
