import os
import json

# Files identified as orphaned (never imported)
# Excluding Next.js required special files
orphaned_files = [
    # API routes (30 files) - all orphaned in static deployment
    'app/api/analytics/community-trends/route.ts',
    'app/api/analytics/daily-aggregate/route.ts',
    'app/api/analytics/track/route.ts',
    'app/api/analytics/track-like/route.ts',
    'app/api/analytics/track-preview/route.ts',
    'app/api/chat/route.ts',
    'app/api/community/posts/route.ts',
    'app/api/community/posts/[postId]/like/route.ts',
    'app/api/community/upload/route.ts',
    'app/api/community/uploads/[filename]/route.ts',
    'app/api/cron/aggregate/route.ts',
    'app/api/dev/analytics/route.ts',
    'app/api/dev/meshes/route.ts',
    'app/api/favorites/route.ts',
    'app/api/fix-colors/route.ts',
    'app/api/health/route.ts',
    'app/api/ml/enhance-colors/route.ts',
    'app/api/og/route.tsx',
    'app/api/palettes/route.ts',
    'app/api/palettes/[id]/like/route.ts',
    'app/api/palettes/[id]/rate/route.ts',
    'app/api/scans/route.ts',
    'app/api/stats/summary/route.ts',
    'app/api/transitions/votes/route.ts',
    'app/api/tuneforge/ai-tune/route.ts',
    'app/api/tuneforge/cars/route.js',
    'app/api/tuneforge/community-tunes/route.ts',
    'app/api/tuneforge/database/route.ts',
    'app/api/tuneforge/tunes/route.ts',
    'app/api/validate-colors/route.ts',
    'app/api/version/route.ts',
    'app/color-sitemap-xml/route.ts',
    
    # Components (12 files)
    'components/color/MiniSwatch3D.tsx',
    'components/color/WebGLPaintPreview.tsx',
    'components/error/ThirdPartyErrorBoundary.js',
    'components/layout/ZoomResponsiveContainer.tsx',
    'components/seo/StructuredData.tsx',
    'components/system/EasterEgg420.tsx',
    'components/system/ServiceWorkerStatus.tsx',
    'components/transitions/TransitionWrapper.tsx',
    
    # Pages/Hooks (6 files, excluding Next.js special files)
    'app/dev/analytics/DevAnalyticsClient.tsx',
    'app/garage/GarageClient.tsx',
    'app/tuneforge/hooks/useCars.ts',
    'app/tuneforge/normalize.ts',
    
    # Test files (3 files)
    'components/__tests__/ColorCard.test.tsx',
    'components/__tests__/colorDisplay.test.tsx',
    'components/__tests__/ImageColorExtractor.test.tsx',
]

deleted = []
not_found = []
errors = []

for file_path in orphaned_files:
    if os.path.exists(file_path):
        try:
            os.remove(file_path)
            deleted.append(file_path)
            print(f"[OK] Deleted: {file_path}")
        except Exception as e:
            errors.append(f"{file_path}: {e}")
            print(f"[ERR] Error deleting {file_path}: {e}")
    else:
        not_found.append(file_path)
        print(f"- Not found: {file_path}")

print(f"\n{'='*60}")
print(f"Summary:")
print(f"  Deleted: {len(deleted)}")
print(f"  Not found: {len(not_found)}")
print(f"  Errors: {len(errors)}")

if errors:
    print("\nErrors:")
    for error in errors:
        print(f"  {error}")

# Save log
with open('maintenance/cleanup_log.json', 'w') as f:
    json.dump({
        'deleted': deleted,
        'not_found': not_found,
        'errors': errors
    }, f, indent=2)

print(f"\nLog saved to: maintenance/cleanup_log.json")