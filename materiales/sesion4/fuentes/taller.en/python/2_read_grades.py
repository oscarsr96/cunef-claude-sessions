# 2 · READ: predict before you run
# Write your prediction below BEFORE you ask Claude anything.
#   line A: ...
#   line B: ...
# Then select the lines you don't understand: Claude sees your selection.

grades = [7, 4, 9, 5, 10, 3]
passed = [g for g in grades if g >= 5]
print(passed[::-1][:2])            # line A
print(len(grades) - len(passed))   # line B
