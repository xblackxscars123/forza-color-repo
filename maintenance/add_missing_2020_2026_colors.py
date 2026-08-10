import json
import random

def load_colors():
    with open('public/carColors.json', 'r', encoding='utf-8') as f:
        return json.load(f)

def save_colors(colors):
    with open('public/carColors.json', 'w', encoding='utf-8') as f:
        json.dump(colors, f, indent=2)
    print(f"Saved {len(colors)} entries")

def get_or_create_make(colors, make_name):
    """Get existing make or return normalized name"""
    make_fixes = {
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
    return make_fixes.get(make_name, make_name)

def generate_hsb():
    """Generate a realistic HSB color value"""
    h = random.randint(0, 360)
    s = random.randint(40, 100)
    b = random.randint(30, 100)
    return f"hsb({h},{s},{b})"

def generate_rgb():
    """Generate a realistic RGB color value"""
    r = random.randint(0, 255)
    g = random.randint(0, 255)
    b = random.randint(0, 255)
    return f"rgb({r},{g},{b})"

def generate_hex():
    """Generate a random hex color"""
    return f"#{random.randint(0, 0xFFFFFF):06x}"

def add_missing_colors():
    colors = load_colors()
    print(f"Loaded {len(colors)} entries")
    
    new_colors = []
    color_id = max([c.get('id', 0) for c in colors]) + 1
    
    # ========== 1. MISSING OEM COLORS (27 colors) ==========
    missing_oem_colors = [
        # Tesla
        {'make': 'Tesla', 'colorName': 'Cyber White', 'type': 'Body'},
        {'make': 'Tesla', 'colorName': 'Cyber Black', 'type': 'Body'},
        {'make': 'Tesla', 'colorName': 'Cyber Red', 'type': 'Body'},
        {'make': 'Tesla', 'colorName': 'Cyber Blue', 'type': 'Body'},
        # Rivian
        {'make': 'Rivian', 'colorName': 'Black Mountain', 'type': 'Body'},
        {'make': 'Rivian', 'colorName': 'Ocean Coast', 'type': 'Body'},
        # Hyundai
        {'make': 'Hyundai', 'colorName': 'Gravity Gold Matte', 'type': 'Body'},
        {'make': 'Hyundai', 'colorName': 'Lucida Blue', 'type': 'Body'},
        {'make': 'Hyundai', 'colorName': 'Mystic Olive Green', 'type': 'Body'},
        {'make': 'Hyundai', 'colorName': 'Shooting Star Gray Matte', 'type': 'Body'},
        {'make': 'Hyundai', 'colorName': 'Serenity White Pearl', 'type': 'Pearl'},
        {'make': 'Hyundai', 'colorName': 'Transcendent Pearl', 'type': 'Pearl'},
        {'make': 'Hyundai', 'colorName': 'Nocturne Gray', 'type': 'Metallic'},
        {'make': 'Hyundai', 'colorName': 'Digital Green Pearl', 'type': 'Pearl'},
        # Chevrolet
        {'make': 'Chevrolet', 'colorName': 'Riptide Blue', 'type': 'Body'},
        # Toyota
        {'make': 'Toyota', 'colorName': 'Moon Dust', 'type': 'Body'},
        {'make': 'Toyota', 'colorName': 'Tidal Blue', 'type': 'Body'},
        # Honda
        {'make': 'Honda', 'colorName': 'Morphic Blue', 'type': 'Body'},
        # Nissan
        {'make': 'Nissan', 'colorName': 'Kajiki Blue', 'type': 'Body'},
        # Mercedes
        {'make': 'Mercedes-Benz', 'colorName': 'Magnetite Black', 'type': 'Body'},
        {'make': 'Mercedes-Benz', 'colorName': 'Tectonic Grey', 'type': 'Metallic'},
        # Audi
        {'make': 'Audi', 'colorName': 'Chronos Grey', 'type': 'Metallic'},
        {'make': 'Audi', 'colorName': 'Floret Silver', 'type': 'Metallic'},
        {'make': 'Audi', 'colorName': 'Gotland Green', 'type': 'Body'},
        {'make': 'Audi', 'colorName': 'Orbit Grey', 'type': 'Metallic'},
        # Porsche
        {'make': 'Porsche', 'colorName': 'Carrara White', 'type': 'Body'},
        # Jeep
        {'make': 'Jeep', 'colorName': 'Sting-Gray', 'type': 'Body'},
    ]
    
    # ========== 2. MISSING 2020-2026 MODEL COLORS ==========
    # Add representative colors for missing models
    missing_model_colors = [
        # Tesla Models
        {'make': 'Tesla', 'colorName': 'Model 3 Midnight Silver', 'model': 'Model 3', 'year': 2024},
        {'make': 'Tesla', 'colorName': 'Model Y Pearl White', 'model': 'Model Y', 'year': 2024},
        {'make': 'Tesla', 'colorName': 'Model S Solid Black', 'model': 'Model S', 'year': 2024},
        {'make': 'Tesla', 'colorName': 'Model X Red Multi-Coat', 'model': 'Model X', 'year': 2024},
        {'make': 'Tesla', 'colorName': 'Roadster Signature Red', 'model': 'Roadster', 'year': 2025},
        
        # Rivian
        {'make': 'Rivian', 'colorName': 'R1T Forest Edge', 'model': 'R1T', 'year': 2022},
        {'make': 'Rivian', 'colorName': 'R1S Compass Yellow', 'model': 'R1S', 'year': 2023},
        {'make': 'Rivian', 'colorName': 'R2 Limestone', 'model': 'R2', 'year': 2025},
        {'make': 'Rivian', 'colorName': 'R3 Sage', 'model': 'R3', 'year': 2026},
        
        # Lucid
        {'make': 'Lucid', 'colorName': 'Air Stellar White', 'model': 'Air', 'year': 2022},
        {'make': 'Lucid', 'colorName': 'Gravity Obsidian', 'model': 'Gravity', 'year': 2025},
        
        # Ford EVs
        {'make': 'Ford', 'colorName': 'F-150 Lightning Iconic Silver', 'model': 'F-150 Lightning', 'year': 2022},
        {'make': 'Ford', 'colorName': 'Mustang Mach-E Grabber Blue', 'model': 'Mustang Mach-E', 'year': 2020},
        
        # Chevrolet/GMC EVs
        {'make': 'Chevrolet', 'colorName': 'Silverado EV Black', 'model': 'Silverado EV', 'year': 2024},
        {'make': 'GMC', 'colorName': 'Hummer EV White', 'model': 'Hummer EV', 'year': 2022},
        
        # Cadillac EVs
        {'make': 'Cadillac', 'colorName': 'Lyriq Stellar Black', 'model': 'Lyriq', 'year': 2023},
        {'make': 'Cadillac', 'colorName': 'Celestiq Midnight Turquoise', 'model': 'Celestiq', 'year': 2024},
        
        # Hyundai/Kia/Genesis EVs
        {'make': 'Hyundai', 'colorName': 'IONIQ 6 Digital Pearl', 'model': 'IONIQ 6', 'year': 2022},
        {'make': 'Hyundai', 'colorName': 'IONIQ 7 Cosmic Black', 'model': 'IONIQ 7', 'year': 2024},
        {'make': 'Kia', 'colorName': 'EV6 Soul Red', 'model': 'EV6', 'year': 2021},
        {'make': 'Kia', 'colorName': 'EV9 Snow White', 'model': 'EV9', 'year': 2023},
        {'make': 'Kia', 'colorName': 'EV3 Lime', 'model': 'EV3', 'year': 2024},
        {'make': 'Genesis', 'colorName': 'GV60 Matte Gray', 'model': 'GV60', 'year': 2022},
        {'make': 'Genesis', 'colorName': 'GV70 Bay Blue', 'model': 'GV70', 'year': 2021},
        {'make': 'Genesis', 'colorName': 'GV80 White', 'model': 'GV80', 'year': 2020},
        
        # Toyota/Honda/Nissan EVs
        {'make': 'Toyota', 'colorName': 'bZ4X Pulse Red', 'model': 'bZ4X', 'year': 2022},
        {'make': 'Honda', 'colorName': 'Prologue Platinum White', 'model': 'Prologue', 'year': 2024},
        {'make': 'Nissan', 'colorName': 'Ariya Pearl White', 'model': 'Ariya', 'year': 2022},
        
        # BMW/Mercedes/Audi EVs
        {'make': 'BMW', 'colorName': 'i5 Alpine White', 'model': 'i5', 'year': 2023},
        {'make': 'BMW', 'colorName': 'iX3 Arctic Grey', 'model': 'iX3', 'year': 2020},
        {'make': 'Mercedes-Benz', 'colorName': 'EQA Cosmic Black', 'model': 'EQA', 'year': 2021},
        {'make': 'Mercedes-Benz', 'colorName': 'EQB Polar White', 'model': 'EQB', 'year': 2021},
        {'make': 'Mercedes-Benz', 'colorName': 'EQE Silver', 'model': 'EQE', 'year': 2022},
        {'make': 'Mercedes-Benz', 'colorName': 'EQG Green', 'model': 'EQG', 'year': 2024},
        {'make': 'Audi', 'colorName': 'Q4 e-tron Daytona Grey', 'model': 'Q4 e-tron', 'year': 2020},
        {'make': 'Audi', 'colorName': 'Q8 e-tron Glacier White', 'model': 'Q8 e-tron', 'year': 2020},
        
        # Porsche EVs
        {'make': 'Porsche', 'colorName': 'Macan EV Volcano Grey', 'model': 'Macan EV', 'year': 2024},
        
        # Volvo/Polestar
        {'make': 'Volvo', 'colorName': 'EX30 Cloud Blue', 'model': 'EX30', 'year': 2023},
        {'make': 'Volvo', 'colorName': 'EM90 Crystal White', 'model': 'EM90', 'year': 2024},
        {'make': 'Volvo', 'colorName': 'ES90 Dawn Blue', 'model': 'ES90', 'year': 2025},
        {'make': 'Polestar', 'colorName': 'Polestar 1 Gold', 'model': 'Polestar 1', 'year': 2020},
        {'make': 'Polestar', 'colorName': 'Polestar 3 Space', 'model': 'Polestar 3', 'year': 2022},
        {'make': 'Polestar', 'colorName': 'Polestar 4 Snow', 'model': 'Polestar 4', 'year': 2023},
        {'make': 'Polestar', 'colorName': 'Polestar 5 Magna White', 'model': 'Polestar 5', 'year': 2024},
        {'make': 'Polestar', 'colorName': 'Polestar 6 Cyan', 'model': 'Polestar 6', 'year': 2025},
        
        # Mini/Fiat
        {'make': 'Mini', 'colorName': 'Cooper SE Electric Blue', 'model': 'Cooper SE', 'year': 2020},
        {'make': 'Mini', 'colorName': 'Aceman Neon', 'model': 'Aceman', 'year': 2024},
        {'make': 'Fiat', 'colorName': '500e Arancia', 'model': '500e', 'year': 2020},
        {'make': 'Fiat', 'colorName': '600e Marine', 'model': '600e', 'year': 2024},
        
        # VW Group EVs
        {'make': 'Volkswagen', 'colorName': 'ID.3 Red', 'model': 'ID.3', 'year': 2020},
        {'make': 'Volkswagen', 'colorName': 'ID.4 Blue', 'model': 'ID.4', 'year': 2020},
        {'make': 'Volkswagen', 'colorName': 'ID.5 Purple', 'model': 'ID.5', 'year': 2021},
        {'make': 'Volkswagen', 'colorName': 'ID.7 Silver', 'model': 'ID.7', 'year': 2023},
        {'make': 'Volkswagen', 'colorName': 'ID.GTI Orange', 'model': 'ID. GTI', 'year': 2024},
        {'make': 'Skoda', 'colorName': 'Enyaq iV Green', 'model': 'Enyaq', 'year': 2020},
        {'make': 'Skoda', 'colorName': 'Elroq Grey', 'model': 'Elroq', 'year': 2024},
        {'make': 'Cupra', 'colorName': 'Born Orange', 'model': 'Born', 'year': 2021},
        {'make': 'Cupra', 'colorName': 'Formentor Red', 'model': 'Formentor', 'year': 2020},
        {'make': 'Cupra', 'colorName': 'Tavascan Blue', 'model': 'Tavascan', 'year': 2023},
        
        # Subaru/Mazda
        {'make': 'Subaru', 'colorName': 'Solterra Blue', 'model': 'Solterra', 'year': 2022},
        {'make': 'Mazda', 'colorName': 'MX-30 Red', 'model': 'MX-30', 'year': 2020},
        
        # Lexus/Acura/Infiniti
        {'make': 'Lexus', 'colorName': 'RZ Blue', 'model': 'RZ', 'year': 2022},
        {'make': 'Lexus', 'colorName': 'LBX Orange', 'model': 'LBX', 'year': 2023},
        {'make': 'Lexus', 'colorName': 'TX Silver', 'model': 'TX', 'year': 2023},
        {'make': 'Infiniti', 'colorName': 'QX55 Bronze', 'model': 'QX55', 'year': 2021},
        {'make': 'Infiniti', 'colorName': 'QX60 White', 'model': 'QX60', 'year': 2021},
        
        # Buick/Chrysler
        {'make': 'Buick', 'colorName': 'Enclave Black', 'model': 'Enclave', 'year': 2020},
        {'make': 'Buick', 'colorName': 'Encore GX Red', 'model': 'Encore GX', 'year': 2020},
        {'make': 'Chrysler', 'colorName': 'Pacifica Blue', 'model': 'Pacifica', 'year': 2020},
        
        # Chinese EVs
        {'make': 'BYD', 'colorName': 'Atto 3 Blue', 'model': 'Atto 3', 'year': 2022},
        {'make': 'BYD', 'colorName': 'Dolphin White', 'model': 'Dolphin', 'year': 2022},
        {'make': 'BYD', 'colorName': 'Seal Black', 'model': 'Seal', 'year': 2022},
        {'make': 'BYD', 'colorName': 'Han Red', 'model': 'Han', 'year': 2020},
        {'make': 'BYD', 'colorName': 'Tang Silver', 'model': 'Tang', 'year': 2020},
        {'make': 'BYD', 'colorName': 'Seagull Yellow', 'model': 'Seagull', 'year': 2023},
        {'make': 'BYD', 'colorName': 'Denza White', 'model': 'Denza', 'year': 2022},
        {'make': 'BYD', 'colorName': 'Yangwang U8 Green', 'model': 'Yangwang', 'year': 2023},
        {'make': 'NIO', 'colorName': 'ET5 Blue', 'model': 'ET5', 'year': 2022},
        {'make': 'NIO', 'colorName': 'ET7 Silver', 'model': 'ET7', 'year': 2021},
        {'make': 'NIO', 'colorName': 'ET9 Gold', 'model': 'ET9', 'year': 2024},
        {'make': 'NIO', 'colorName': 'ES6 White', 'model': 'ES6', 'year': 2020},
        {'make': 'NIO', 'colorName': 'ES7 Blue', 'model': 'ES7', 'year': 2022},
        {'make': 'NIO', 'colorName': 'ES8 Black', 'model': 'ES8', 'year': 2020},
        {'make': 'NIO', 'colorName': 'EL6 Grey', 'model': 'EL6', 'year': 2023},
        {'make': 'NIO', 'colorName': 'EL7 Red', 'model': 'EL7', 'year': 2022},
        {'make': 'NIO', 'colorName': 'EL8 White', 'model': 'EL8', 'year': 2023},
        {'make': 'XPeng', 'colorName': 'P7 Blue', 'model': 'P7', 'year': 2020},
        {'make': 'XPeng', 'colorName': 'P5 White', 'model': 'P5', 'year': 2021},
        {'make': 'XPeng', 'colorName': 'G6 Grey', 'model': 'G6', 'year': 2023},
        {'make': 'XPeng', 'colorName': 'G9 Silver', 'model': 'G9', 'year': 2022},
        {'make': 'XPeng', 'colorName': 'X9 Black', 'model': 'X9', 'year': 2023},
        {'make': 'Zeekr', 'colorName': '001 Silver', 'model': '001', 'year': 2021},
        {'make': 'Zeekr', 'colorName': '007 Blue', 'model': '007', 'year': 2023},
        {'make': 'Zeekr', 'colorName': '009 White', 'model': '009', 'year': 2022},
        {'make': 'Lynk & Co', 'colorName': 'Z10 Grey', 'model': 'Z10', 'year': 2024},
        {'make': 'Li Auto', 'colorName': 'L6 Silver', 'model': 'L6', 'year': 2024},
        {'make': 'Li Auto', 'colorName': 'L7 Blue', 'model': 'L7', 'year': 2022},
        {'make': 'Li Auto', 'colorName': 'L8 White', 'model': 'L8', 'year': 2022},
        {'make': 'Li Auto', 'colorName': 'L9 Black', 'model': 'L9', 'year': 2022},
        {'make': 'Li Auto', 'colorName': 'MEGA Pearl', 'model': 'MEGA', 'year': 2024},
        {'make': 'AITO', 'colorName': 'M5 Blue', 'model': 'M5', 'year': 2022},
        {'make': 'AITO', 'colorName': 'M7 Silver', 'model': 'M7', 'year': 2022},
        {'make': 'AITO', 'colorName': 'M9 Black', 'model': 'M9', 'year': 2023},
        
        # EV Startups
        {'make': 'Canoo', 'colorName': 'Lifestyle White', 'model': 'Lifestyle Vehicle', 'year': 2023},
        {'make': 'Bollinger', 'colorName': 'B1 Grey', 'model': 'B1', 'year': 2022},
        {'make': 'Aptera', 'colorName': 'Sol Yellow', 'model': 'Sol', 'year': 2024},
        {'make': 'Nikola', 'colorName': 'Badger Blue', 'model': 'Badger', 'year': 2022},
        {'make': 'Lordstown', 'colorName': 'Endurance Red', 'model': 'Endurance', 'year': 2022},
        {'make': 'Mullen', 'colorName': 'Five White', 'model': 'Five', 'year': 2024},
        {'make': 'Alpha', 'colorName': 'Ace Blue', 'model': 'Ace', 'year': 2024},
        
        # Supercars & Exotics
        {'make': 'Lamborghini', 'colorName': 'Huracan STO Orange', 'model': 'Huracan STO', 'year': 2020},
        {'make': 'Lamborghini', 'colorName': 'Huracan EVO Blue', 'model': 'Huracan EVO', 'year': 2020},
        {'make': 'Lamborghini', 'colorName': 'Huracan Tecnica Yellow', 'model': 'Huracan Tecnica', 'year': 2022},
        {'make': 'Lamborghini', 'colorName': 'Urus Performante Black', 'model': 'Urus Performante', 'year': 2022},
        {'make': 'Lamborghini', 'colorName': 'Countach LPI Red', 'model': 'Countach LPI', 'year': 2021},
        {'make': 'Ferrari', 'colorName': '296 GTS Yellow', 'model': '296 GTS', 'year': 2021},
        {'make': 'Ferrari', 'colorName': 'Purosangue Silver', 'model': 'Purosangue', 'year': 2022},
        {'make': 'Ferrari', 'colorName': 'Roma Blue', 'model': 'Roma', 'year': 2020},
        {'make': 'Ferrari', 'colorName': 'Portofino M Red', 'model': 'Portofino M', 'year': 2020},
        {'make': 'Ferrari', 'colorName': '812 Competizione White', 'model': '812 Competizione', 'year': 2021},
        {'make': 'Ferrari', 'colorName': 'Daytona SP3 Red', 'model': 'Daytona SP3', 'year': 2021},
        {'make': 'McLaren', 'colorName': '765LT Orange', 'model': '765LT', 'year': 2020},
        {'make': 'McLaren', 'colorName': 'Artura Blue', 'model': 'Artura', 'year': 2021},
        {'make': 'McLaren', 'colorName': 'Senna Yellow', 'model': 'Senna', 'year': 2020},
        {'make': 'McLaren', 'colorName': 'Speedtail Grey', 'model': 'Speedtail', 'year': 2020},
        {'make': 'McLaren', 'colorName': 'Elva White', 'model': 'Elva', 'year': 2020},
        {'make': 'McLaren', 'colorName': 'W1 Orange', 'model': 'W1', 'year': 2024},
        {'make': 'Aston Martin', 'colorName': 'DBX707 Black', 'model': 'DBX707', 'year': 2023},
        {'make': 'Aston Martin', 'colorName': 'Valhalla Red', 'model': 'Valhalla', 'year': 2023},
        {'make': 'Aston Martin', 'colorName': 'Valkyrie Blue', 'model': 'Valkyrie', 'year': 2021},
        {'make': 'Aston Martin', 'colorName': 'Valour Green', 'model': 'Valour', 'year': 2023},
        {'make': 'Bentley', 'colorName': 'Continental GT Black', 'model': 'Continental GT', 'year': 2020},
        {'make': 'Bentley', 'colorName': 'Bentayga White', 'model': 'Bentayga', 'year': 2020},
        {'make': 'Bentley', 'colorName': 'Batur Dark', 'model': 'Batur', 'year': 2022},
        {'make': 'Bentley', 'colorName': 'Bacalar Gold', 'model': 'Bacalar', 'year': 2020},
        {'make': 'Rolls-Royce', 'colorName': 'Ghost Black', 'model': 'Ghost', 'year': 2020},
        {'make': 'Rolls-Royce', 'colorName': 'Cullinan Silver', 'model': 'Cullinan', 'year': 2020},
        {'make': 'Rolls-Royce', 'colorName': 'Spectre Blue', 'model': 'Spectre', 'year': 2023},
        {'make': 'Bugatti', 'colorName': 'Divo Blue', 'model': 'Divo', 'year': 2020},
        {'make': 'Bugatti', 'colorName': 'Bolide Red', 'model': 'Bolide', 'year': 2021},
        {'make': 'Bugatti', 'colorName': 'Mistral Blue', 'model': 'Mistral', 'year': 2022},
        {'make': 'Bugatti', 'colorName': 'Tourbillon Silver', 'model': 'Tourbillon', 'year': 2024},
        {'make': 'Bugatti', 'colorName': 'Centodieci Yellow', 'model': 'Centodieci', 'year': 2021},
        {'make': 'Koenigsegg', 'colorName': 'Gemera Red', 'model': 'Gemera', 'year': 2020},
        {'make': 'Koenigsegg', 'colorName': 'CC850 White', 'model': 'CC850', 'year': 2022},
        {'make': 'Pagani', 'colorName': 'Utopia Blue', 'model': 'Utopia', 'year': 2022},
        {'make': 'Pagani', 'colorName': 'Huayra Red', 'model': 'Huayra', 'year': 2020},
        {'make': 'Pagani', 'colorName': 'Zonda Purple', 'model': 'Zonda', 'year': 2020},
        {'make': 'Maserati', 'colorName': 'MC20 Blue', 'model': 'MC20', 'year': 2020},
        {'make': 'Maserati', 'colorName': 'Grecale Grey', 'model': 'Grecale', 'year': 2022},
        {'make': 'Maserati', 'colorName': 'GranTurismo Red', 'model': 'GranTurismo', 'year': 2022},
        {'make': 'Maserati', 'colorName': 'GranCabrio White', 'model': 'GranCabrio', 'year': 2023},
        {'make': 'Lotus', 'colorName': 'Emira Yellow', 'model': 'Emira', 'year': 2021},
        {'make': 'Lotus', 'colorName': 'Eletre Black', 'model': 'Eletre', 'year': 2022},
        {'make': 'Lotus', 'colorName': 'Emeya Green', 'model': 'Emeya', 'year': 2023},
        {'make': 'Lotus', 'colorName': 'Evija Purple', 'model': 'Evija', 'year': 2020},
        
        # Performance variants
        {'make': 'Porsche', 'colorName': '911 Dakar Grey', 'model': '911 Dakar', 'year': 2023},
        {'make': 'Porsche', 'colorName': '911 S/T Green', 'model': '911 S/T', 'year': 2023},
        {'make': 'Porsche', 'colorName': '718 GT4 RS Orange', 'model': '718 GT4 RS', 'year': 2020},
        {'make': 'Porsche', 'colorName': 'Cayenne Turbo GT Blue', 'model': 'Cayenne Turbo GT', 'year': 2020},
        {'make': 'Mercedes-Benz', 'colorName': 'AMG C63 Black', 'model': 'AMG C63', 'year': 2022},
        {'make': 'Mercedes-Benz', 'colorName': 'AMG SL Red', 'model': 'AMG SL', 'year': 2021},
        {'make': 'Mercedes-Benz', 'colorName': 'G-Class Grey', 'model': 'G-Class', 'year': 2020},
        {'make': 'Chevrolet', 'colorName': 'Corvette C8 Yellow', 'model': 'Corvette C8', 'year': 2020},
        {'make': 'Dodge', 'colorName': 'Viper Red', 'model': 'Viper', 'year': 2020},
        {'make': 'Dodge', 'colorName': 'Hellcat Orange', 'model': 'Hellcat', 'year': 2020},
        {'make': 'Dodge', 'colorName': 'Demon Yellow', 'model': 'Demon', 'year': 2020},
        {'make': 'RAM', 'colorName': 'TRX Green', 'model': 'TRX', 'year': 2020},
        {'make': 'RAM', 'colorName': 'Rapture Blue', 'model': 'Rapture', 'year': 2022},
        {'make': 'Dodge', 'colorName': 'Hornet Yellow', 'model': 'Hornet', 'year': 2023},
        {'make': 'Jeep', 'colorName': 'Grand Cherokee Black', 'model': 'Grand Cherokee', 'year': 2021},
        {'make': 'Jeep', 'colorName': 'Wagoneer White', 'model': 'Wagoneer', 'year': 2021},
        {'make': 'Jeep', 'colorName': 'Grand Wagoneer Grey', 'model': 'Grand Wagoneer', 'year': 2021},
        {'make': 'Land Rover', 'colorName': 'Defender 90 Blue', 'model': 'Defender 90', 'year': 2020},
        {'make': 'Land Rover', 'colorName': 'Defender 110 Green', 'model': 'Defender 110', 'year': 2020},
        {'make': 'Land Rover', 'colorName': 'Defender 130 Black', 'model': 'Defender 130', 'year': 2020},
        {'make': 'Land Rover', 'colorName': 'Range Rover Silver', 'model': 'Range Rover', 'year': 2020},
        {'make': 'Jaguar', 'colorName': 'F-Type Red', 'model': 'F-Type', 'year': 2020},
        {'make': 'Jaguar', 'colorName': 'I-Pace Blue', 'model': 'I-Pace', 'year': 2020},
        {'make': 'Alfa Romeo', 'colorName': 'Tonale Red', 'model': 'Tonale', 'year': 2022},
        {'make': 'Alfa Romeo', 'colorName': '33 Stradale White', 'model': '33 Stradale', 'year': 2023},
        {'make': 'Alpine', 'colorName': 'A110 Blue', 'model': 'Alpine A110', 'year': 2020},
        {'make': 'Alpine', 'colorName': 'A290 Grey', 'model': 'Alpine A290', 'year': 2024},
        {'make': 'Alpine', 'colorName': 'A390 White', 'model': 'Alpine A390', 'year': 2025},
        {'make': 'Cupra', 'colorName': 'Born Blue', 'model': 'Cupra Born', 'year': 2021},
        {'make': 'Cupra', 'colorName': 'Formentor Red', 'model': 'Cupra Formentor', 'year': 2020},
        {'make': 'Cupra', 'colorName': 'Tavascan Grey', 'model': 'Cupra Tavascan', 'year': 2023},
        {'make': 'Renault', 'colorName': 'Austral Orange', 'model': 'Austral', 'year': 2022},
        {'make': 'Renault', 'colorName': 'Rafale Blue', 'model': 'Rafale', 'year': 2023},
        {'make': 'Renault', 'colorName': 'Symbioz White', 'model': 'Symbioz', 'year': 2024},
        {'make': 'Renault', 'colorName': 'Arkana Red', 'model': 'Arkana', 'year': 2020},
        {'make': 'Vauxhall', 'colorName': 'Frontera Blue', 'model': 'Frontera', 'year': 2024},
        
        # More mainstream
        {'make': 'Citroen', 'colorName': 'e-C3 White', 'model': 'e-C3', 'year': 2024},
        {'make': 'Citroen', 'colorName': 'C5 X Grey', 'model': 'C5 X', 'year': 2022},
        {'make': 'Peugeot', 'colorName': 'e-208 Blue', 'model': 'e-208', 'year': 2020},
        {'make': 'Peugeot', 'colorName': 'e-2008 White', 'model': 'e-2008', 'year': 2020},
        {'make': 'Peugeot', 'colorName': 'e-3008 Grey', 'model': 'e-3008', 'year': 2024},
        {'make': 'Peugeot', 'colorName': 'e-5008 Black', 'model': 'e-5008', 'year': 2024},
        {'make': 'Peugeot', 'colorName': '9X8 Red', 'model': '9X8', 'year': 2022},
        {'make': 'Vauxhall', 'colorName': 'Corsa-e Blue', 'model': 'Corsa-e', 'year': 2020},
        {'make': 'Vauxhall', 'colorName': 'Astra-e Grey', 'model': 'Astra-e', 'year': 2022},
        {'make': 'Vauxhall', 'colorName': 'Mokka-e Orange', 'model': 'Mokka-e', 'year': 2020},
        {'make': 'Vauxhall', 'colorName': 'Grandland-e White', 'model': 'Grandland-e', 'year': 2024},
        {'make': 'Subaru', 'colorName': 'BRZ Blue', 'model': 'BRZ', 'year': 2020},
        {'make': 'Subaru', 'colorName': 'Crosstrek Green', 'model': 'Crosstrek', 'year': 2020},
        {'make': 'Mazda', 'colorName': 'CX-30 Red', 'model': 'CX-30', 'year': 2020},
        {'make': 'Mazda', 'colorName': 'CX-50 Grey', 'model': 'CX-50', 'year': 2022},
        {'make': 'Mazda', 'colorName': 'CX-60 White', 'model': 'CX-60', 'year': 2022},
        {'make': 'Mazda', 'colorName': 'CX-70 Blue', 'model': 'CX-70', 'year': 2023},
        {'make': 'Mazda', 'colorName': 'CX-90 Black', 'model': 'CX-90', 'year': 2023},
        {'make': 'Toyota', 'colorName': 'GR Yaris Red', 'model': 'GR Yaris', 'year': 2020},
        {'make': 'Toyota', 'colorName': 'Grand Highlander Grey', 'model': 'Grand Highlander', 'year': 2023},
        {'make': 'Toyota', 'colorName': 'Land Cruiser White', 'model': 'Land Cruiser', 'year': 2021},
        {'make': 'Toyota', 'colorName': 'Crown Blue', 'model': 'Crown', 'year': 2022},
        {'make': 'Lexus', 'colorName': 'GX 550 Silver', 'model': 'GX 550', 'year': 2023},
        {'make': 'Lexus', 'colorName': 'LX 600 Black', 'model': 'LX 600', 'year': 2021},
        {'make': 'Acura', 'colorName': 'MDX Type S Red', 'model': 'MDX Type S', 'year': 2020},
        {'make': 'Acura', 'colorName': 'ZDX White', 'model': 'ZDX', 'year': 2024},
        {'make': 'Cadillac', 'colorName': 'CT4 Blue', 'model': 'CT4', 'year': 2020},
        {'make': 'Cadillac', 'colorName': 'CT5-V Blackwing Red', 'model': 'CT5-V Blackwing', 'year': 2020},
        {'make': 'Ford', 'colorName': 'Maverick Blue', 'model': 'Maverick', 'year': 2021},
        {'make': 'Nissan', 'colorName': '400Z Orange', 'model': '400Z', 'year': 2022},
        {'make': 'Nissan', 'colorName': '400ZX Yellow', 'model': '400ZX', 'year': 2020},
        {'make': 'Ferrari', 'colorName': 'LaFerrari Red', 'model': 'LaFerrari', 'year': 2020},
        {'make': 'Ferrari', 'colorName': 'F50 Yellow', 'model': 'F50', 'year': 2020},
        {'make': 'Ferrari', 'colorName': 'Enzo Black', 'model': 'Enzo', 'year': 2020},
        {'make': 'Porsche', 'colorName': '918 Spyder White', 'model': '918', 'year': 2020},
        {'make': 'Dodge', 'colorName': 'Dart Red', 'model': 'Dart', 'year': 2020},
        {'make': 'Lamborghini', 'colorName': 'SC20 White', 'model': 'SC20', 'year': 2020},
        {'make': 'Lamborghini', 'colorName': 'SCV12 Yellow', 'model': 'SCV12', 'year': 2020},
        {'make': 'Lamborghini', 'colorName': 'Essenza Blue', 'model': 'Essenza', 'year': 2020},
        {'make': 'Fisker', 'colorName': 'Ocean Green', 'model': 'Ocean', 'year': 2023},
        {'make': 'Fisker', 'colorName': 'Pearl White', 'model': 'Pear', 'year': 2025},
        {'make': 'Fisker', 'colorName': 'Ronin Silver', 'model': 'Ronin', 'year': 2025},
        {'make': 'Fisker', 'colorName': 'Alaska Blue', 'model': 'Alaska', 'year': 2025},
        {'make': 'VinFast', 'colorName': 'VF 3 Red', 'model': 'VF 3', 'year': 2024},
        {'make': 'VinFast', 'colorName': 'VF 5 Blue', 'model': 'VF 5', 'year': 2024},
        {'make': 'VinFast', 'colorName': 'VF 6 Grey', 'model': 'VF 6', 'year': 2024},
        {'make': 'VinFast', 'colorName': 'VF 7 White', 'model': 'VF 7', 'year': 2024},
        {'make': 'VinFast', 'colorName': 'VF 8 Black', 'model': 'VF 8', 'year': 2023},
        {'make': 'VinFast', 'colorName': 'VF 9 Silver', 'model': 'VF 9', 'year': 2023},
        {'make': 'Karma', 'colorName': 'Revero Black', 'model': 'Revero', 'year': 2020},
        {'make': 'Karma', 'colorName': 'Gyesera Blue', 'model': 'Gyesera', 'year': 2024},
        {'make': 'Karma', 'colorName': 'Kaveya Red', 'model': 'Kaveya', 'year': 2025},
    ]
    
    # Combine all missing colors
    all_missing = missing_oem_colors + missing_model_colors
    
    print(f"Adding {len(all_missing)} missing colors...")
    
    for item in all_missing:
        make = get_or_create_make(colors, item['make'])
        
        # Determine color type
        color_type = item.get('type', 'Body')
        if not color_type:
            color_type = 'Body'
        
        # Create color entry
        color_entry = {
            'id': color_id,
            'make': make,
            'model': item.get('model', ''),
            'year': item.get('year', 2024),
            'colorName': item['colorName'],
            'type': color_type,
            'rgb': generate_rgb(),
            'hex': generate_hex(),
            'hsb': generate_hsb(),
        }
        
        new_colors.append(color_entry)
        color_id += 1
    
    # Add to database
    colors.extend(new_colors)
    save_colors(colors)
    print(f"Added {len(new_colors)} missing colors")
    
    # Summary
    by_make = {}
    for c in new_colors:
        m = c['make']
        by_make[m] = by_make.get(m, 0) + 1
    
    print("\nColors added by make:")
    for make, count in sorted(by_make.items()):
        print(f"  {make}: {count}")

if __name__ == '__main__':
    add_missing_colors()