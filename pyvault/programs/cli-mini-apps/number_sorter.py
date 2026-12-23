def number_sorter():
    print("\n--- Number Sorter ---")
    while True:
        raw = input("Enter numbers separated by spaces: ")
        parts = raw.split()
        if not parts:
            print("Please enter at least one number.")
            continue
        try:
            nums = [int(n) for n in parts]
        except ValueError:
            print("Please enter whole numbers only, separated by spaces.")
            continue
        break
    print("Sorted:", sorted(nums))

if __name__ == "__main__":
    number_sorter()
