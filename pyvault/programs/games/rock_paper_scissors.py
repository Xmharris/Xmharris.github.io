"""
Rock Paper Scissors Lizard Spock
Demonstrates clean rule graphs, win-matrix lookups, and computer tracking.
"""

import random
from typing import Dict, List, Tuple

RULES: Dict[str, Dict[str, str]] = {
    "scissors": {"paper": "cuts", "lizard": "decapitates"},
    "paper":    {"rock": "covers", "spock": "disproves"},
    "rock":     {"lizard": "crushes", "scissors": "crushes"},
    "lizard":   {"spock": "poisons", "paper": "eats"},
    "spock":    {"scissors": "smashes", "rock": "vaporizes"},
}

CHOICES = list(RULES.keys())

def determine_round_result(p1: str, p2: str) -> Tuple[str, str]:
    """
    Evaluates winner between two choices.
    Returns: ('p1'|'p2'|'tie', narrative_explanation)
    """
    if p1 == p2:
        return "tie", f"Both picked {p1.capitalize()}. It's a draw!"
        
    if p2 in RULES[p1]:
        action = RULES[p1][p2]
        return "p1", f"{p1.capitalize()} {action} {p2}!"
        
    action = RULES[p2][p1]
    return "p2", f"{p2.capitalize()} {action} {p1}!"


if __name__ == "__main__":
    print("=" * 48)
    print("🖖 Rock Paper Scissors Lizard Spock 🖖")
    print("=" * 48)
    user_pick = "spock"
    comp_pick = random.choice(CHOICES)
    
    result, story = determine_round_result(user_pick, comp_pick)
    print(f"Player: {user_pick} | CPU: {comp_pick}")
    print(f"Result: {story}")
