"""Datos ficticios del capítulo de demostración (S15). Todo es inventado.
Uso: PYTHONIOENCODING=utf-8 python s15_datos.py
Imprime las cifras exactas que usan los dos HTML (EN y ES).
"""
import numpy as np

rng = np.random.default_rng(15)
P = ["A", "B", "C"]
CITIES = ["Madrid", "Valencia", "Seville"]

# Restaurantes por combinación de plataformas (instantánea del mes 6)
# claves: A, B, C, AB, AC, BC, ABC
combos = {
    "Madrid":   {"A": 430, "B": 240, "C": 130, "AB": 450, "AC": 280, "BC": 170, "ABC": 300},
    "Valencia": {"A": 150, "B": 105, "C": 95, "AB": 155, "AC": 105, "BC": 105, "ABC": 135},
    "Seville":  {"A": 95, "B": 75, "C": 105, "AB": 115, "AC": 85, "BC": 95, "ABC": 110},
}
# Entrevistas (14) por plataforma y ciudad
n_int = {"Madrid": {"A": 2, "B": 2, "C": 2}, "Valencia": {"A": 1, "B": 2, "C": 1},
         "Seville": {"A": 1, "B": 1, "C": 2}}
# Comisiones declaradas en las entrevistas (puntos porcentuales)
rates = {
    ("Madrid", "A"): [28, 30], ("Valencia", "A"): [27], ("Seville", "A"): [26],
    ("Madrid", "B"): [25, 24], ("Valencia", "B"): [24, 23], ("Seville", "B"): [23],
    ("Madrid", "C"): [20, 22], ("Valencia", "C"): [21], ("Seville", "C"): [19, 21],
}

listings = {}  # (city, p) -> n
uniq, multi = {}, {}
for c in CITIES:
    d = combos[c]
    for p in P:
        listings[(c, p)] = sum(v for k, v in d.items() if p in k)
    uniq[c] = sum(d.values())
    multi[c] = sum(v for k, v in d.items() if len(k) > 1)
tot_uniq = sum(uniq.values())
tot_multi = sum(multi.values())

# Media de plataforma (solo entrevistas) e imputación
plat_mean = {p: np.mean([r for (c, q), rs in rates.items() if q == p for r in rs]) for p in P}
comm = {}
for c in CITIES:
    for p in P:
        obs = rates[(c, p)]
        n = listings[(c, p)]
        comm[(c, p)] = (sum(obs) + (n - len(obs)) * plat_mean[p]) / n

# Panel mensual (6 meses): listados con ruido y tendencia
rows = []
for c in CITIES:
    for t in range(1, 7):
        L = {}
        for p in P:
            trend = 1 - 0.012 * (6 - t)
            L[p] = listings[(c, p)] * trend * (1 + rng.normal(0, 0.02))
        tot = sum(L.values())
        for p in P:
            rows.append((c, p, t, L[p] / tot * 100, comm[(c, p)] + rng.normal(0, 0.15), L[p]))

share = np.array([r[3] for r in rows])
y = np.array([r[4] for r in rows])
logL = np.log(np.array([r[5] for r in rows]))
trend = np.array([r[2] for r in rows], float)
city = np.array([r[0] for r in rows])
N = len(y)


def ols(X, y):
    b = np.linalg.solve(X.T @ X, X.T @ y)
    e = y - X @ b
    s2 = e @ e / (len(y) - X.shape[1])
    se = np.sqrt(np.diag(s2 * np.linalg.inv(X.T @ X)))
    r2 = 1 - e @ e / ((y - y.mean()) @ (y - y.mean()))
    return b, se, r2


one = np.ones(N)
b1, se1, r1 = ols(np.column_stack([one, share]), y)
dV = (city == "Valencia").astype(float)
dS = (city == "Seville").astype(float)
b2, se2, r2 = ols(np.column_stack([one, share, trend, dV, dS]), y)

if __name__ == "__main__":
    print("== Tabla 1 (instantánea mes 6) ==")
    for c in CITIES:
        print(f"{c}: restaurantes únicos {uniq[c]}, multi-homing {multi[c]} "
              f"({multi[c]/uniq[c]*100:.1f}%)")
        for p in P:
            n = listings[(c, p)]
            print(f"   {p}: listados {n}, cuota {n/sum(listings[(c,q)] for q in P)*100:.1f}%, "
                  f"comisión {comm[(c,p)]:.1f}%, entrevistas {len(rates[(c,p)])}")
    print(f"TOTAL únicos {tot_uniq}, multi-homing {tot_multi} ({tot_multi/tot_uniq*100:.1f}%)")
    for p in P:
        n = sum(listings[(c, p)] for c in CITIES)
        k = sum(len(rates[(c, p)]) for c in CITIES)
        print(f"Plataforma {p}: listados {n}, entrevistas {k}, media entrevistas {plat_mean[p]:.1f}%")
    print("listados totales", sum(listings.values()), "entrevistas", sum(len(v) for v in rates.values()))
    # distribución por nº de plataformas
    for c in CITIES + ["Total"]:
        cs = CITIES if c == "Total" else [c]
        k1 = sum(v for cc in cs for k, v in combos[cc].items() if len(k) == 1)
        k2 = sum(v for cc in cs for k, v in combos[cc].items() if len(k) == 2)
        k3 = sum(v for cc in cs for k, v in combos[cc].items() if len(k) == 3)
        print(c, "1 plat:", k1, "2:", k2, "3:", k3)
    print("\n== Tabla 2 ==  N =", N)
    names2 = ["Constante", "Cuota de mercado (%)", "Tendencia", "Valencia", "Sevilla"]
    print("Col 1:", f"const {b1[0]:.3f} ({se1[0]:.3f}); cuota {b1[1]:.3f} ({se1[1]:.3f}); R2 {r1:.3f}")
    for n_, b_, s_ in zip(names2, b2, se2):
        print(f"Col 2: {n_}: {b_:.3f} ({s_:.3f})")
    print(f"R2 col2 {r2:.3f}")
    print("media cuota", round(share.mean(), 1), "media comisión", round(y.mean(), 2),
          "min/max cuota", round(share.min(), 1), round(share.max(), 1))
