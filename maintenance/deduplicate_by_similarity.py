import json
from collections import defaultdict

def load_colors():
    with open('public/carColors.json', 'r', encoding='utf-8') as f:
        return json.load(f)

def save_colors(colors):
    with open('public/carColors.json', 'w', encoding='utf-8') as f:
        json.dump(colors, f, indent=2)
    print(f"Saved {len(colors)} entries")

def parse_hsb(hsb_str):
    """Parse HSB string to tuple"""
    if not hsb_str or not isinstance(hsb_str, str):
        return None
    parts = hsb_str.replace('hsb(', '').replace(')', '').split(',')
    if len(parts) != 3:
        return None
    try:
        h, s, b = int(parts[0]), int(parts[1]), int(parts[2])
        return (h, s, b)
    except:
        return None

def normalize_color_name(name):
    """Normalize color name for comparison"""
    if not name:
        return ''
    name = name.lower().strip()
    # Remove common suffixes/prefixes
    name = name.replace('metallic ', '').replace('metal ', '').replace('pearl ', '')
    name = name.replace('matt', 'matte').replace('mat ', 'matte')
    name = name.replace('solid ', '').replace('premium ', '')
    name = name.replace('exterior ', '').replace('interior ', '')
    return name

def color_distance(hsb1, hsb2):
    """Calculate distance between two HSB colors"""
    if not hsb1 or not hsb2:
        return float('inf')
    h1, s1, b1 = hsb1
    h2, s2, b2 = hsb2
    # Hue distance (circular)
    dh = min(abs(h1 - h2), 360 - abs(h1 - h2))
    ds = abs(s1 - s2)
    db = abs(b1 - b2)
    # Weighted distance
    return dh * 0.5 + ds * 0.3 + db * 0.2

def deduplicate_by_similarity():
    colors = load_colors()
    print(f"Loaded {len(colors)} entries")
    
    # Separate colors with and without HSB
    with_hsb = []
    without_hsb = []
    
    for i, color in enumerate(colors):
        hsb = parse_hsb(color.get('hsb'))
        if hsb:
            with_hsb.append((i, color, hsb))
        else:
            without_hsb.append((i, color))
    
    print(f"Colors with HSB: {len(with_hsb)}")
    print(f"Colors without HSB: {len(without_hsb)}")
    
    # Group similar colors
    # Threshold: colors within distance < 15 are considered similar
    SIMILARITY_THRESHOLD = 15
    
    used_indices = set()
    groups = []
    
    for i, (idx1, color1, hsb1) in enumerate(with_hsb):
        if idx1 in used_indices:
            continue
        
        group = [(idx1, color1, hsb1)]
        used_indices.add(idx1)
        
        for j, (idx2, color2, hsb2) in enumerate(with_hsb[i+1:], i+1):
            if idx2 in used_indices:
                continue
            
            # Check HSB similarity
            dist = color_distance(hsb1, hsb2)
            if dist < SIMILARITY_THRESHOLD:
                # Also check name similarity
                name1 = normalize_color_name(color1.get('colorName', ''))
                name2 = normalize_color_name(color2.get('colorName', ''))
                
                # If names are very similar or one contains the other
                if name1 == name2 or name1 in name2 or name2 in name1:
                    group.append((idx2, color2, hsb2))
                    used_indices.add(idx2)
                # If both are generic colors like "silver", "black", "white"
                elif any(generic in name1 and generic in name2 for generic in ['silver', 'black', 'white', 'red', 'blue', 'grey', 'gray']):
                    group.append((idx2, color2, hsb2))
                    used_indices.add(idx2)
        
        if len(group) > 1:
            groups.append(group)
    
    print(f"\nFound {len(groups)} groups of similar colors")
    
    # Show top groups
    sorted_groups = sorted(groups, key=len, reverse=True)
    print("\nTop 20 most duplicated color groups:")
    for group in sorted_groups[:20]:
        print(f"\nGroup ({len(group)} colors):")
        for idx, color, hsb in group[:3]:
            print(f"  - {color.get('make')} {color.get('colorName')} (HSB: {color.get('hsb')})")
        if len(group) > 3:
            print(f"  ... and {len(group) - 3} more")
    
    # Deduplication: keep first occurrence of each group, remove rest
    indices_to_remove = set()
    for group in groups:
        for idx, color, hsb in group[1:]:
            indices_to_remove.add(idx)
    
    print(f"\nRemoving {len(indices_to_remove)} similar colors...")
    
    # Create new list
    deduped_colors = [c for i, c in enumerate(colors) if i not in indices_to_remove]
    
    print(f"Before: {len(colors)} entries")
    print(f"After: {len(deduped_colors)} entries")
    print(f"Removed: {len(colors) - len(deduped_colors)} similar colors")
    
    # Save
    save_colors(deduped_colors)
    
    # Verify
    with_hsb_after = []
    for i, color in enumerate(deduped_colors):
        hsb = parse_hsb(color.get('hsb'))
        if hsb:
            with_hsb_after.append((i, color, hsb))
    
    # Check remaining duplicates
    used = set()
    remaining_groups = []
    for i, (idx1, color1, hsb1) in enumerate(with_hsb_after):
        if idx1 in used:
            continue
        group = [(idx1, color1, hsb1)]
        used.add(idx1)
        for j, (idx2, color2, hsb2) in enumerate(with_hsb_after[i+1:], i+1):
            if idx2 in used:
                continue
            dist = color_distance(hsb1, hsb2)
            if dist < SIMILARITY_THRESHOLD:
                name1 = normalize_color_name(color1.get('colorName', ''))
                name2 = normalize_color_name(color2.get('colorName', ''))
                if name1 == name2 or name1 in name2 or name2 in name1:
                    group.append((idx2, color2, hsb2))
                    used.add(idx2)
        if len(group) > 1:
            remaining_groups.append(group)
    
    print(f"\nRemaining similar groups: {len(remaining_groups)}")

if __name__ == '__main__':
    deduplicate_by_similarity()