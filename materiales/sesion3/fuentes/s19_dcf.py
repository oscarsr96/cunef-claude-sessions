"""Cifras de la entrega DCF ficticia del kit de la slide 19 (Envases Noriel S.A.).

Reproduce el cálculo TAL COMO LO HACE EL ALUMNO, con sus errores sembrados:
FCF sin la variación del circulante, WACC con pesos contables y g terminal del 4,5 %.
Al final imprime, solo para el ponente, el efecto de corregir cada error.
Uso: PYTHONIOENCODING=utf-8 python s19_dcf.py
"""

AÑOS = [2026, 2027, 2028, 2029, 2030]
VENTAS_2025 = 180.0          # M€
CRECIMIENTO = [0.06, 0.06, 0.05, 0.05, 0.04]
MARGEN_EBITDA = [0.165, 0.17, 0.175, 0.18, 0.18]
DA = [9.4, 9.8, 10.2, 10.6, 11.0]    # amortizaciones, M€
CAPEX = [11.5, 12.0, 12.5, 12.5, 13.0]  # inversiones, M€
NWC_PCT = 0.08                       # circulante = 8 % de las ventas (el alumno no lo usa)
T = 0.25

RF, BETA, PRIMA, KD = 0.032, 1.20, 0.060, 0.055
PN_CONTABLE, DEUDA_NETA = 90.0, 60.0
ACCIONES, PRECIO = 12.0, 22.00       # M de acciones, €/acción
G = 0.045


def dcf(fcf, wacc, g):
    descontados = [f / (1 + wacc) ** (i + 1) for i, f in enumerate(fcf)]
    vt = fcf[-1] * (1 + g) / (wacc - g)
    vt_desc = vt / (1 + wacc) ** len(fcf)
    ev = sum(descontados) + vt_desc
    return descontados, vt, vt_desc, ev


ventas, v = [], VENTAS_2025
for c in CRECIMIENTO:
    v *= 1 + c
    ventas.append(v)
ebitda = [s * m for s, m in zip(ventas, MARGEN_EBITDA)]
ebit = [e - d for e, d in zip(ebitda, DA)]
nopat = [e * (1 - T) for e in ebit]
fcf_alumno = [n + d - c for n, d, c in zip(nopat, DA, CAPEX)]
ventas_prev = [VENTAS_2025] + ventas[:-1]
d_nwc = [NWC_PCT * (s - p) for s, p in zip(ventas, ventas_prev)]
fcf_bien = [f - w for f, w in zip(fcf_alumno, d_nwc)]

ke = RF + BETA * PRIMA
kd_neto = KD * (1 - T)
cap = ACCIONES * PRECIO
pesos_contables = PN_CONTABLE / (PN_CONTABLE + DEUDA_NETA)
pesos_mercado = cap / (cap + DEUDA_NETA)
wacc_alumno = pesos_contables * ke + (1 - pesos_contables) * kd_neto
wacc_mercado = pesos_mercado * ke + (1 - pesos_mercado) * kd_neto

desc, vt, vt_desc, ev = dcf(fcf_alumno, wacc_alumno, G)
equity = ev - DEUDA_NETA
por_accion = equity / ACCIONES

print("== Entrega del alumno ==")
print("Año     Ventas  EBITDA  D&A    EBIT   NOPAT  Capex  FCF    FCF desc.")
for i, a in enumerate(AÑOS):
    print(f"{a}  {ventas[i]:7.1f} {ebitda[i]:7.1f} {DA[i]:5.1f} {ebit[i]:6.1f} {nopat[i]:6.1f} {CAPEX[i]:5.1f} {fcf_alumno[i]:6.1f} {desc[i]:6.1f}")
print(f"ke = {ke:.4%}  kd neto = {kd_neto:.4%}  E/V contable = {pesos_contables:.4f}  WACC alumno = {wacc_alumno:.4%}")
print(f"Capitalización = {cap:.1f}  E/V mercado = {pesos_mercado:.4f}  WACC mercado = {wacc_mercado:.4%}")
print(f"Suma FCF descontados = {sum(desc):.1f}")
print(f"VT = {vt:.1f}  VT descontado = {vt_desc:.1f}  EV = {ev:.1f}  VT/EV = {vt_desc / ev:.1%}")
print(f"Equity = {equity:.1f}  Valor por acción = {por_accion:.2f} €  Precio = {PRECIO:.2f}  Potencial = {por_accion / PRECIO - 1:.1%}")

print("\n== Solo para el ponente: efecto de corregir cada error ==")
print("ΔNWC:", [round(x, 2) for x in d_nwc])
print("FCF corregido:", [round(x, 1) for x in fcf_bien])
for nombre, f, w, g in [
    ("solo FCF corregido", fcf_bien, wacc_alumno, G),
    ("solo WACC de mercado", fcf_alumno, wacc_mercado, G),
    ("solo g = 2,0 %", fcf_alumno, wacc_alumno, 0.02),
    ("los tres corregidos", fcf_bien, wacc_mercado, 0.02),
]:
    _, _, vtd, e = dcf(f, w, g)
    print(f"{nombre:22s} EV = {e:7.1f}  por acción = {(e - DEUDA_NETA) / ACCIONES:6.2f} €  VT/EV = {vtd / e:.1%}")
