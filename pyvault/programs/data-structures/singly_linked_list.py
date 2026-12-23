"""
Singly Linked List Implementation & Floyd's Cycle Detection
Node-based dynamic data structure demonstrating pointer manipulation.
"""

from typing import Optional, Any, List

class Node:
    """Represents an individual node in the linked list."""
    def __init__(self, data: Any) -> None:
        self.data: Any = data
        self.next: Optional['Node'] = None
        
    def __repr__(self) -> str:
        return f"Node({self.data})"


class SinglyLinkedList:
    """Singly Linked List with pointer operations."""
    
    def __init__(self) -> None:
        self.head: Optional[Node] = None
        self._size: int = 0
        
    def append(self, data: Any) -> None:
        """Append to end of list. O(n) traversal."""
        new_node = Node(data)
        if not self.head:
            self.head = new_node
        else:
            curr = self.head
            while curr.next:
                curr = curr.next
            curr.next = new_node
        self._size += 1
        
    def prepend(self, data: Any) -> None:
        """Add node to the front. O(1)."""
        new_node = Node(data)
        new_node.next = self.head
        self.head = new_node
        self._size += 1
        
    def delete(self, key: Any) -> bool:
        """Deletes first node containing key. Returns True if deleted."""
        curr = self.head
        prev: Optional[Node] = None
        
        while curr:
            if curr.data == key:
                if prev is None:
                    self.head = curr.next
                else:
                    prev.next = curr.next
                self._size -= 1
                return True
            prev = curr
            curr = curr.next
        return False
        
    def reverse(self) -> None:
        """Reverses linked list in-place by redirecting pointers. O(n) time, O(1) space."""
        prev = None
        curr = self.head
        while curr:
            next_node = curr.next
            curr.next = prev
            prev = curr
            curr = next_node
        self.head = prev
        
    def to_list(self) -> List[Any]:
        items = []
        curr = self.head
        while curr:
            items.append(curr.data)
            curr = curr.next
        return items
        
    def __str__(self) -> str:
        return " -> ".join(map(str, self.to_list())) + " -> None"


def has_cycle(head: Optional[Node]) -> bool:
    """
    Floyd's Tortoise and Hare Cycle-Finding Algorithm.
    Uses two pointers moving at different speeds (1x vs 2x).
    Time: O(n), Space: O(1).
    """
    slow = head
    fast = head
    
    while fast and fast.next:
        slow = slow.next          # 1 step
        fast = fast.next.next     # 2 steps
        if slow == fast:
            return True
            
    return False


if __name__ == "__main__":
    ll = SinglyLinkedList()
    for val in [10, 20, 30, 40]:
        ll.append(val)
    print(f"Initial List:   {ll}")
    
    ll.prepend(5)
    print(f"After Prepend:  {ll}")
    
    ll.delete(20)
    print(f"After Del(20):  {ll}")
    
    ll.reverse()
    print(f"After Reverse:  {ll}")
    
    # Cycle test
    print(f"Has cycle (clean list): {has_cycle(ll.head)}")
