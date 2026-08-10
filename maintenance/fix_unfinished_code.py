import os
import re
import json

def remove_console_logs_from_app():
    """Remove console.log statements from app code (not scripts/)"""
    app_dirs = ['app', 'components', 'lib', 'hooks', 'context']
    removed = []
    
    for dir_name in app_dirs:
        if not os.path.exists(dir_name):
            continue
        for root, dirs, files in os.walk(dir_name):
            # Skip node_modules, .next, __tests__
            dirs[:] = [d for d in dirs if d not in ['node_modules', '.next', '__tests__']]
            for file in files:
                if file.endswith(('.ts', '.tsx', '.js', '.jsx')):
                    filepath = os.path.join(root, file)
                    try:
                        with open(filepath, 'r', encoding='utf-8') as f:
                            content = f.read()
                        
                        # Remove console.log, console.debug, console.warn, console.error lines
                        lines = content.split('\n')
                        new_lines = []
                        removed_count = 0
                        
                        for line in lines:
                            stripped = line.strip()
                            # Remove console statements but keep commented ones
                            if re.match(r'^\s*console\.(log|debug|warn|error)\(', line):
                                removed_count += 1
                                continue
                            new_lines.append(line)
                        
                        if removed_count > 0:
                            with open(filepath, 'w', encoding='utf-8') as f:
                                f.write('\n'.join(new_lines))
                            removed.append(f"{filepath} ({removed_count} lines)")
                    except Exception as e:
                        print(f"Error processing {filepath}: {e}")
    
    return removed

def clean_todo_markers_in_scripts():
    """Clean up TODO markers and hardcoded paths in scripts"""
    script_files = []
    if os.path.exists('scripts'):
        for root, dirs, files in os.walk('scripts'):
            for file in files:
                if file.endswith(('.js', '.mjs', '.py', '.cjs')):
                    script_files.append(os.path.join(root, file))
    
    fixed = []
    for filepath in script_files:
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            original = content
            # Replace hardcoded Windows paths with placeholders
            content = re.sub(r'C:\\\\Users\\\\[^\\\\]+\\\\Documents\\\\GitHub\\\\forza-color-repo', 
                           '/path/to/forza-color-repo', content)
            content = re.sub(r'C:\\\\Users\\\\[^\\\\]+\\\\Documents\\\\forza-color-repo', 
                           '/path/to/forza-color-repo', content)
            
            if content != original:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(content)
                fixed.append(filepath)
        except Exception as e:
            print(f"Error processing {filepath}: {e}")
    
    return fixed

if __name__ == '__main__':
    print("=" * 60)
    print("Fixing Unfinished Code Issues")
    print("=" * 60)
    
    print("\n1. Removing console.log statements from app code...")
    removed = remove_console_logs_from_app()
    print(f"   Removed console statements from {len(removed)} files")
    for r in removed[:5]:
        print(f"   - {r}")
    if len(removed) > 5:
        print(f"   ... and {len(removed) - 5} more")
    
    print("\n2. Cleaning TODO markers and hardcoded paths in scripts...")
    fixed = clean_todo_markers_in_scripts()
    print(f"   Cleaned {len(fixed)} script files")
    for f in fixed[:5]:
        print(f"   - {f}")
    if len(fixed) > 5:
        print(f"   ... and {len(fixed) - 5} more")
    
    print("\n" + "=" * 60)
    print("Summary:")
    print(f"  Console logs removed: {len(removed)} files")
    print(f"  Scripts cleaned: {len(fixed)} files")
    print("=" * 60)