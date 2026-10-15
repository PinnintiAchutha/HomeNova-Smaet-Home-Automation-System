import os
import zipfile
import sys

def make_zip(source_dir, output_zip_path, root_folder_name="smart home automation system"):
    print(f"Creating zip at: {output_zip_path}")
    
    # Folders to exclude
    exclude_dirs = {
        "node_modules",
        "__pycache__",
        ".pytest_cache",
        "dist",
        ".venv",
        "venv",
        "env",
        ".vscode",
        ".idea"
    }

    # Extensions or filenames to exclude
    exclude_extensions = {".pyc", ".pyo", ".pyd", ".zip"}
    exclude_files = {"homenova.db", "test_temp.db"}

    total_files = 0
    with zipfile.ZipFile(output_zip_path, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for root, dirs, files in os.walk(source_dir):
            rel_root = os.path.relpath(root, source_dir)
            path_parts = rel_root.split(os.sep)

            # Check if any parent dir is in exclude_dirs (unless it is .git)
            if any(part in exclude_dirs for part in path_parts):
                continue

            for file in files:
                if any(file.endswith(ext) for ext in exclude_extensions):
                    continue
                if file in exclude_files:
                    continue

                full_path = os.path.join(root, file)
                
                # Archive path
                if rel_root == ".":
                    arcname = os.path.join(root_folder_name, file) if root_folder_name else file
                else:
                    arcname = os.path.join(root_folder_name, rel_root, file) if root_folder_name else os.path.join(rel_root, file)
                
                # Normalize slashes for zip standard
                arcname = arcname.replace("\\", "/")
                
                z.write(full_path, arcname)
                total_files += 1

    size_mb = os.path.getsize(output_zip_path) / (1024 * 1024)
    print(f"Done! Archived {total_files} files into {output_zip_path} ({size_mb:.2f} MB)")

if __name__ == "__main__":
    workspace = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    desktop = r"C:\Users\DELL\OneDrive\Desktop"
    
    # 1. Update the existing Desktop zip that user previously submitted
    dest_zip_1 = os.path.join(desktop, "smart_home_automation_system.zip")
    make_zip(workspace, dest_zip_1, root_folder_name="smart home automation system")
    
    # 2. Direct root layout (no enclosing directory, .git is right at archive root)
    dest_zip_2 = os.path.join(desktop, "smart_home_automation_system_direct_root.zip")
    make_zip(workspace, dest_zip_2, root_folder_name="")
    
    print("\nAll zip files generated on Desktop:")
    print(f"1. {dest_zip_1}")
    print(f"2. {dest_zip_2}")
