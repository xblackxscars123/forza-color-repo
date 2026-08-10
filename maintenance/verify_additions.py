import json

with open('public/carColors.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

makes = sorted(set(c['make'] for c in data))
print(f'Total entries: {len(data)}')
print(f'Total makes: {len(makes)}')
models_2020_2026 = [c for c in data if c.get('year') and str(c.get('year')).isdigit() and 2020 <= int(c['year']) <= 2026]
print(f'2020-2026 entries: {len(models_2020_2026)}')

# Count by year
for y in range(2020, 2027):
    count = len([c for c in data if str(c.get('year')) == str(y)])
    print(f'  {y}: {count}')
