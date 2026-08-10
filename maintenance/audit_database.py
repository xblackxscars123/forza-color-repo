import json
import sys
from collections import Counter, defaultdict

def load_json(path):
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)

def main():
    print("=" * 80)
    print("FORZA COLOR DATABASE AUDIT")
    print("=" * 80)
    
    # Load main database
    print("\n[1] Loading carColors.json...")
    colors = load_json('public/carColors.json')
    print(f"    Total entries: {len(colors)}")
    
    # Analyze structure
    print("\n[2] Analyzing structure...")
    makes = Counter()
    color_types = Counter()
    years = Counter()
    models = Counter()
    missing_year = 0
    missing_model = 0
    missing_color1 = 0
    missing_color2 = 0
    
    for c in colors:
        make = c.get('make', 'UNKNOWN')
        makes[make] += 1
        color_types[c.get('colorType', 'UNKNOWN')] += 1
        
        year = c.get('year')
        if year is None:
            missing_year += 1
        else:
            # Handle both int and str years
            try:
                year_int = int(year)
            except (ValueError, TypeError):
                year_int = None
            if year_int is not None:
                years[year_int] += 1
            else:
                missing_year += 1
        
        model = c.get('model', '')
        if not model:
            missing_model += 1
        else:
            models[model] += 1
        
        if not c.get('color1'):
            missing_color1 += 1
        if not c.get('color2'):
            missing_color2 += 1
    
    print(f"\n    Makes: {len(makes)}")
    print(f"    Color Types: {dict(color_types)}")
    print(f"    Years range: {min(years.keys()) if years else 'N/A'} - {max(years.keys()) if years else 'N/A'}")
    print(f"    Entries with year: {len(colors) - missing_year}")
    print(f"    Entries missing year: {missing_year}")
    print(f"    Entries with model: {len(colors) - missing_model}")
    print(f"    Entries missing model: {missing_model}")
    print(f"    Entries missing color1: {missing_color1}")
    print(f"    Entries missing color2: {missing_color2}")
    
    # Top makes
    print("\n[3] Top 30 Makes:")
    for make, count in makes.most_common(30):
        print(f"    {make}: {count}")
    
    # Year distribution
    print("\n[4] Year distribution (2020-2026 focus):")
    for year in sorted(years.keys()):
        if 2020 <= year <= 2026:
            print(f"    {year}: {years[year]}")
    
    # Years before 2020
    pre_2020 = sum(v for k, v in years.items() if k < 2020)
    print(f"\n    Pre-2020 entries: {pre_2020}")
    
    # Check for 2020-2026 entries
    recent = {k: v for k, v in years.items() if 2020 <= k <= 2026}
    print(f"    2020-2026 entries: {sum(recent.values())}")
    
    # List all makes with 2020-2026 entries
    print("\n[5] Makes with 2020-2026 entries:")
    recent_makes = defaultdict(list)
    for c in colors:
        year = c.get('year')
        try:
            year_int = int(year) if year else None
        except (ValueError, TypeError):
            year_int = None
        if year_int and 2020 <= year_int <= 2026:
            recent_makes[c.get('make', 'UNKNOWN')].append(c.get('colorName', 'UNKNOWN'))
    
    for make in sorted(recent_makes.keys()):
        print(f"    {make}: {len(recent_makes[make])} colors")
    
    # Check for colors with no year that might be recent
    print("\n[6] Colors with no year (potential 2020-2026 candidates):")
    no_year_makes = Counter()
    for c in colors:
        if c.get('year') is None:
            no_year_makes[c.get('make', 'UNKNOWN')] += 1
    
    for make, count in no_year_makes.most_common(20):
        print(f"    {make}: {count}")
    
    # Sample entries from 2020-2026
    print("\n[7] Sample 2020-2026 entries:")
    count = 0
    for c in colors:
        year = c.get('year')
        try:
            year_int = int(year) if year else None
        except (ValueError, TypeError):
            year_int = None
        if year_int and 2020 <= year_int <= 2026:
            print(f"    {c.get('make')} {c.get('model', '')} {c.get('colorName')} ({year})")
            count += 1
            if count >= 50:
                break
    
    # Check for specific recent models
    print("\n[8] Checking for recent models (2020+):")
    recent_models = ['Cybertruck', 'R1T', 'R1S', 'EV6', 'IONIQ 5', 'IONIQ 6', 'Model 3', 'Model Y',
                     'Model S', 'Model X', 'Roadster', 'Lucid', 'Air', 'Gravity', 'F-150 Lightning',
                     'Mustang Mach-E', 'Bronco', 'Wrangler', 'Grand Cherokee', 'Defender', 'G-Class',
                     'G63', 'AMG', 'M4', 'M3', 'RS6', 'RS7', 'GT-R', 'Supra', 'GR86', 'BRZ',
                     'C8', 'Corvette', 'Huracan', 'Revuelto', 'SF90', '296', 'Purosangue',
                     'Urus', 'Bentayga', 'Cullinan', 'Ghost', 'Phantom', 'DB12', 'Vantage',
                     'Emira', 'Evora', 'Artura', '750S', 'GT4', 'Spyder', 'Cayenne', 'Macan',
                     'Taycan', 'Panamera', '911', '718', 'Cayman', 'Boxster', 'Aventador',
                     'Countach', 'Diablo', 'Murcielago', 'Gallardo', 'Sian', 'Centenario',
                     'Veneno', 'Jesko', 'Agera', 'One:1', 'Regera', 'Gemera', 'CCXR',
                     'Chiron', 'Veyron', 'Divo', 'La Voiture Noire', 'Centodieci', 'Bolide',
                     'Valkyrie', 'Valhalla', 'Speedtail', 'Elva', 'Senna', 'P1', '720S',
                     '765LT', 'GT', 'F8', '488', '458', '812', 'Roma', 'Portofino',
                     'GTC4Lusso', 'FF', 'California', 'Testarossa', 'F40', 'F50', 'Enzo',
                     'LaFerrari', 'Daytona SP3', 'Monza SP2', 'Omologato', 'FXX-K']
    
    for model in recent_models:
        found = [c for c in colors if model.lower() in c.get('model', '').lower()]
        if found:
            print(f"    {model}: {len(found)} entries")
    
    # Check color types breakdown for 2020-2026
    print("\n[9] Color types for 2020-2026 entries:")
    recent_types = Counter()
    for c in colors:
        year = c.get('year')
        try:
            year_int = int(year) if year else None
        except (ValueError, TypeError):
            year_int = None
        if year_int and 2020 <= year_int <= 2026:
            recent_types[c.get('colorType', 'UNKNOWN')] += 1
    print(f"    {dict(recent_types)}")
    
    # Check for specific color names that might be recent
    print("\n[10] Checking for recent color names:")
    recent_color_names = ['Cyber', 'Cyber Orange', 'Cyber Gray', 'Cyber Grey', 'Rivian', 'Forest Green',
                          'Launch Green', 'El Cap Granite', 'Glacier White', 'Midnight', 'Limestone',
                          'Compass Yellow', 'Red Canyon', 'Ocean Coast', 'Black Mountain',
                          'Avalanche', 'Abyss', 'Gravity', 'Quantum', 'Nebula', 'Aurora',
                          'Velocity', 'Rapid', 'Frozen', 'Arctic', 'Glacier', 'Tundra',
                          'Sage', 'Mint', 'Lime', 'Coral', 'Peach', 'Lavender', 'Lilac',
                          'Periwinkle', 'Teal', 'Cyan', 'Magenta', 'Fuchsia', 'Violet',
                          'Indigo', 'Cobalt', 'Sapphire', 'Emerald', 'Jade', 'Olive',
                          'Khaki', 'Sand', 'Beige', 'Cream', 'Ivory', 'Champagne',
                          'Bronze', 'Copper', 'Rust', 'Terracotta', 'Burgundy', 'Maroon',
                          'Crimson', 'Scarlet', 'Ruby', 'Garnet', 'Amethyst', 'Topaz',
                          'Onyx', 'Obsidian', 'Graphite', 'Charcoal', 'Slate', 'Stone',
                          'Pebble', 'Boulder', 'Granite', 'Basalt', 'Lava', 'Magma',
                          'Volcano', 'Ember', 'Inferno', 'Blaze', 'Flame', 'Fire',
                          'Sunset', 'Sunrise', 'Dawn', 'Dusk', 'Twilight', 'Midnight Blue',
                          'Navy', 'Royal', 'Azure', 'Sky', 'Ocean', 'Sea', 'Lagoon',
                          'Reef', 'Coral Reef', 'Tropic', 'Tropical', 'Paradise', 'Island',
                          'Coast', 'Shore', 'Beach', 'Dune', 'Desert', 'Sahara', 'Savanna',
                          'Jungle', 'Rainforest', 'Forest', 'Meadow', 'Field', 'Pasture',
                          'Harvest', 'Autumn', 'Fall', 'Winter', 'Spring', 'Summer']
    
    for name in recent_color_names:
        found = [c for c in colors if name.lower() in c.get('colorName', '').lower()]
        if found:
            print(f"    {name}: {len(found)} entries")

if __name__ == '__main__':
    main()