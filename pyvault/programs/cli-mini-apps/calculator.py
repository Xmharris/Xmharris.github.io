def get_number(prompt):
    while True:
        raw = input(prompt).strip()
        try:
            return float(raw)
        except ValueError:
            print("Invalid number. Please try again.")

def calculator():
    print("\n--- Calculator ---")
    a = get_number("First number: ")

    while True:
        op = input("Operation (+ - * / // %): ").strip()
        if op not in ("+", "-", "*", "/", "//", "%"):
            print("Invalid operator. Choose +, -, *, /, // or %.")
            continue
        b = get_number("Second number: ")
        if op in ("/", "//", "%") and b == 0:
            print("Cannot divide by zero. Choose another operation.")
            continue
        break

    if op == "+":
        result = a + b
    elif op == "-":
        result = a - b
    elif op == "*":
        result = a * b
    elif op == "/":
        result = a / b
    elif op == "//":
        result = a // b
    else:
        result = a % b

    print(f"{a} {op} {b} = {result}")

if __name__ == "__main__":
    calculator()
