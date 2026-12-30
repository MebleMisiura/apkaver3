# Specyfikacja meblowa (Załącznik 1 — Kuchnia)

Pakiet podglądowy do sprawdzenia w GitHubie.

## Zawartość
- `index.html` — konfigurator i podgląd strony A4 (`Załącznik 1`).
- `src/styles.css` — style ekranowe oraz reguły druku (`@media print`).
- `src/app.js` — logika specyfikacji:
  - ukrycie szuflad wewnętrznych i frontów szuflad przy wyborze `Nie dotyczy`,
  - **Blaty**: `Laminowany` (`38 mm` / `28 mm` + ręczny `Wzór`), `HPL` (automatycznie `12 mm` + ręczny `Wzór`), `Kamienny` / `Konglomerat` (`30 mm` / `20 mm` + `Wzór i montaż: Po stronie inwestora`),
  - **Cokoły**: kopiowanie z bloków frontów z pominięciem osobnych bloków `Wiszących` oraz ograniczeniem bloków mieszanych z `Wiszącymi` do `dla szafek wysokich`,
  - **Ściany** (nagłówek karty: `Blaty / Cokoły / Wykończenie ścian między szafkami`): `Jak blat` (dla `Laminowany` -> `Płyta Splashback 10mm` + `Wzór` z blatów), `Płyta Splashback 10mm` (+ ręczny `Wzór`), `Glazura` (+ `Montaż`: `Przed kuchnią` / `Po kuchni`), `Inne - po stronie inwestora`.
