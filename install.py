"""Install only the Aquarium Desktop contribution into a Hermes profile."""
import argparse
from pathlib import Path
import subprocess


def install():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profile", help="Hermes profile name")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    if not (root / ".git").exists():
        raise SystemExit("Run this installer from a Git checkout.")
    cli = ["hermes"]
    if args.profile:
        cli.extend(["-p", args.profile])
    subprocess.run([*cli, "plugins", "install", root.as_uri(), "--no-enable"], check=True)
    print("Restart Desktop and enable Aquarium in Plugins. Select it in Appearance.")


if __name__ == "__main__":
    install()
