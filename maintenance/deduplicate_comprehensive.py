import json
from collections import defaultdict

def load_colors():
    with open('public/carColors.json', 'r', encoding='utf-8') as f:
        return json.load(f)

def save_colors(colors):
    with open('public/carColors.json', 'w', encoding='utf-8') as f:
        json.dump(colors, f, indent=2)
    print(f"Saved {len(colors)} entries")

def normalize_rgb(rgb_str):
    """Normalize RGB string for comparison"""
    if not rgb_str or not isinstance(rgb_str, str):
        return None
    parts = rgb_str.replace('rgb(', '').replace(')', '').split(',')
    if len(parts) != 3:
        return None
    try:
        r, g, b = int(parts[0]), int(parts[1]), int(parts[2])
        # Round to nearest 10 to group similar colors
        r = round(r / 10) * 10
        g = round(g / 10) * 10
        b = round(b / 10) * 10
        return (r, g, b)
    except:
        return None

def normalize_hex(hex_str):
    """Normalize hex color for comparison"""
    if not hex_str or not isinstance(hex_str, str):
        return None
    hex_str = hex_str.lower().strip()
    if not hex_str.startswith('#'):
        return None
    try:
        # Convert to RGB
        h = hex_str.lstrip('#')
        if len(h) == 3:
            h = ''.join([c*2 for c in h])
        r = int(h[0:2], 16)
        g = int(h[2:4], 16)
        b = int(h[4:6], 16)
        # Round to nearest 10
        r = round(r / 10) * 10
        g = round(g / 10) * 10
        b = round(b / 10) * 10
        return (r, g, b)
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

def color_distance_rgb(rgb1, rgb2):
    """Calculate Euclidean distance between two RGB colors"""
    if not rgb1 or not rgb2:
        return float('inf')
    r1, g1, b1 = rgb1
    r2, g2, b2 = rgb2
    return ((r1-r2)**2 + (g1-g2)**2 + (b1-b2)**2) ** 0.5

def is_generic_color(name):
    """Check if color name is generic"""
    generics = ['silver', 'black', 'white', 'red', 'blue', 'grey', 'gray', 
                'green', 'yellow', 'orange', 'purple', 'pink', 'gold', 'bronze']
    name_lower = name.lower()
    return any(g in name_lower for g in generics)

def deduplicate_comprehensive():
    colors = load_colors()
    print(f"Loaded {len(colors)} entries")
    
    # Parse all colors
    parsed = []
    for i, color in enumerate(colors):
        # Try RGB first, then hex, then HSB
        rgb = normalize_rgb(color.get('rgb'))
        hex_val = normalize_hex(color.get('hex'))
        hsb = None
        
        if rgb:
            parsed.append((i, color, ('rgb', rgb)))
        elif hex_val:
            parsed.append((i, color, ('hex', hex_val)))
        else:
            parsed.append((i, color, None))
    
    with_color = [(i, c, t) for i, c, t in parsed if t]
    without_color = [(i, c) for i, c, t in parsed if not t]
    
    print(f"Colors with RGB/Hex/HSB: {len(with_color)}")
    print(f"Colors without color data: {len(without_color)}")
    
    # Group by exact color value
    color_exact = defaultdict(list)
    for i, color, color_type in with_color:
        key = (color_type[0], color_type[1])  # (type, value)
        color_exact[key].append((i, color))
    
    exact_dupes = {k: v for k, v in color_exact.items() if len(v) > 1}
    print(f"\nExact color duplicates: {len(exact_dupes)} groups")
    
    # Similarity threshold
    SIMILARITY_THRESHOLD = 30  # RGB distance threshold
    
    used_indices = set()
    groups = []
    
    # Process exact duplicates first
    for key, entries in exact_dupes.items():
        group = entries[:1]
        used_indices.add(entries[0][0])
        for idx, color in entries[1:]:
            if idx not in used_indices:
                group.append((idx, color))
                used_indices.add(idx)
        if len(group) > 1:
            groups.append(group)
    
    # Process remaining for similarity
    remaining = [(i, c, t) for i, c, t in with_color if i not in used_indices]
    print(f"Remaining colors for similarity check: {len(remaining)}")
    
    for i, (idx1, color1, type1) in enumerate(remaining):
        if idx1 in used_indices:
            continue
        
        group = [(idx1, color1)]
        used_indices.add(idx1)
        name1 = normalize_color_name(color1.get('colorName', ''))
        
        for j, (idx2, color2, type2) in enumerate(remaining[i+1:], i+1):
            if idx2 in used_indices:
                continue
            
            # Calculate distance
            if type1[0] == type2[0]:
                dist = color_distance_rgb(type1[1], type2[1])
            else:
                dist = float('inf')
            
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
            color_val = color.get('rgb') or color.get('hex') or color.get('hsb')
            print(f"  - {color.get('make')} {color.get('colorName')} ({color_val})")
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

if __name__ == '__main__':
    deduplicate_comprehensive()