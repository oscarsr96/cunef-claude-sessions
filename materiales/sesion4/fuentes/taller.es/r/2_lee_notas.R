# 2 · LEER: predice antes de ejecutar
# Escribe tu predicción aquí debajo ANTES de preguntar nada a Claude.
#   línea A: ...
#   línea B: ...
#   línea C: ...
# Luego selecciona las líneas que no entiendas: Claude ve tu selección.

notas <- c(7, 4, 9, 5, 10, 3)
aprobados <- notas[notas >= 5]
print(rev(aprobados)[1:2])        # línea A
print(sum(notas < 5))             # línea B

calificacion <- function(n) {
  if (n >= 9) "SB" else if (n >= 7) "NT" else if (n >= 5) "AP" else "SS"
}
print(sapply(notas, calificacion))  # línea C
