# 5 · VERIFY: confident is not correct
# Spec: average(grades) will be used on the grades of a mark sheet, which
# has numbers from 0 to 10 and "NS" for students who did not sit the exam.
# Don't ask "is this right?": make it challenge itself.


def average(grades):
    return sum(grades) / len(grades)


print(average([4, 6]))  # 5.0
