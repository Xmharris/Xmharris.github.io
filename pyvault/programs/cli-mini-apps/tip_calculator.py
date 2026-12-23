def get_amount(prompt, allow_zero=True):
    while True:
        raw = input(prompt).strip().lstrip("$")
        try:
            value = float(raw)
        except ValueError:
            print("Invalid input. Please enter a number.")
            continue
        if value < 0 or (not allow_zero and value == 0):
            print("Please enter a positive number.")
            continue
        return value

def get_rate(prompt):
    """Accepts a percent (8) or a decimal (0.08)."""
    value = get_amount(prompt)
    return value / 100 if value > 1 else value

def tip_calculator():
    print("\n--- Tip Calculator ---")
    meal = get_amount("Meal price: ", allow_zero=False)
    tax = get_rate("Tax rate (% or decimal): ")
    discount = get_rate("Discount (% or decimal): ")
    tip = get_rate("Tip (% or decimal): ")

    tax_amount = meal * tax
    discount_amount = (meal + tax_amount) * discount
    tip_amount = meal * tip
    total = meal + tax_amount - discount_amount + tip_amount

    print(f"Subtotal: ${meal:.2f}")
    print(f"Tax: ${tax_amount:.2f}")
    print(f"Discount: ${discount_amount:.2f}")
    print(f"Tip: ${tip_amount:.2f}")
    print(f"Total: ${total:.2f}")

if __name__ == "__main__":
    tip_calculator()
