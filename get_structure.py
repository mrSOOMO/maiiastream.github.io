import os

def generate_tree(startpath):
    output = []
    # Папки, которые стоит игнорировать
    exclude = {'.git', 'node_modules', '__pycache__', '.vscode'}

    for root, dirs, files in os.walk(startpath):
        # Удаляем исключенные папки из списка обхода
        dirs[:] = [d for d in dirs if d not in exclude]

        level = root.replace(startpath, '').count(os.sep)
        indent = ' ' * 4 * (level)
        output.append(f'{indent}{os.path.basename(root)}/')

        subindent = ' ' * 4 * (level + 1)
        for f in files:
            if f != 'get_structure.py': # Не записываем сам скрипт
                output.append(f'{subindent}{f}')

    return "\n".join(output)

if __name__ == "__main__":
    current_dir = os.getcwd()
    tree = generate_tree(current_dir)

    with open("project_structure.txt", "w", encoding="utf-8") as f:
        f.write(tree)

    print("Готово! Структура сохранена в файл project_structure.txt")