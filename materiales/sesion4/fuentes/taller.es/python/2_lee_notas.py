# 2 · LEER: predice antes de ejecutar
# Escribe tu predicción aquí debajo ANTES de preguntar nada a Claude.
#   línea A: ...
#   línea B: ...
# Luego selecciona las líneas que no entiendas: Claude ve tu selección.

notas = [7, 4, 9, 5, 10, 3]
aprobados = [n for n in notas if n >= 5]
print(aprobados[::-1][:2])            # línea A
print(len(notas) - len(aprobados))    # línea B
