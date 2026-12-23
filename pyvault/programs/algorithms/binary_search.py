"""
Binary Search (Iterative and Recursive Implementations)
Requires a sorted array. Achieves O(log n) lookup.
"""

from typing import List, Optional

def binary_search_iterative(arr: List[int], target: int) -> Optional[int]:
    """
    Searches for target in sorted arr using iteration.
    Returns index of target if found, else None.
    """
    low = 0
    high = len(arr) - 1
    
    while low <= high:
        # Avoid integer overflow in other languages: low + (high - low) // 2
        mid = (low + high) // 2
        guess = arr[mid]
        
        if guess == target:
            return mid
        elif guess < target:
            low = mid + 1
        else:
            high = mid - 1
            
    return None


def binary_search_recursive(arr: List[int], target: int, low: int, high: int) -> Optional[int]:
    """Searches for target in sorted arr using recursion."""
    if low > high:
        return None
        
    mid = (low + high) // 2
    if arr[mid] == target:
        return mid
    elif arr[mid] < target:
        return binary_search_recursive(arr, target, mid + 1, high)
    else:
        return binary_search_recursive(arr, target, low, mid - 1)


if __name__ == "__main__":
    sorted_data = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
    targets = [23, 100, 2, 91]
    
    print("=" * 48)
    print("Binary Search Demonstration")
    print(f"Data: {sorted_data}")
    print("=" * 48)
    
    for t in targets:
        idx_iter = binary_search_iterative(sorted_data, t)
        idx_rec = binary_search_recursive(sorted_data, t, 0, len(sorted_data) - 1)
        print(f"Target: {t:3d} -> Found at Index: {str(idx_iter):4s} (Recursive matches: {idx_iter == idx_rec})")
