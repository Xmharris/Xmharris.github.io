def year_check():
    print("\n--- Year Check ---")
    while True:
        raw = input("Your age: ").strip()
        try:
            age = int(raw)
        except ValueError:
            print("Invalid input. Please enter a whole number.")
            continue
        if age < 0 or age > 150:
            print("Please enter an age between 0 and 150.")
            continue
        break
    print("Next year you will be:", age + 1)

if __name__ == "__main__":
    year_check()
