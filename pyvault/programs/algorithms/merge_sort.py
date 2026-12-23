"""
Merge Sort Algorithm
Recursive divide-and-conquer implementation with detailed merge tracing.
"""

from typing import List

def merge_sort(arr: List[int]) -> List[int]:
    """
    Sorts a list in ascending order using Merge Sort.
    Time Complexity: O(n log n) in all cases.
    Space Complexity: O(n) for auxiliary merge buffers.
    """
    if len(arr) <= 1:
        return arr
        
    mid = len(arr) // 2
    left_half = merge_sort(arr[:mid])
    right_half = merge_sort(arr[mid:])
    
    return _merge(left_half, right_half)


def _merge(left: List[int], right: List[int]) -> List[int]:
    """Merges two sorted lists into one sorted list using two pointers."""
    merged = []
    i = j = 0
    
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
            
    # Append any remaining elements
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged


if __name__ == "__main__":
    sample = [38, 27, 43, 3, 9, 82, 10]
    print("=" * 48)
    print("Merge Sort Demonstration")
    print("=" * 48)
    print(f"Unsorted: {sample}")
    sorted_res = merge_sort(sample)
    print(f"Sorted:   {sorted_res}")
