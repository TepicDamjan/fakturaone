import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bezbjedanNext } from "./authRedirect.ts";

describe("bezbjedanNext", () => {
  it("propušta relativne putanje", () => {
    assert.equal(bezbjedanNext("/nova-lozinka", "/x"), "/nova-lozinka");
    assert.equal(bezbjedanNext("/dashboard?tab=1", "/x"), "/dashboard?tab=1");
  });
  it("odbija sve što može voditi na drugi domen", () => {
    for (const los of ["//zlo.com", "/\\zlo.com", "@zlo.com", "https://zlo.com", "zlo.com", "", null, undefined]) {
      assert.equal(bezbjedanNext(los, "/x"), "/x", String(los));
    }
  });
});
