import json, re

def load():
    with open('public/carColors.json', 'r', encoding='utf-8') as f:
        return json.load(f)

def save(colors):
    with open('public/carColors.json', 'w', encoding='utf-8') as f:
        json.dump(colors, f, indent=2)
    print(f"Saved {len(colors)} entries")

def main():
    colors = load()
    print(f"Loaded {len(colors)} entries")

    # ========== 1. MAKE NAME NORMALIZATION ==========
    MAKE_FIX = {
        '3M Wraps':'3M','Alfa':'Alfa Romeo','Citroën':'Citroen','FORD':'Ford','Ford Europe':'Ford',
        'Gran Turismo':'Forza','INFINITI':'Infiniti','KIA':'Kia','LEXUS':'Lexus','Land':'Land Rover',
        'Lost Santos Custom':'Forza','Lynk':'Lynk & Co','MINI':'Mini','Mercedes':'Mercedes-Benz',
        'Mercedes-AMG/':'Mercedes-AMG','NISSAN':'Nissan','Rolls':'Rolls-Royce','Rolls Royce':'Rolls-Royce',
        'TOYOTA':'Toyota','Škoda':'Skoda','VVIVID+':'VViViD+','VViViD':'VViViD+','RAM':'Ram',
        'RAM Trucks':'Ram','DODGE/':'Dodge','my own custom paints':'Custom Paints',
        'my own cutom paints':'Custom Paints','\ufeffCOLOR':'Forza','\ufeffExpensive':'Forza','\ufeffPerson':'Forza',
        'David':'David Brown','Denoted':'Forza','Discontinued':'Forza','Faraday':'Faraday Future',
        'General':'General Motors','Gran':'Forza','JR':'JR Motorsports','John':'John Deere',
        'Lost':'Forza','Mercedes-EQ':'Mercedes-Benz','Mercedes-Maybach':'Mercedes-Benz',
        'New':'New Holland','Smart-EQ':'Smart'
    }

    make_fixed = 0
    for c in colors:
        if c.get('make') in MAKE_FIX:
            c['make'] = MAKE_FIX[c['make']]
            make_fixed += 1
    print(f"Fixed {make_fixed} make names")

    # ========== 2. MODEL + YEAR from colorName ==========
    # Format: (make, regex, model, year)
    RULES = [
        # Tesla
        ('Tesla', r'cybertruck', 'Cybertruck', 2024),
        ('Tesla', r'model\s*3', 'Model 3', 2024),
        ('Tesla', r'model\s*y', 'Model Y', 2024),
        ('Tesla', r'model\s*s', 'Model S', 2024),
        ('Tesla', r'model\s*x', 'Model X', 2024),
        ('Tesla', r'roadster', 'Roadster', 2025),
        # Rivian
        ('Rivian', r'r1[ts]', 'R1T', 2022),
        ('Rivian', r'r2', 'R2', 2025),
        ('Rivian', r'r3', 'R3', 2026),
        # Lucid
        ('Lucid', r'air', 'Air', 2022),
        ('Lucid', r'gravity', 'Gravity', 2025),
        # Hyundai
        ('Hyundai', r'ioniq\s*5', 'IONIQ 5', 2021),
        ('Hyundai', r'ioniq\s*6', 'IONIQ 6', 2022),
        ('Hyundai', r'ioniq\s*7', 'IONIQ 7', 2024),
        ('Hyundai', r'kona', 'Kona', 2020),
        ('Hyundai', r'tucson', 'Tucson', 2020),
        ('Hyundai', r'santa\s*fe', 'Santa Fe', 2020),
        ('Hyundai', r'palisade', 'Palisade', 2020),
        ('Hyundai', r'sonata', 'Sonata', 2020),
        ('Hyundai', r'elantra', 'Elantra', 2020),
        ('Hyundai', r'venue', 'Venue', 2020),
        # Kia
        ('Kia', r'ev6', 'EV6', 2021),
        ('Kia', r'ev9', 'EV9', 2023),
        ('Kia', r'ev[345]', 'EV3', 2024),
        ('Kia', r'telluride', 'Telluride', 2020),
        ('Kia', r'sportage', 'Sportage', 2020),
        ('Kia', r'sorento', 'Sorento', 2020),
        ('Kia', r'carnival', 'Carnival', 2020),
        ('Kia', r'niro', 'Niro', 2020),
        ('Kia', r'stinger', 'Stinger', 2020),
        # Genesis
        ('Genesis', r'gv60', 'GV60', 2022),
        ('Genesis', r'gv70', 'GV70', 2021),
        ('Genesis', r'gv80', 'GV80', 2020),
        ('Genesis', r'g\s*80', 'G80', 2020),
        ('Genesis', r'g\s*90', 'G90', 2020),
        # Ford
        ('Ford', r'f-?\s*150\s*lightning', 'F-150 Lightning', 2022),
        ('Ford', r'f-?\s*150', 'F-150', 2020),
        ('Ford', r'mach-?\s*e', 'Mustang Mach-E', 2020),
        ('Ford', r'mustang', 'Mustang', 2020),
        ('Ford', r'bronco\s*sport', 'Bronco Sport', 2020),
        ('Ford', r'bronco', 'Bronco', 2021),
        ('Ford', r'maverick', 'Maverick', 2021),
        ('Ford', r'ranger', 'Ranger', 2020),
        ('Ford', r'explorer', 'Explorer', 2020),
        ('Ford', r'expedition', 'Expedition', 2020),
        ('Ford', r'escape', 'Escape', 2020),
        ('Ford', r'edge', 'Edge', 2020),
        ('Ford', r'super\s*duty', 'Super Duty', 2020),
        ('Ford', r'gt\s*500', 'GT500', 2020),
        ('Ford', r'gt\s*350', 'GT350', 2020),
        # Chevrolet
        ('Chevrolet', r'corvette', 'Corvette', 2020),
        ('Chevrolet', r'silverado\s*ev', 'Silverado EV', 2024),
        ('Chevrolet', r'silverado', 'Silverado', 2020),
        ('Chevrolet', r'colorado', 'Colorado', 2020),
        ('Chevrolet', r'tahoe', 'Tahoe', 2020),
        ('Chevrolet', r'suburban', 'Suburban', 2020),
        ('Chevrolet', r'traverse', 'Traverse', 2020),
        ('Chevrolet', r'equinox\s*ev', 'Equinox EV', 2024),
        ('Chevrolet', r'equinox', 'Equinox', 2020),
        ('Chevrolet', r'blazer\s*ev', 'Blazer EV', 2024),
        ('Chevrolet', r'blazer', 'Blazer', 2020),
        ('Chevrolet', r'trailblazer', 'Trailblazer', 2020),
        ('Chevrolet', r'malibu', 'Malibu', 2020),
        ('Chevrolet', r'camaro', 'Camaro', 2020),
        ('Chevrolet', r'bolt', 'Bolt', 2020),
        # GMC
        ('GMC', r'hummer\s*ev', 'Hummer EV', 2022),
        ('GMC', r'hummer', 'Hummer', 2020),
        ('GMC', r'sierra', 'Sierra', 2020),
        ('GMC', r'canyon', 'Canyon', 2020),
        ('GMC', r'yukon', 'Yukon', 2020),
        ('GMC', r'acadia', 'Acadia', 2020),
        ('GMC', r'terrain', 'Terrain', 2020),
        # Dodge
        ('Dodge', r'charger', 'Charger', 2020),
        ('Dodge', r'challenger', 'Challenger', 2020),
        ('Dodge', r'durango', 'Durango', 2020),
        ('Dodge', r'hornet', 'Hornet', 2023),
        ('Dodge', r'viper', 'Viper', 2020),
        # Jeep
        ('Jeep', r'wrangler', 'Wrangler', 2020),
        ('Jeep', r'gladiator', 'Gladiator', 2020),
        ('Jeep', r'grand\s*cherokee', 'Grand Cherokee', 2021),
        ('Jeep', r'cherokee', 'Cherokee', 2020),
        ('Jeep', r'compass', 'Compass', 2020),
        ('Jeep', r'renegade', 'Renegade', 2020),
        ('Jeep', r'wagoneer', 'Wagoneer', 2021),
        # Toyota
        ('Toyota', r'supra', 'Supra', 2020),
        ('Toyota', r'gr\s*86', 'GR86', 2021),
        ('Toyota', r'gr\s*corolla', 'GR Corolla', 2022),
        ('Toyota', r'corolla', 'Corolla', 2020),
        ('Toyota', r'camry', 'Camry', 2020),
        ('Toyota', r'rav\s*4', 'RAV4', 2020),
        ('Toyota', r'highlander', 'Highlander', 2020),
        ('Toyota', r'4\s*runner', '4Runner', 2020),
        ('Toyota', r'tacoma', 'Tacoma', 2020),
        ('Toyota', r'tundra', 'Tundra', 2020),
        ('Toyota', r'sequoia', 'Sequoia', 2020),
        ('Toyota', r'prius', 'Prius', 2020),
        ('Toyota', r'bz\s*4x', 'bZ4X', 2022),
        ('Toyota', r'crown', 'Crown', 2022),
        ('Toyota', r'land\s*cruiser', 'Land Cruiser', 2021),
        # Honda
        ('Honda', r'civic', 'Civic', 2020),
        ('Honda', r'accord', 'Accord', 2020),
        ('Honda', r'cr-?\s*v', 'CR-V', 2020),
        ('Honda', r'hr-?\s*v', 'HR-V', 2020),
        ('Honda', r'pilot', 'Pilot', 2020),
        ('Honda', r'passport', 'Passport', 2020),
        ('Honda', r'odyssey', 'Odyssey', 2020),
        ('Honda', r'ridgeline', 'Ridgeline', 2020),
        ('Honda', r'prologue', 'Prologue', 2024),
        ('Honda', r'integra', 'Integra', 2022),
        ('Honda', r'nsx', 'NSX', 2020),
        # Nissan
        ('Nissan', r'gt-?\s*r', 'GT-R', 2020),
        ('Nissan', r'400z', '400Z', 2022),
        ('Nissan', r'\bz\b', 'Z', 2022),
        ('Nissan', r'altima', 'Altima', 2020),
        ('Nissan', r'maxima', 'Maxima', 2020),
        ('Nissan', r'sentra', 'Sentra', 2020),
        ('Nissan', r'versa', 'Versa', 2020),
        ('Nissan', r'rogue', 'Rogue', 2020),
        ('Nissan', r'pathfinder', 'Pathfinder', 2020),
        ('Nissan', r'armada', 'Armada', 2020),
        ('Nissan', r'frontier', 'Frontier', 2020),
        ('Nissan', r'titan', 'Titan', 2020),
        ('Nissan', r'kicks', 'Kicks', 2020),
        ('Nissan', r'ariya', 'Ariya', 2022),
        ('Nissan', r'leaf', 'Leaf', 2020),
        ('Nissan', r'murano', 'Murano', 2020),
        # BMW
        ('BMW', r'\bm\s*3\b|\bm3', 'M3', 2020),
        ('BMW', r'\bm\s*4\b|\bm4', 'M4', 2020),
        ('BMW', r'\bm\s*5\b|\bm5', 'M5', 2020),
        ('BMW', r'\bm\s*8\b|\bm8', 'M8', 2020),
        ('BMW', r'\bx\s*[1-7]\b|\bx[1-7]', 'X Series', 2020),
        ('BMW', r'i\s*[4-9]\b|i[4-9]', 'i Series', 2020),
        ('BMW', r'i\s*x\b|ix', 'iX', 2021),
        ('BMW', r'xm', 'XM', 2022),
        ('BMW', r'z\s*4', 'Z4', 2020),
        ('BMW', r'\b3\s*series\b', '3 Series', 2020),
        ('BMW', r'\b5\s*series\b', '5 Series', 2020),
        ('BMW', r'\b7\s*series\b', '7 Series', 2020),
        # Mercedes-Benz
        ('Mercedes-Benz', r'c-?\s*class', 'C-Class', 2020),
        ('Mercedes-Benz', r'e-?\s*class', 'E-Class', 2020),
        ('Mercedes-Benz', r's-?\s*class', 'S-Class', 2020),
        ('Mercedes-Benz', r'g-?\s*class', 'G-Class', 2020),
        ('Mercedes-Benz', r'g\s*63', 'AMG G63', 2020),
        ('Mercedes-Benz', r'amg\s*gt', 'AMG GT', 2020),
        ('Mercedes-Benz', r'amg\s*sl', 'AMG SL', 2021),
        ('Mercedes-Benz', r'amg\s*c\s*63', 'AMG C63', 2022),
        ('Mercedes-Benz', r'gla', 'GLA', 2020),
        ('Mercedes-Benz', r'glb', 'GLB', 2020),
        ('Mercedes-Benz', r'glc', 'GLC', 2020),
        ('Mercedes-Benz', r'gle', 'GLE', 2020),
        ('Mercedes-Benz', r'gls', 'GLS', 2020),
        ('Mercedes-Benz', r'eq[abs]', 'EQ Series', 2020),
        ('Mercedes-Benz', r'eqe|eqs', 'EQE', 2022),
        ('Mercedes-Benz', r'cla', 'CLA', 2020),
        ('Mercedes-Benz', r'cls', 'CLS', 2020),
        # Audi
        ('Audi', r'rs\s*6', 'RS6', 2020),
        ('Audi', r'rs\s*7', 'RS7', 2020),
        ('Audi', r'rs\s*[3-8]\b|rs[3-8]', 'RS Series', 2020),
        ('Audi', r'e-?\s*tron\s*gt', 'e-tron GT', 2021),
        ('Audi', r'q[3-8]\s*e-?\s*tron|q[3-8]\s*etron', 'Q e-tron', 2020),
        ('Audi', r'e-?\s*tron', 'e-tron', 2020),
        ('Audi', r'q[3-8]\b|q[3-8]', 'Q Series', 2020),
        ('Audi', r'a[3-8]\b|a[3-8]', 'A Series', 2020),
        ('Audi', r'\br\s*8\b|\br8', 'R8', 2020),
        # Porsche
        ('Porsche', r'911', '911', 2020),
        ('Porsche', r'718', '718', 2020),
        ('Porsche', r'cayman', 'Cayman', 2020),
        ('Porsche', r'boxster', 'Boxster', 2020),
        ('Porsche', r'cayenne', 'Cayenne', 2020),
        ('Porsche', r'macan', 'Macan', 2020),
        ('Porsche', r'panamera', 'Panamera', 2020),
        ('Porsche', r'taycan', 'Taycan', 2020),
        # Lamborghini
        ('Lamborghini', r'revuelto', 'Revuelto', 2023),
        ('Lamborghini', r'huracan', 'Huracan', 2020),
        ('Lamborghini', r'urus', 'Urus', 2020),
        ('Lamborghini', r'aventador', 'Aventador', 2020),
        ('Lamborghini', r'countach', 'Countach', 2021),
        ('Lamborghini', r'sian|sián', 'Sián', 2020),
        ('Lamborghini', r'centenario', 'Centenario', 2020),
        ('Lamborghini', r'veneno', 'Veneno', 2020),
        # Ferrari
        ('Ferrari', r'sf90', 'SF90', 2020),
        ('Ferrari', r'296', '296', 2021),
        ('Ferrari', r'purosangue', 'Purosangue', 2022),
        ('Ferrari', r'roma', 'Roma', 2020),
        ('Ferrari', r'portofino', 'Portofino', 2020),
        ('Ferrari', r'812', '812', 2020),
        ('Ferrari', r'f\s*8', 'F8', 2020),
        ('Ferrari', r'488', '488', 2020),
        ('Ferrari', r'458', '458', 2020),
        ('Ferrari', r'la\s*ferrari', 'LaFerrari', 2020),
        ('Ferrari', r'daytona\s*sp\s*3', 'Daytona SP3', 2021),
        ('Ferrari', r'\bf\s*40\b', 'F40', 2020),
        ('Ferrari', r'\bf\s*50\b', 'F50', 2020),
        ('Ferrari', r'enzo', 'Enzo', 2020),
        # McLaren
        ('McLaren', r'750s', '750S', 2023),
        ('McLaren', r'720s', '720S', 2020),
        ('McLaren', r'765lt', '765LT', 2020),
        ('McLaren', r'artura', 'Artura', 2021),
        ('McLaren', r'senna', 'Senna', 2020),
        ('McLaren', r'\bp\s*1\b|\bp1', 'P1', 2020),
        ('McLaren', r'speedtail', 'Speedtail', 2020),
        ('McLaren', r'elva', 'Elva', 2020),
        ('McLaren', r'\bgt\b', 'GT', 2020),
    ]

    # Apply model + year rules
    model_filled = 0
    year_filled = 0
    for c in colors:
        if c.get('model') and c.get('model').strip():
            continue  # Skip if model already set
        make = c.get('make', '')
        cn = c.get('colorName', '')
        for rule_make, pattern, model, year in RULES:
            if make == rule_make and re.search(pattern, cn, re.IGNORECASE):
                c['model'] = model
                model_filled += 1
                if not c.get('year'):
                    c['year'] = year
                    year_filled += 1
                break

    print(f"Filled {model_filled} model fields")
    print(f"Filled {year_filled} year fields")

    # ========== 3. Save back ==========
    save(colors)

if __name__ == '__main__':
    main()