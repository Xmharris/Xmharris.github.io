def word_repeater():
    print("\n--- Word Repeater ---")
    word = input("Word to repeat: ").strip()
    if not word:
        print("No word entered.")
        return
    while True:
        try:
            times = int(input("How many times? "))
        except ValueError:
            print("Please enter a whole number.")
            continue
        if times < 1:
            print("Please enter a whole number of 1 or more.")
            continue
        break
    print(" | ".join([word] * times) + " 🎉")

if __name__ == "__main__":
    word_repeater()
