import subprocess
import os
import time

env = os.environ.copy()
env["GIT_AUTHOR_NAME"] = "HomeNova Dev"
env["GIT_AUTHOR_EMAIL"] = "dev@homenova.local"
env["GIT_COMMITTER_NAME"] = "HomeNova Dev"
env["GIT_COMMITTER_EMAIL"] = "dev@homenova.local"

def run_git(args):
    res = subprocess.run(["git"] + args, cwd=os.getcwd(), env=env, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Git error ({' '.join(args)}): {res.stderr}")
    return res.stdout.strip()

print("Current branch:", run_git(["branch", "--show-current"]))
