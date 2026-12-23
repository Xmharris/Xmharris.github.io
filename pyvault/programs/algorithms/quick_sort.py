"""
Quick Sort Algorithm
In-place partition implementation with Lomuto scheme.
"""

from typing import List

def quick_sort(arr: List[int]) -> List[int]:
    """Wrapper function that sorts array in-place and returns it."""
    data = arr.copy()
    _quick_sort_helper(data, 0, len(data) - 1)
    return data

def _quick_sort_helper(arr: List[int], low: int, high: int) -> None:
    if low < high:
        # Partition index
        pi = _partition(arr, low, high)
        
        # Recursively sort elements before and after partition
        _quick_sort_helper(arr, low, pi - 1)
        _quick_sort_helper(arr, pi + 1, high)

def _partition(arr: List[int], low: int, high: int) -> int:
    """
    Lomuto partition scheme:
    Picks the last element as pivot, places pivot in correct position,
    and places smaller elements to left, greater to right.
    """
    pivot = arr[high]
    i = low - 1  # Index of smaller element
    
    for j in range(low, high):
        if arr[j] <= pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
            
    # Place pivot after the smaller elements
    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1


if __name__ == "__main__":
    nums = [10, 80, 30, 90, 40, 50, 70]
    print("Quick Sort Run:")
    print(f"Original: {nums}")
    print(f"Sorted:   {quick_sort(nums)}")
