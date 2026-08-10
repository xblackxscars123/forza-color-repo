import json
from collections import defaultdict

def load_colors():
    with open('public/carColors.json', 'r', encoding='utf-8') as f:
        return json.load(f)

def save_colors(colors):
    with open('public/carColors.json', 'w', encoding='utf-8') as f:
        json.dump(colors, f, indent=2)
    print(f"Saved {len(colors)} entries")

def normalize_color_name(name):
    """Normalize color name for comparison"""
    if not name:
        return ''
    name = name.lower().strip()
    # Remove common descriptors
    for prefix in ['metallic ', 'metal ', 'pearl ', 'matt', 'matte ', 'solid ', 
                   'premium ', 'exterior ', 'interior ', 'flat ', 'satin ',
                   'standard ', 'optional ', 'factory ']:
        name = name.replace(prefix, '')
    # Remove manufacturer suffixes
    for suffix in [' by ford', ' by chevrolet', ' by toyota', ' by honda',
                   ' by nissan', ' by bmw', ' by mercedes', ' by audi']:
        name = name.replace(suffix, '')
    return name.strip()

def deduplicate_by_name():
    colors = load_colors()
    print(f"Loaded {len(colors)} entries")
    
    # Group by normalized color name
    name_groups = defaultdict(list)
    
    for i, color in enumerate(colors):
        name = normalize_color_name(color.get('colorName', ''))
        if name:
            # Also consider make + type for grouping
            make = color.get('make', '')
            color_type = color.get('type', '')
            key = (name, make, color_type)
            name_groups[key].append((i, color))
    
    # Find duplicates
    duplicates = {k: v for k, v in name_groups.items() if len(v) > 1}
    print(f"\nFound {len(duplicates)} duplicate groups by name")
    
    # Show top groups
    sorted_groups = sorted(duplicates.items(), key=lambda x: len(x[1]), reverse=True)
    print("\nTop 20 most duplicated color names:")
    for (name, make, ctype), entries in sorted_groups[:20]:
        print(f"\n'{name}' by {make} ({ctype}) - {len(entries)} entries:")
        for idx, color in entries[:3]:
            print(f"  - ID {color.get('id')}: {color.get('make')} {color.get('colorName')} ({color.get('model')})")
        if len(entries) > 3:
            print(f"  ... and {len(entries) - 3} more")
    
    # Remove duplicates - keep first occurrence
    indices_to_remove = set()
    for key, entries in duplicates.items():
        for idx, color in entries[1:]:
            indices_to_remove.add(idx)
    
    print(f"\nRemoving {len(indices_to_remove)} duplicate entries...")
    
    deduped_colors = [c for i, c in enumerate(colors) if i not in indices_to_remove]
    
    print(f"Before: {len(colors)} entries")
    print(f"After: {len(deduped_colors)} entries")
    print(f"Removed: {len(colors) - len(deduped_colors)} duplicates")
    
    save_colors(deduped_colors)

if __name__ == '__main__':
    deduplicate_by_name()