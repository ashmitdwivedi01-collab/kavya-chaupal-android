#!/usr/bin/env python3
"""Safely upgrades deprecated proguard-android.txt references without truncating build.gradle."""
import glob


def main():
    updated = 0
    targets = sorted(set(
        glob.glob("android/**/build.gradle", recursive=True)
        + glob.glob("node_modules/@capacitor*/**/build.gradle", recursive=True)
    ))
    for path in targets:
        with open(path, "r", encoding="utf-8") as f:
            txt = f.read()
        if "proguard-android.txt" in txt:
            with open(path, "w", encoding="utf-8") as f:
                f.write(txt.replace("proguard-android.txt", "proguard-android-optimize.txt"))
            print("Upgraded proguard ref in", path)
            updated += 1
    if updated == 0:
        print("No deprecated proguard-android.txt references found.")


if __name__ == "__main__":
    main()
