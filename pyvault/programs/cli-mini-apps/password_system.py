import hashlib
import random
import string

def hash_pw(password):
    return hashlib.sha256(password.encode()).hexdigest()

def generate_pw(length=8):
    chars = string.ascii_letters + string.digits + "!@#$*"
    return ''.join(random.choice(chars) for _ in range(length))

def create_password():
    while True:
        print("1. Create your own password")
        print("2. Generate a password")
        choice = input("Choose: ").strip()

        if choice == "1":
            password = input("Enter your password: ")
            if password:
                return password
            print("Password cannot be empty.")
            continue

        if choice == "2":
            try:
                raw_length = input("Password length (default 8): ").strip()
                length = int(raw_length) if raw_length else 8
            except ValueError:
                print("Invalid length. Using 8.")
                length = 8
            if length < 4:
                print("Length must be at least 4. Using 8.")
                length = 8
            pw = generate_pw(length)
            print("Generated password:", pw)
            return pw

        print("Invalid choice. Please enter 1 or 2.")

def password_system():
    print("\n--- Password System ---")
    stored = hash_pw(create_password())

    attempt = input("Enter your password: ")
    if hash_pw(attempt) == stored:
        print("Access Granted")
    else:
        print("Access Denied")

if __name__ == "__main__":
    password_system()
