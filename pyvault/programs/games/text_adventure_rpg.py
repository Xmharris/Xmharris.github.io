"""
The Dungeon of Recursion - Text-Based RPG
Demonstrates OOP class hierarchies, graph-based room navigation, and combat mechanics.
"""

from typing import Dict, List, Optional
import random

class Player:
    def __init__(self, name: str) -> None:
        self.name: str = name
        self.hp: int = 100
        self.max_hp: int = 100
        self.attack_power: int = 18
        self.inventory: List[str] = ["Torch", "Health Potion"]
        self.gold: int = 10
        
    def is_alive(self) -> bool:
        return self.hp > 0


class Room:
    def __init__(self, name: str, description: str) -> None:
        self.name: str = name
        self.description: str = description
        self.exits: Dict[str, 'Room'] = {}
        self.items: List[str] = []
        self.enemy: Optional[str] = None
        self.enemy_hp: int = 0
        
    def link_exit(self, direction: str, destination: 'Room') -> None:
        self.exits[direction] = destination


def build_world() -> Room:
    entrance = Room("Stone Crypt Entrance", "A damp torchlit entrance with moss-covered stone pillars.")
    hallway = Room("Hall of Arrays", "A long corridor lined with numbered pedestals.")
    library = Room("Scriptorium of Algorithms", "Ancient parchment scrolls describing binary trees rest on lecterns.")
    boss_room = Room("Recursion Sanctum", "A glowing purple chamber where reality loops back on itself.")
    
    entrance.link_exit("north", hallway)
    hallway.link_exit("south", entrance)
    hallway.link_exit("east", library)
    hallway.link_exit("north", boss_room)
    library.link_exit("west", hallway)
    boss_room.link_exit("south", hallway)
    
    entrance.items.append("Rusty Dagger")
    library.items.append("Elixir of Mana")
    boss_room.enemy = "Stack Overflow Beast"
    boss_room.enemy_hp = 50
    
    return entrance


if __name__ == "__main__":
    hero = Player("Ada")
    current_room = build_world()
    
    print("=" * 50)
    print(f"⚔️ Welcome {hero.name} to The Dungeon of Recursion ⚔️")
    print("=" * 50)
    print(f"Location: {current_room.name}")
    print(f"Details:  {current_room.description}")
    print(f"Items:    {current_room.items}")
    print(f"Exits:    {list(current_room.exits.keys())}")
