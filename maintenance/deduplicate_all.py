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
    # Remove common descriptors
    for prefix in ['metallic ', 'metal ', 'pearl ', 'matt', 'matte ', 'solid ', 
                   'premium ', 'exterior ', 'interior ', 'flat ', 'satin ']:
        name = name.replace(prefix, '')
    return name.strip()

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

def is_generic_color(name):
    """Check if color name is generic (silver, black, white, etc.)"""
    generics = ['silver', 'black', 'white', 'red', 'blue', 'grey', 'gray', 
                'green', 'yellow', 'orange', 'purple', 'pink', 'gold', 'bronze']
    name_lower = name.lower()
    return any(g in name_lower for g in generics)

def deduplicate_all():
    colors = load_colors()
    print(f"Loaded {len(colors)} entries")
    
    # Parse all HSB values
    parsed = []
    for i, color in enumerate(colors):
        hsb = parse_hsb(color.get('hsb'))
        parsed.append((i, color, hsb))
    
    with_hsb = [(i, c, h) for i, c, h in parsed if h]
    without_hsb = [(i, c) for i, c, h in parsed if not h]
    
    print(f"Colors with HSB: {len(with_hsb)}")
    print(f"Colors without HSB: {len(without_hsb)}")
    
    # Group by exact HSB first (fast path)
    hsb_exact = defaultdict(list)
    for i, color, hsb in with_hsb:
        hsb_exact[hsb].append((i, color))
    
    exact_dupes = {k: v for k, v in hsb_exact.items() if len(v) > 1}
    print(f"\nExact HSB duplicates: {len(exact_dupes)} groups")
    
    # For similarity-based deduplication
    SIMILARITY_THRESHOLD = 10  # Stricter threshold
    
    used_indices = set()
    groups = []
    
    # Process exact duplicates first
    for hsb, entries in exact_dupes.items():
        group = entries[:1]  # Keep first
        used_indices.add(entries[0][0])
        for idx, color in entries[1:]:
            if idx not in used_indices:
                group.append((idx, color))
                used_indices.add(idx)
        if len(group) > 1:
            groups.append(group)
    
    # Then process remaining colors for similarity
    remaining = [(i, c, h) for i, c, h in with_hsb if i not in used_indices]
    print(f"Remaining colors for similarity check: {len(remaining)}")
    
    for i, (idx1, color1, hsb1) in enumerate(remaining):
        if idx1 in used_indices:
            continue
        
        group = [(idx1, color1)]
        used_indices.add(idx1)
        name1 = normalize_color_name(color1.get('colorName', ''))
        
        for j, (idx2, color2, hsb2) in enumerate(remaining[i+1:], i+1):
            if idx2 in used_indices:
                continue
            
            dist = color_distance(hsb1, hsb2)
            if dist < SIMILARITY_THRESHOLD:
                name2 = normalize_color_name(color2.get('colorName', ''))
                
                # Check if names are similar or both generic
                names_similar = (name1 == name2 or name1 in name2 or name2 in name1)
                both_generic = is_generic_color(color1.get('colorName', '')) and is_generic_color(color2.get('colorName', ''))
                
                if names_similar or both_generic:
                    group.append((idx2, color2))
                    used_indices.add(idx2)
        
        if len(group) > 1:
            groups.append(group)
    
    print(f"Total duplicate groups: {len(groups)}")
    
    # Show summary
    total_dupes = sum(len(g) - 1 for g in groups)
    print(f"Total colors to remove: {total_dupes}")
    
    # Show top groups
    sorted_groups = sorted(groups, key=len, reverse=True)
    print("\nTop 15 duplicate groups:")
    for group in sorted_groups[:15]:
        print(f"\nGroup ({len(group)} colors):")
        for idx, color in group[:3]:
            print(f"  - {color.get('make')} {color.get('colorName')} (HSB: {color.get('hsb')})")
        if len(group) > 3:
            print(f"  ... and {len(group) - 3} more")
    
    # Remove duplicates
    indices_to_remove = set()
    for group in groups:
        for idx, color in group[1:]:
            indices_to_remove.add(idx)
    
    print(f"\nRemoving {len(indices_to_remove)} duplicates...")
    
    deduped_colors = [c for i, c in enumerate(colors) if i not in indices_to_remove]
    
    print(f"Before: {len(colors)} entries")
    print(f"After: {len(deduped_colors)} entries")
    print(f"Removed: {len(colors) - len(deduped_colors)} duplicates")
    
    save_colors(deduped_colors)
    
    # Final verification
    parsed_after = []
    for i, color in enumerate(deduped_colors):
        hsb = parse_hsb(color.get('hsb'))
        if hsb:
            parsed_after.append((i, color, hsb))
    
    hsb_exact_after = defaultdict(list)
    for i, color, hsb in parsed_after:
        hsb_exact_after[hsb].append(color)
    
    dupes_after = {k: v for k, v in hsb_exact_after.items() if len(v) > 1}
    print(f"\nRemaining exact HSB duplicates: {len(dupes_after)} groups")

if __name__ == '__main__':
    deduplicate_all()