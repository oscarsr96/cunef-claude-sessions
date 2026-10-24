# 5 · VERIFY: confident is not correct
# Spec: average(x) will be used on the grades of a mark sheet, which has
# numbers from 0 to 10 and NA for students who did not sit the exam.
# Don't ask "is this right?": make it challenge itself.

average <- function(x) {
  total <- 0
  for (i in 1:length(x)) {
    total <- total + x[i]
  }
  total / length(x)
}

print(average(c(4, 6)))  # 5
