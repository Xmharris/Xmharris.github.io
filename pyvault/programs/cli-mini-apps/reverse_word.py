def reverse_word():
    print("\n--- Reverse Word ---")
    word = input("Word to reverse: ").strip()
    if not word:
        print("No word entered.")
        return
    print("Reversed:", word[::-1])

if __name__ == "__main__":
    reverse_word()
