# 4 · TEST: reproduce it before you touch it
# binary_search returns the position of target in a sorted list, or -1
# if it isn't there. It has a bug: hunt it down with method, not by eye.


def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low < high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1


numbers = [2, 5, 8, 12, 16, 23, 38]
for x in [12, 2, 38, 7]:
    print(x, "->", binary_search(numbers, x))

# Expected: 12 -> 3, 2 -> 0, 38 -> 6, 7 -> -1
