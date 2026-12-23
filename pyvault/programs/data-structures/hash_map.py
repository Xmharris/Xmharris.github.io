"""
Hash Map from Scratch with Chaining Collision Resolution
Demonstrates hash codes, bucket indexing, and key-value pair chaining.
"""

from typing import Any, List, Optional, Tuple

class HashEntry:
    def __init__(self, key: str, value: Any) -> None:
        self.key: str = key
        self.value: Any = value
        self.next: Optional['HashEntry'] = None
        
    def __repr__(self) -> str:
        return f"{self.key}: {self.value}"


class SimpleHashMap:
    """Custom Hash Map with separate chaining."""
    
    def __init__(self, capacity: int = 8) -> None:
        self.capacity: int = capacity
        self.size: int = 0
        self.buckets: List[Optional[HashEntry]] = [None] * capacity
        
    def _hash(self, key: str) -> int:
        """Computes bucket index using polynomial rolling hash."""
        hash_val = 0
        prime = 31
        for char in str(key):
            hash_val = (hash_val * prime + ord(char)) % self.capacity
        return hash_val
        
    def put(self, key: str, value: Any) -> None:
        """Insert or update a key-value pair."""
        index = self._hash(key)
        head = self.buckets[index]
        
        # Check if key already exists in bucket chain
        curr = head
        while curr:
            if curr.key == key:
                curr.value = value
                return
            curr = curr.next
            
        # Insert new entry at the head of the bucket
        new_entry = HashEntry(key, value)
        new_entry.next = head
        self.buckets[index] = new_entry
        self.size += 1
        
    def get(self, key: str) -> Optional[Any]:
        """Retrieve value by key. O(1) average time."""
        index = self._hash(key)
        curr = self.buckets[index]
        while curr:
            if curr.key == key:
                return curr.value
            curr = curr.next
        return None
        
    def remove(self, key: str) -> bool:
        """Removes key. Returns True if removed."""
        index = self._hash(key)
        curr = self.buckets[index]
        prev: Optional[HashEntry] = None
        
        while curr:
            if curr.key == key:
                if prev is None:
                    self.buckets[index] = curr.next
                else:
                    prev.next = curr.next
                self.size -= 1
                return True
            prev = curr
            curr = curr.next
        return False
        
    def print_distribution(self) -> None:
        """Visualizes the bucket chains."""
        print(f"Hash Map (Capacity: {self.capacity}, Total Items: {self.size}):")
        for i, head in enumerate(self.buckets):
            chain = []
            curr = head
            while curr:
                chain.append(f"[{curr.key} -> {curr.value}]")
                curr = curr.next
            chain_str = " -> ".join(chain) if chain else "(empty)"
            print(f"  Bucket {i:2d}: {chain_str}")


if __name__ == "__main__":
    hm = SimpleHashMap(capacity=5)
    sample_data = [
        ("apple", 150),
        ("banana", 200),
        ("orange", 80),
        ("grape", 320),
        ("kiwi", 45),
        ("melon", 90),
    ]
    for k, v in sample_data:
        hm.put(k, v)
        
    hm.print_distribution()
    print(f"\nLookup 'banana': {hm.get('banana')}")
    print(f"Lookup 'mango':  {hm.get('mango')}")
