"""
Queue Data Structure (FIFO) & Job Processing Simulator
Utilizes collections.deque for true O(1) double-ended operations.
"""

from collections import deque
from typing import Generic, TypeVar, Optional, List

T = TypeVar("T")

class Queue(Generic[T]):
    """FIFO Queue implemented via collections.deque for O(1) pops."""
    
    def __init__(self) -> None:
        self._items: deque[T] = deque()
        
    def enqueue(self, item: T) -> None:
        """Insert element at the back of the queue. O(1)."""
        self._items.append(item)
        
    def dequeue(self) -> T:
        """Remove and return the front element. O(1)."""
        if self.is_empty():
            raise IndexError("dequeue from empty queue")
        return self._items.popleft()
        
    def front(self) -> Optional[T]:
        """Inspect front element without removal."""
        if self.is_empty():
            return None
        return self._items[0]
        
    def is_empty(self) -> bool:
        return len(self._items) == 0
        
    def size(self) -> int:
        return len(self._items)
        
    def to_list(self) -> List[T]:
        return list(self._items)


def simulate_task_scheduler(tasks: List[str], time_slices: int = 1) -> None:
    """Demonstrates queue in an OS-style round-robin task scheduler."""
    q = Queue[str]()
    for t in tasks:
        q.enqueue(t)
        
    step = 1
    print(f"Starting scheduler with {q.size()} tasks...")
    while not q.is_empty() and step <= 6:
        current = q.dequeue()
        print(f"Step {step}: Processing '{current}'")
        # Simulating partial completion: tasks that still need work re-queue
        if "heavy" in current:
            current = current.replace("heavy", "done")
            q.enqueue(current)
            print(f"        Task re-queued: '{current}'")
        step += 1


if __name__ == "__main__":
    q = Queue[str]()
    for customer in ["Alice", "Bob", "Charlie", "Diana"]:
        q.enqueue(customer)
        print(f"Enqueued: {customer} (Queue: {q.to_list()})")
        
    print(f"Front of line: {q.front()}")
    print(f"Served: {q.dequeue()}")
    print(f"Served: {q.dequeue()}")
    print(f"Remaining in line: {q.to_list()}")
    
    print("\nScheduler Simulation:")
    simulate_task_scheduler(["task_1", "heavy_task_2", "task_3"])
