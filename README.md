# DeepSeek tariff indicator for DSH

[English](README.md) | [Русский](README.ru.md)

A plugin for DeepSeek Harness that shows, in the row below the message composer and to the right of the context-usage percentage, which DeepSeek API tariff is active and the countdown to its change:

- red dot and "Tariff: peak" — peak hours, price ×2;
- green dot and "Tariff: off-peak" — cheap tariff, price −50%.

Next to the label is a timer like "switches in 00:15:33". Hovering shows a tooltip with the time of the next tariff change and the schedule. On narrow screens the label is shortened to "Peak" / "Off-peak".

## What's new in 1.2.0

- Support for DeepSeek Harness 0.4.0-rc.1 (`engines.dsh` is now `^0.4.0-rc.1`).
- Verified the composer dock slot, locale registration and responsive props against DSH 0.4.0-rc.1; the tariff indicator and countdown work as before.
- No changes to the tariff schedule, holiday list or indicator behaviour.
- DeepSeek Harness 0.3.x is no longer supported by 1.2.0; version 1.1.0 remains available for it.

See [CHANGELOG.md](CHANGELOG.md).

## Requirements

DeepSeek Harness 0.4.0-rc.1 or newer; the plugin was tested on 0.4.0-rc.1. Version 1.1.0 remains available for DSH 0.3.x.

## If Windows will not open the archive

Windows may mark a downloaded file as coming from the Internet. Then a Windows Security window appears with the message "These files cannot be opened."

1. Right-click the archive → **Properties**.
2. At the bottom of the **General** tab, tick **Unblock** and click **Apply** → **OK**.
3. If the files are already extracted and Windows complains about them, open PowerShell in the plugin folder and run:

```powershell
Get-ChildItem -Recurse | Unblock-File
```

The same applies to a single archive:

```powershell
Unblock-File -LiteralPath 'C:\path\to\deepseek-tariff-indicator-1.2.0.zip'
```

Using `.zip` is easier for installation: Windows Explorer opens it. `.tgz` is more convenient to extract with 7-Zip.

## Installation

### From GitHub

```sh
dsh plugin --profile desktop add github:fuzzydevil/dsh-deepseek-tariff-indicator
```

Or in the UI: **Plugins → Add plugin** → paste `github:fuzzydevil/dsh-deepseek-tariff-indicator` → **Install**.

Installing from GitHub on Windows requires Git: the command `git --version` must work in PowerShell. If Git is not installed, installation fails with an error like `ERR_PNPM_GIT_RESOLVE_FAILED` / "... is not recognized as an internal or external command...". Install Git for Windows, completely close and reopen DSH, then retry installation.

If Git cannot be installed, use the `.zip`: extract it into a permanent folder and specify the absolute path to the `deepseek-tariff-indicator` folder in **Add plugin** (it must contain `package.json`). Do not delete or move this folder — DSH links to it.

If the plugin was previously installed from an archive or a local folder, remove it first in **Plugins → Delete**: otherwise DSH may keep looking for the old folder and report an `ENOENT` error for `...\Downloads\...\index.js`.

### From an archive

1. Extract the plugin archive into a convenient folder.
2. Open **Plugins** → **Add plugin** in DSH.
3. Select the `deepseek-tariff-indicator` folder (it must contain `package.json`).
4. If the plugin did not enable automatically, enable it in the installed list.

### Via the command line

From the extracted plugin folder:

```sh
dsh plugin --profile desktop add ./deepseek-tariff-indicator
```

Or from the `.tgz` archive:

```sh
dsh plugin --profile desktop add ./deepseek-tariff-indicator-1.2.0.tgz
```

After installation, open a chat with an active DeepSeek provider — the indicator appears in the bottom row. If the interface did not update immediately, restart DSH.

### If enabling fails with an ENOENT error pointing to the old path

Usually this is a leftover from an archive installation: DSH looks for files in the old folder (`...\Downloads\...\deepseek-tariff-indicator-1.0.0\...`), which no longer exists. Delete the plugin in **Plugins → Delete** and reinstall it from GitHub. If deleting through the UI does not work, run the following in a terminal where the `dsh` command is available:

```powershell
dsh plugin --profile desktop remove @local/deepseek-tariff-indicator
dsh plugin --profile desktop add github:fuzzydevil/dsh-deepseek-tariff-indicator
```

If after removal and reinstalling the error still points to the old folder, completely close DSH (including the tray icon) and start it again. If that does not help, check whether a link to the old folder remains in the profile. The profile is usually `desktop`:

```powershell
$p = Join-Path $env:USERPROFILE '.dsh\profiles\desktop'
Get-Item (Join-Path $p 'node_modules\@local\deepseek-tariff-indicator') -ErrorAction SilentlyContinue |
  Select-Object LinkType, Target
```

If `Target` shows an old path from `Downloads\Telegram Desktop\...`, delete only that link and reinstall the plugin:

```powershell
cmd /c rmdir "$env:USERPROFILE\.dsh\profiles\desktop\node_modules\@local\deepseek-tariff-indicator"
```

## Updating

- A plugin installed from the npm registry is checked on the DSH **Plugins** page and updated with its **Update** button.
- In DSH 0.4.0-rc.1 a plugin installed from GitHub or from a local folder has no version updates on that page. Update it by reinstalling from GitHub: open the plugin in **Plugins**, remove it, then **Add plugin** with `github:fuzzydevil/dsh-deepseek-tariff-indicator`. From the command line:
  ```sh
  dsh plugin --profile desktop remove @local/deepseek-tariff-indicator
  dsh plugin --profile desktop add github:fuzzydevil/dsh-deepseek-tariff-indicator
  ```
- To update the local-folder copy, replace the files in the folder the profile links to and restart DSH.

## Schedule

Peak hours: Monday–Friday, 09:00–12:00 and 14:00–18:00 UTC+8 (Beijing; for Irkutsk this is the same local time), except Chinese public holidays. All other times, including weekends and holidays, use the cheap tariff.

Official Chinese holidays for 2026 and 2027 are already built into `client.js`. When the schedule for the next year is published, update the `HOLIDAY_RANGES` array.

## How it works

The plugin adds a separate entry to the `conversation.composer.dock` slot with CSS order `order: 2`, so it is rendered after the built-in context percentage. Russian, English and Chinese texts are connected through DSH's built-in localization. The plugin imports no DSH client packages — only `react`.
