"""
Insertion Sort Algorithm
Builds a sorted array one element at a time via backward shifting.
"""

from typing import List, Tuple

def insertion_sort(arr: List[int]) -> Tuple[List[int], int, int]:
    """
    Sorts a list using insertion sort.
    Shifts greater elements to the right to make room for key.
    
    Returns:
        Tuple of (sorted_list, comparisons, shifts)
    """
    data = arr.copy()
    comparisons = 0
    shifts = 0
    
    for i in range(1, len(data)):
        key = data[i]
        j = i - 1
        
        # Move elements of data[0..i-1] that are greater than key
        # to one position ahead of their current position
        while j >= 0:
            comparisons += 1
            if data[j] > key:
                data[j + 1] = data[j]
                shifts += 1
                j -= 1
            else:
                break
        
        data[j + 1] = key
        
    return data, comparisons, shifts


if __name__ == "__main__":
    test_list = [12, 11, 13, 5, 6]
    print("=" * 48)
    print("Insertion Sort Demonstration")
    print("=" * 48)
    print(f"Input:   {test_list}")
    result, comp, shifts = insertion_sort(test_list)
    print(f"Output:  {result}")
    print(f"Comparisons: {comp}, Shifts: {shifts}")
