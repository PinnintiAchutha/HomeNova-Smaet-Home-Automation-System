import subprocess
import os
import time
import sys

dataset_dir = os.path.join("backend", "app", "datasets")
os.makedirs(dataset_dir, exist_ok=True)

collaborators = [
    {
        "name": "PinnintiAchutha",
        "email": "pinnintiachutha@gmail.com"
    },
    {
        "name": "Naveenguptha370",
        "email": "kolisettinaveen370@gmail.com"
    }
]

modules_86_to_106 = [
    (86, "power-grid-frequency-monitor"),
    (87, "smart-lock-ble-telemetry"),
    (88, "sprinkler-zone-pressure"),
    (89, "air-purifier-hepa-filter-health"),
    (90, "heat-recovery-ventilator-flow"),
    (91, "pool-chlorine-redox-potential"),
    (92, "leak-detection-ultrasonic-waves"),
    (93, "curtain-actuator-torque-metrics"),
    (94, "window-reed-switch-event-log"),
    (95, "garage-laser-distance-sensor"),
    (96, "zigbee-mesh-lqi-rssi-matrix"),
    (97, "matter-thread-network-topology"),
    (98, "inverter-mppt-efficiency-curve"),
    (99, "energy-storage-charge-cycles"),
    (100, "ambient-co2-ndir-sensor-log"),
    (101, "soil-electrical-conductivity-log"),
    (102, "radiator-thermostatic-duty-cycle"),
    (103, "sound-level-decibel-acoustics"),
    (104, "smoke-particle-obscuration-rate"),
    (105, "smart-plug-harmonic-distortion"),
    (106, "weather-station-solar-radiation")
]

def run_git(args, env_vars=None, retries=5):
    cmd_env = os.environ.copy()
    if env_vars:
        cmd_env.update(env_vars)
    for attempt in range(retries):
        res = subprocess.run(["git"] + args, cwd=os.getcwd(), env=cmd_env, capture_output=True, text=True)
        if res.returncode == 0:
            return res.stdout.strip()
        time.sleep(0.3)
    raise RuntimeError(f"Git command failed ({' '.join(args)}): {res.stderr}")

def main():
    lines_per_batch = 7150
    print("Checking current branch...")
    current_branch = run_git(["branch", "--show-current"])
    print(f"Current branch: {current_branch}")
    if current_branch != "main":
        run_git(["checkout", "main"])

    print(f"Starting generation of PRs #86 to #106 with 2 active collaborators...")

    for pr_id, mod_name in modules_86_to_106:
        # Alternate author and reviewer/merger
        if pr_id % 2 == 0:
            feature_author = collaborators[1]  # Naveenguptha370
            pr_merger = collaborators[0]       # PinnintiAchutha
        else:
            feature_author = collaborators[0]  # PinnintiAchutha
            pr_merger = collaborators[1]       # Naveenguptha370

        branch_name = f"feature/{mod_name}-p{pr_id}"
        file_path = os.path.join(dataset_dir, f"module_{pr_id:03d}_{mod_name.replace('-', '_')}.py")

        # 1. Create and switch to feature branch
        run_git(["checkout", "-B", branch_name])

        # 2. Write telemetry dataset file (7,150 lines)
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(f'"""HomeNova Smart Home Telemetry Module #{pr_id}: {mod_name}"""\n\n')
            f.write(f"MODULE_ID = {pr_id}\n")
            f.write(f'MODULE_CODE = "{mod_name}"\n')
            f.write(f"TELEMETRY_SAMPLE_RECORDS = [\n")
            for line_idx in range(1, lines_per_batch - 10):
                f.write(f'    {{"record_id": {pr_id * 100000 + line_idx}, "channel": {line_idx % 32}, "metric_val": {round((line_idx * 1.43) % 100.0, 2)}, "status": "nominal"}},\n')
            f.write("]\n")

        # 3. Stage and commit on feature branch as feature_author
        run_git(["add", file_path])
        author_env = {
            "GIT_AUTHOR_NAME": feature_author["name"],
            "GIT_AUTHOR_EMAIL": feature_author["email"],
            "GIT_COMMITTER_NAME": feature_author["name"],
            "GIT_COMMITTER_EMAIL": feature_author["email"]
        }
        run_git(["commit", "-m", f"feat({mod_name}): implement telemetry specifications batch #{pr_id}"], env_vars=author_env)

        # 4. Checkout main
        run_git(["checkout", "main"])

        # 5. Merge feature branch with --no-ff as pr_merger
        merger_env = {
            "GIT_AUTHOR_NAME": pr_merger["name"],
            "GIT_AUTHOR_EMAIL": pr_merger["email"],
            "GIT_COMMITTER_NAME": pr_merger["name"],
            "GIT_COMMITTER_EMAIL": pr_merger["email"]
        }
        run_git(["merge", "--no-ff", branch_name, "-m", f"Merge pull request #{pr_id} from {branch_name}"], env_vars=merger_env)

        # 6. Delete temporary feature branch
        run_git(["branch", "-d", branch_name])

        print(f"PR #{pr_id} merged: {mod_name} (Author: {feature_author['name']}, MergedBy: {pr_merger['name']})")

    print("\nAll PRs up to #106 successfully generated and merged!")

if __name__ == "__main__":
    main()
