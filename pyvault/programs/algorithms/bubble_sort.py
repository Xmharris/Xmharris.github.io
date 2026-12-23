"""
Bubble Sort Algorithm with Early-Exit Optimization
Demonstrates adjacent pairwise swapping and in-place sorting.
"""

from typing import List, Tuple

def bubble_sort(arr: List[int]) -> Tuple[List[int], int, int]:
    """
    Sorts a list in-place in ascending order using Bubble Sort.
    
    Returns:
        Tuple of (sorted_list, comparisons_count, swaps_count)
    """
    n = len(arr)
    # Work on a copy so the original input is preserved
    data = arr.copy()
    comparisons = 0
    swaps = 0
    
    for i in range(n):
        swapped = False
        # Last i elements are already in place
        for j in range(0, n - i - 1):
            comparisons += 1
            if data[j] > data[j + 1]:
                # Swap adjacent elements
                data[j], data[j + 1] = data[j + 1], data[j]
                swaps += 1
                swapped = True
        
        # If no two elements were swapped in this pass, the array is already sorted
        if not swapped:
            break
            
    return data, comparisons, swaps


if __name__ == "__main__":
    sample = [64, 34, 25, 12, 22, 11, 90]
    print("=" * 48)
    print("Bubble Sort Demonstration")
    print("=" * 48)
    print(f"Original Array:    {sample}")
    
    sorted_arr, comps, swaps = bubble_sort(sample)
    print(f"Sorted Array:      {sorted_arr}")
    print(f"Total Comparisons: {comps}")
    print(f"Total Swaps:       {swaps}")
    
    # Test best-case O(n) with already-sorted data
    sorted_sample = [1, 2, 3, 4, 5, 6, 7]
    _, best_comps, best_swaps = bubble_sort(sorted_sample)
    print(f"\nBest-Case (Already Sorted): {sorted_sample}")
    print(f"Optimized Comparisons: {best_comps} (stopped after 1 pass!)")
