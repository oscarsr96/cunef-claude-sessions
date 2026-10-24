# 2 · READ: predict before you run
# Write your prediction below BEFORE you ask Claude anything.
#   line A: ...
#   line B: ...
#   line C: ...
# Then select the lines you don't understand: Claude sees your selection.

grades <- c(7, 4, 9, 5, 10, 3)
passed <- grades[grades >= 5]
print(rev(passed)[1:2])        # line A
print(sum(grades < 5))         # line B

letter <- function(g) {
  if (g >= 9) "A" else if (g >= 7) "B" else if (g >= 5) "C" else "F"
}
print(sapply(grades, letter))  # line C
