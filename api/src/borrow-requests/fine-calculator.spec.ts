import { calculateFine } from "./fine-calculator";

describe("calculateFine", () => {
  const dueDate = new Date("2026-12-01T12:00:00.000Z");

  it("charges no fine for an on-time return", () => {
    expect(calculateFine(dueDate, dueDate, 1.5)).toBe(0);
  });

  it("charges one daily rate for a return one day late", () => {
    const returnDate = new Date("2026-12-02T12:00:00.000Z");
    expect(calculateFine(dueDate, returnDate, 1.5)).toBe(1.5);
  });
});
