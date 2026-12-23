def task_list():
    print("\n--- Task List ---")
    tasks = []

    def show():
        if not tasks:
            print("No tasks yet.")
        else:
            for i, t in enumerate(tasks, 1):
                status = "✓" if t["done"] else "✗"
                print(f"{i}. {t['title']} [{status}]")

    while True:
        print("\n1. Add Task\n2. Complete Task\n3. Show Tasks\n4. Exit")
        choice = input("Choose: ").strip()

        if choice == "1":
            title = input("Task title: ").strip()
            if title:
                tasks.append({"title": title, "done": False})
            else:
                print("Task title cannot be empty.")

        elif choice == "2":
            if not tasks:
                print("No tasks yet.")
                continue
            show()
            try:
                idx = int(input("Task number: ").strip()) - 1
            except ValueError:
                print("Please enter a task number.")
                continue
            if 0 <= idx < len(tasks):
                tasks[idx]["done"] = True
            else:
                print("That task number does not exist.")

        elif choice == "3":
            show()

        elif choice == "4":
            break

        else:
            print("Invalid choice. Enter 1, 2, 3 or 4.")

if __name__ == "__main__":
    task_list()
