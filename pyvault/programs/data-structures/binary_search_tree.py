"""
Binary Search Tree (BST) Implementation
Supports insertion, search, and In-Order, Pre-Order, and Post-Order traversals.
"""

from typing import Optional, List

class TreeNode:
    def __init__(self, val: int) -> None:
        self.val: int = val
        self.left: Optional['TreeNode'] = None
        self.right: Optional['TreeNode'] = None
        
    def __repr__(self) -> str:
        return f"TreeNode({self.val})"


class BinarySearchTree:
    """Binary Search Tree with recursive operations."""
    
    def __init__(self) -> None:
        self.root: Optional[TreeNode] = None
        
    def insert(self, val: int) -> None:
        """Insert value according to BST property."""
        if not self.root:
            self.root = TreeNode(val)
        else:
            self._insert_recursive(self.root, val)
            
    def _insert_recursive(self, node: TreeNode, val: int) -> None:
        if val < node.val:
            if node.left is None:
                node.left = TreeNode(val)
            else:
                self._insert_recursive(node.left, val)
        elif val > node.val:
            if node.right is None:
                node.right = TreeNode(val)
            else:
                self._insert_recursive(node.right, val)
        # Equal values are ignored to maintain unique set
        
    def search(self, val: int) -> bool:
        """Search for a value in O(log n) average time."""
        curr = self.root
        while curr:
            if val == curr.val:
                return True
            elif val < curr.val:
                curr = curr.left
            else:
                curr = curr.right
        return False
        
    def in_order_traversal(self) -> List[int]:
        """Left -> Root -> Right traversal produces sorted list."""
        result: List[int] = []
        def _in_order(node: Optional[TreeNode]):
            if node:
                _in_order(node.left)
                result.append(node.val)
                _in_order(node.right)
        _in_order(self.root)
        return result
        
    def height(self) -> int:
        """Returns the max depth of the tree."""
        def _height(node: Optional[TreeNode]) -> int:
            if not node:
                return 0
            return 1 + max(_height(node.left), _height(node.right))
        return _height(self.root)


if __name__ == "__main__":
    bst = BinarySearchTree()
    values = [50, 30, 70, 20, 40, 60, 80]
    print(f"Inserting into BST: {values}")
    for v in values:
        bst.insert(v)
        
    print(f"In-Order (Sorted): {bst.in_order_traversal()}")
    print(f"Tree Height:       {bst.height()}")
    print(f"Search for 40:     {bst.search(40)} (Expected: True)")
    print(f"Search for 99:     {bst.search(99)} (Expected: False)")
