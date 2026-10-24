# 5 · VERIFICA: seguro no es correcto
# Spec: media(notas) se usará con las notas de un acta, que trae números
# del 0 al 10 y "NP" para quien no se presentó.
# No preguntes "¿está bien?": haz que se rebata.


def media(notas):
    return sum(notas) / len(notas)


print(media([4, 6]))  # 5.0
