import { FALLBACK_HELPLINES } from "@/lib/initial-helplines";

describe("Offline Helplines Bundled Cache", () => {
  test("contains top national emergency hotlines", () => {
    const teleManas = FALLBACK_HELPLINES.find((h) => h.phoneNumber === "14416");
    expect(teleManas).toBeDefined();
    expect(teleManas?.name).toContain("Tele-MANAS");
    expect(teleManas?.is24x7).toBe(true);
    expect(teleManas?.tollFree).toBe(true);

    const kiran = FALLBACK_HELPLINES.find((h) => h.phoneNumber === "1800-599-0019");
    expect(kiran).toBeDefined();
    expect(kiran?.name).toContain("KIRAN");

    const nimhans = FALLBACK_HELPLINES.find((h) => h.name.includes("NIMHANS"));
    expect(nimhans).toBeDefined();
    expect(nimhans?.scope).toBe("KARNATAKA");
  });

  test("all fallback helplines have valid required fields", () => {
    expect(FALLBACK_HELPLINES.length).toBeGreaterThanOrEqual(10);
    FALLBACK_HELPLINES.forEach((h) => {
      expect(h.name).toBeTruthy();
      expect(h.phoneNumber).toBeTruthy();
      expect(h.category).toBeTruthy();
      expect(h.scope).toBeTruthy();
      expect(h.operatingHours).toBeTruthy();
      expect(typeof h.is24x7).toBe("boolean");
      expect(h.languages).toBeTruthy();
    });
  });
});
