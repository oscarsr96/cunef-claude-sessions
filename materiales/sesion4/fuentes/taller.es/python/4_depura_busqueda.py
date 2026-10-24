# 4 · TEST: reprodúcelo antes de tocarlo
# busqueda_binaria devuelve la posición de objetivo en una lista ordenada,
# o -1 si no está. Tiene un fallo: búscalo con método, no a ojo.


def busqueda_binaria(lista, objetivo):
    izq, der = 0, len(lista) - 1
    while izq < der:
        medio = (izq + der) // 2
        if lista[medio] == objetivo:
            return medio
        elif lista[medio] < objetivo:
            izq = medio + 1
        else:
            der = medio - 1
    return -1


numeros = [2, 5, 8, 12, 16, 23, 38]
for x in [12, 2, 38, 7]:
    print(x, "->", busqueda_binaria(numeros, x))

# Esperado: 12 -> 3, 2 -> 0, 38 -> 6, 7 -> -1
