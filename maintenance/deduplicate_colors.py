import json
from collections import defaultdict

def load_colors():
    with open('public/carColors.json', 'r', encoding='utf-8') as f:
        return json.load(f)

def save_colors(colors):
    with open('public/carColors.json', 'w', encoding='utf-8') as f:
        json.dump(colors, f, indent=2)
    print(f"Saved {len(colors)} entries")

def normalize_hsb(hsb_str):
    """Normalize HSB string for comparison"""
    if not hsb_str or not isinstance(hsb_str, str):
        return None
    # Extract numbers from hsb(h,s,b) format
    parts = hsb_str.replace('hsb(', '').replace(')', '').split(',')
    if len(parts) != 3:
        return None
    try:
        h, s, b = int(parts[0]), int(parts[1]), int(parts[2])
        # Round to nearest 5 to group similar colors
        h = round(h / 5) * 5
        s = round(s / 5) * 5
        b = round(b / 5) * 5
        return (h, s, b)
    except:
        return None

def deduplicate():
    colors = load_colors()
    print(f"Loaded {len(colors)} entries")
    
    # Group by normalized HSB
    hsb_groups = defaultdict(list)
    no_hsb = []
    
    for i, color in enumerate(colors):
        hsb = color.get('hsb')
        if hsb:
            norm_hsb = normalize_hsb(hsb)
            if norm_hsb:
                hsb_groups[norm_hsb].append((i, color))
            else:
                no_hsb.append((i, color))
        else:
            no_hsb.append((i, color))
    
    print(f"\nTotal unique HSB groups: {len(hsb_groups)}")
    print(f"Colors without HSB: {len(no_hsb)}")
    
    # Find duplicates (groups with more than 1 color)
    duplicates = {k: v for k, v in hsb_groups.items() if len(v) > 1}
    print(f"HSB groups with duplicates: {len(duplicates)}")
    
    # Show top duplicate groups
    sorted_groups = sorted(duplicates.items(), key=lambda x: len(x[1]), reverse=True)
    print("\nTop 20 most duplicated HSB values:")
    for hsb, entries in sorted_groups[:20]:
        print(f"  HSB {hsb}: {len(entries)} colors")
        for idx, (i, color) in enumerate(entries[:3]):
            print(f"    - {color.get('make')} {color.get('colorName')} ({color.get('model')})")
        if len(entries) > 3:
            print(f"    ... and {len(entries) - 3} more")
    
    # Deduplication strategy: keep first occurrence, remove rest
    indices_to_remove = set()
    
    for hsb, entries in duplicates.items():
        # Keep the first one, mark others for removal
        for i, (idx, color) in enumerate(entries[1:], 1):
            indices_to_remove.add(idx)
    
    print(f"\nRemoving {len(indices_to_remove)} duplicate colors...")
    
    # Create new list without duplicates
    deduped_colors = [c for i, c in enumerate(colors) if i not in indices_to_remove]
    
    print(f"Before: {len(colors)} entries")
    print(f"After: {len(deduped_colors)} entries")
    print(f"Removed: {len(colors) - len(deduped_colors)} duplicates")
    
    # Save
    save_colors(deduped_colors)
    
    # Verify
    hsb_groups_after = defaultdict(list)
    for color in deduped_colors:
        hsb = color.get('hsb')
        if hsb:
            norm_hsb = normalize_hsb(hsb)
            if norm_hsb:
                hsb_groups_after[norm_hsb].append(color)
    
    duplicates_after = {k: v for k, v in hsb_groups_after.items() if len(v) > 1}
    print(f"\nRemaining duplicate groups: {len(duplicates_after)}")
    
    # Show remaining duplicates
    if duplicates_after:
        print("\nRemaining duplicates (showing top 10):")
        sorted_after = sorted(duplicates_after.items(), key=lambda x: len(x[1]), reverse=True)
        for hsb, entries in sorted_after[:10]:
            print(f"  HSB {hsb}: {len(entries)} colors")
            for color in entries[:3]:
                print(f"    - {color.get('make')} {color.get('colorName')}")

if __name__ == '__main__':
    deduplicate()