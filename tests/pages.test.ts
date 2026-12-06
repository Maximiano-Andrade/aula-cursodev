import { describe, expect, inject, it } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /", () => {
  it("returns 200 and shows the construction message", async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1];

    expect(heading).toBe("Em Construção");
  });
});

describe("GET a route that does not exist", () => {
  it("returns 404", async () => {
    const response = await fetch(`${baseUrl}/rota-que-nao-existe`);

    expect(response.status).toBe(404);
  });
});
