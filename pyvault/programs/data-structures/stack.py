"""
Stack Data Structure (LIFO) & Bracket Matching Application
Demonstrates custom Stack implementation with type hints and error handling.
"""

from typing import Generic, TypeVar, List, Optional

T = TypeVar("T")

class Stack(Generic[T]):
    """A generic Last-In-First-Out (LIFO) Stack data structure."""
    
    def __init__(self) -> None:
        self._items: List[T] = []
        
    def push(self, item: T) -> None:
        """Push an element onto the top of the stack. O(1) amortized."""
        self._items.append(item)
        
    def pop(self) -> T:
        """Remove and return the top element. Raises IndexError if empty."""
        if self.is_empty():
            raise IndexError("pop from empty stack")
        return self._items.pop()
        
    def peek(self) -> Optional[T]:
        """Return the top element without removing it."""
        if self.is_empty():
            return None
        return self._items[-1]
        
    def is_empty(self) -> bool:
        """Return True if stack has no items."""
        return len(self._items) == 0
        
    def size(self) -> int:
        """Return the count of items in the stack."""
        return len(self._items)
        
    def __repr__(self) -> str:
        return f"Stack(top={self.peek()}, size={self.size()})"


def is_balanced_parentheses(expression: str) -> bool:
    """
    Validates whether grouping symbols (), [], {} are properly balanced.
    Real-world compiler/parser application using a Stack.
    """
    stack = Stack[str]()
    matching = {")": "(", "}": "{", "]": "["}
    
    for char in expression:
        if char in "({[":
            stack.push(char)
        elif char in ")}]":
            if stack.is_empty() or stack.pop() != matching[char]:
                return False
                
    return stack.is_empty()


if __name__ == "__main__":
    print("=" * 48)
    print("Stack Operations Test:")
    print("=" * 48)
    s = Stack[int]()
    for val in [10, 20, 30]:
        s.push(val)
        print(f"Pushed {val} -> {s}")
        
    print(f"Peek top: {s.peek()}")
    print(f"Popped: {s.pop()}")
    print(f"Stack now: {s}")
    
    print("\nBalanced Parentheses Test:")
    test_cases = [
        ("print(sum([x * 2 for x in {1, 2, 3}]))", True),
        ("def func(): return {item[0]: (x + y)}", True),
        ("([)]", False),
        ("(((", False),
    ]
    for expr, expected in test_cases:
        res = is_balanced_parentheses(expr)
        status = "PASS" if res == expected else "FAIL"
        print(f"[{status}] '{expr}' -> Balanced? {res}")
