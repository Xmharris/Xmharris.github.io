"""
Selection Sort Algorithm
Finds the minimum element from the unsorted segment and moves it to the front.
"""

from typing import List, Tuple

def selection_sort(arr: List[int]) -> Tuple[List[int], int, int]:
    """
    Sorts a list using Selection Sort.
    Guarantees at most n swaps, useful when memory write costs are high.
    """
    data = arr.copy()
    n = len(data)
    comparisons = 0
    swaps = 0
    
    for i in range(n):
        min_idx = i
        for j in range(i + 1, n):
            comparisons += 1
            if data[j] < data[min_idx]:
                min_idx = j
                
        # Swap the found minimum element with the first element of unsorted sublist
        if min_idx != i:
            data[i], data[min_idx] = data[min_idx], data[i]
            swaps += 1
            
    return data, comparisons, swaps


if __name__ == "__main__":
    nums = [64, 25, 12, 22, 11]
    print("Selection Sort Run:")
    print(f"Before: {nums}")
    sorted_nums, c, s = selection_sort(nums)
    print(f"After:  {sorted_nums}")
    print(f"Comparisons: {c}, Swaps: {s}")
