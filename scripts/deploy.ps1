# Синхронизация проекта на сервер и сборка (нужен OpenSSH: ssh, scp).
# Пример: .\scripts\deploy.ps1
# Перед первым запуском на сервере: создайте БД, .env и (по желанию) npm i -g pm2

param(
  [string]$Server = "root@147.45.246.164",
  [string]$RemoteDir = "/root/doc2"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $ProjectRoot

$archive = Join-Path $env:TEMP "doclabs2-deploy.tgz"
if (Test-Path $archive) { Remove-Item $archive -Force }

# GNU tar в Windows 10+: исключаем тяжёлые каталоги
tar -czf $archive `
  --exclude=node_modules `
  --exclude=.next `
  --exclude=.git `
  -C $ProjectRoot .

Write-Host "Uploading archive to $Server ..."
scp $archive "${Server}:/tmp/doclabs2-deploy.tgz"

Write-Host "Extract and build on server..."
$remoteCmd = "mkdir -p $RemoteDir; tar -xzf /tmp/doclabs2-deploy.tgz -C $RemoteDir; find $RemoteDir/scripts -maxdepth 1 -name '*.sh' -exec sed -i 's/\r$//' {} \;; bash $RemoteDir/scripts/remote-build.sh"
ssh $Server $remoteCmd

Write-Host "Done. Check http://147.45.246.164:3001 (ufw allow 3001/tcp if needed)."
