import { describe, expect, it } from "vitest";
import { calcularTotal } from "./calcularTotal";

describe("calcularTotal", () => {
  it("devuelve 0 para un carrito vacío", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("calcula el total de un producto con descuento", () => {
    const total = calcularTotal([
      { precio: 100, cantidad: 2, descuento: 0.1 },
    ]);

    expect(total).toBe(180);
  });

  it("lanza un error cuando la cantidad es negativa", () => {
    expect(() =>
      calcularTotal([{ precio: 50, cantidad: -1 }]),
    ).toThrowError("Cantidad inválida");
  });
});
