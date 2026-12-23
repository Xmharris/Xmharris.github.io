"""
Number Guessing Game with Binary Search Strategy Hints
Demonstrates interactive console loops, input handling, and math heuristics.
"""

import random
import math

def calculate_max_optimal_attempts(low: int, high: int) -> int:
    """Calculates theoretical binary search bound: ceil(log2(N))."""
    range_size = high - low + 1
    return math.ceil(math.log2(range_size))

def play_game(low: int = 1, high: int = 100, max_attempts: int = 7) -> None:
    secret = random.randint(low, high)
    optimal = calculate_max_optimal_attempts(low, high)
    
    print("=" * 52)
    print("🎯  THE PYTHON NUMBER GUESSING ARENA  🎯")
    print("=" * 52)
    print(f"I have selected a secret integer between {low} and {high}.")
    print(f"Theoretical optimal guesses (Binary Search): {optimal}")
    print(f"You have {max_attempts} attempts. Good luck!\n")
    
    curr_low = low
    curr_high = high
    attempts_used = 0
    
    while attempts_used < max_attempts:
        remaining = max_attempts - attempts_used
        prompt = f"[Attempt {attempts_used + 1}/{max_attempts}] Guess a number ({curr_low} - {curr_high}): "
        
        try:
            raw = input(prompt).strip()
        except EOFError:
            print("\nInput ended. Game stopped.")
            return
        try:
            guess = int(raw)
        except ValueError:
            print("⚠️  Invalid input! Please enter a whole integer.")
            continue
            
        if guess < low or guess > high:
            print(f"⚠️  Please stay within the boundaries: {low} to {high}.")
            continue
            
        attempts_used += 1
        
        if guess == secret:
            print("\n🎉 BINGO! YOU WON! 🎉")
            print(f"You cracked the secret number {secret} in {attempts_used} attempts!")
            return
        elif guess < secret:
            print(f"📈 TOO LOW! The secret number is greater than {guess}.")
            curr_low = max(curr_low, guess + 1)
        else:
            print(f"📉 TOO HIGH! The secret number is less than {guess}.")
            curr_high = min(curr_high, guess - 1)
            
        # Give algorithmic hint
        mid = (curr_low + curr_high) // 2
        print(f"   💡 Binary Search Hint: The optimal next guess is {mid}.\n")
        
    print("=" * 52)
    print(f"💀 GAME OVER! You ran out of attempts.")
    print(f"The secret number was: {secret}")
    print("=" * 52)


if __name__ == "__main__":
    play_game()
