import os

def replace_in_files(directory, old, new):
    for root, dirs, files in os.walk(directory):
        if 'node_modules' in root or '.git' in root:
            continue
        for file in files:
            if file.endswith(('.js', '.jsx', '.css', '.html')):
                filepath = os.path.join(root, file)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                if old in content:
                    content = content.replace(old, new)
                    # Handle some edge cases if needed
                    content = content.replace('shadow-warm-soft', 'shadow-pro-soft')
                    content = content.replace('shadow-warm-md', 'shadow-pro-md')
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print(f"Updated {filepath}")

replace_in_files('/run/media/zoro0x1/Hard Disk Drive/MyPrograms/Gwen/frontend/src', 'warm-', 'pro-')
replace_in_files('/run/media/zoro0x1/Hard Disk Drive/MyPrograms/Gwen/frontend/src', 'bg-warm', 'bg-pro')
replace_in_files('/run/media/zoro0x1/Hard Disk Drive/MyPrograms/Gwen/frontend/src', 'text-warm', 'text-pro')
replace_in_files('/run/media/zoro0x1/Hard Disk Drive/MyPrograms/Gwen/frontend/src', 'border-warm', 'border-pro')
