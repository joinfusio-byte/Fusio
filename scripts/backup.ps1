# Saves a copy of the database outside the repo. It holds personal data: keep it private.
$folder = Join-Path $HOME "fusio-backups"
New-Item -ItemType Directory -Force $folder | Out-Null
$file = Join-Path $folder ("fusio-" + (Get-Date -Format "yyyy-MM-dd-HHmm") + ".json")
$result = npx supabase@latest db query --remote --read-only --output-format json -f packages\db\supabase\backup.sql
if ($LASTEXITCODE -ne 0 -or -not ($result -match "creator_profiles")) { Write-Error "Backup failed. Nothing was saved."; exit 1 }
$result | Out-File -FilePath $file -Encoding utf8
Write-Host "Saved $file ($((Get-Item $file).Length) bytes)"
