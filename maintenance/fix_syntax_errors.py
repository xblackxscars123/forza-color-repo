import re

files_to_fix = [
    ('components/error/ErrorBoundary.js', 21, "        '[ChunkError] Detected chunk-load failure — reloading to pick up new deployment.'\n      )"),
    ('components/color/ColorCard.tsx', 12, "const MiniSwatch3D = dynamic(() => import('@/components/color/MiniSwatch3D'),"),
]

for filepath, line_num, bad_text in files_to_fix:
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Replace the broken pattern with a console.log
        if "'[ChunkError]" in content:
            content = content.replace(
                "        '[ChunkError] Detected chunk-load failure — reloading to pick up new deployment.'\n      )",
                "        console.log('[ChunkError] Detected chunk-load failure — reloading to pick up new deployment.')\n      if (recoverFromChunkError(error)) return"
            )
            print(f"Fixed chunk error pattern in {filepath}")
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
    except Exception as e:
        print(f"Error fixing {filepath}: {e}")

print("Done")