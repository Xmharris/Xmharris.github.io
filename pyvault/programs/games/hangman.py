"""
Classic Hangman Game with ASCII Gallows Art
Demonstrates sets, string masks, and multi-line character art rendering.
"""

import random
from typing import List, Set

STAGES = [
    """
       +---+
       |   |
           |
           |
           |
           |
    =========""",
    """
       +---+
       |   |
       O   |
           |
           |
           |
    =========""",
    """
       +---+
       |   |
       O   |
       |   |
           |
           |
    =========""",
    """
       +---+
       |   |
       O   |
      /|   |
           |
           |
    =========""",
    """
       +---+
       |   |
       O   |
      /|\\  |
           |
           |
    =========""",
    """
       +---+
       |   |
       O   |
      /|\\  |
      /    |
           |
    =========""",
    """
       +---+
       |   |
       O   |
      /|\\  |
      / \\  |
           |
    =========""",
]

WORDS = ["PYTHON", "ALGORITHM", "VARIABLE", "FUNCTION", "RECURSION", "COMPILER", "TERMINAL"]

def play_hangman(secret_word: str = "") -> None:
    if not secret_word:
        secret_word = random.choice(WORDS)
        
    secret_word = secret_word.upper()
    guessed_letters: Set[str] = set()
    errors = 0
    max_errors = len(STAGES) - 1
    
    print("=" * 44)
    print("🎮  WELCOME TO PYTHON HANGMAN  🎮")
    print("=" * 44)
    
    while errors < max_errors:
        print(STAGES[errors])
        
        # Build masked word: e.g. "P _ T H _ N"
        display = [ch if ch in guessed_letters else "_" for ch in secret_word]
        print(f"\nWord: {' '.join(display)}")
        print(f"Guessed: {', '.join(sorted(guessed_letters)) if guessed_letters else 'None'}")
        print(f"Remaining strikes: {max_errors - errors}\n")
        
        if all(ch in guessed_letters for ch in secret_word):
            print("🌟 VICTORY! You guessed the word correctly! 🌟")
            print(f"The secret word was indeed: {secret_word}")
            return
            
        guess = input("Enter a letter: ").strip().upper()
        
        if not guess.isalpha() or len(guess) != 1:
            print("⚠️ Please enter a single alphabetical character.")
            continue
            
        if guess in guessed_letters:
            print(f"⚠️ You already guessed '{guess}'. Try another.")
            continue
            
        guessed_letters.add(guess)
        
        if guess not in secret_word:
            errors += 1
            print(f"❌ '{guess}' is not in the word!")
        else:
            print(f"✅ Great guess! '{guess}' is in the word!")
            
    print(STAGES[errors])
    print("💀 GAME OVER! You were hanged.")
    print(f"The secret word was: {secret_word}")


if __name__ == "__main__":
    play_hangman(secret_word="FUNCTION")
