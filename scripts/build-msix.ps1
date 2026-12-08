param(
  [string]$PackageName = "EXPVN.EXPMyCVStudio",
  [string]$Publisher = "CN=768FB28F-99C4-4780-B577-DAE2E4DBADD7",
  [string]$PublisherDisplayName = "EXPVN",
  [string]$DisplayName = "EXP MyCV Studio",
  [switch]$SelfSign
)

$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $PSScriptRoot
$PkgJson = Get-Content (Join-Path $RootDir "package.json") -Raw | ConvertFrom-Json
$Version = $PkgJson.version
$MsixVersion = "$Version.0"
$ShortTag = "v$($Version -replace '\.0$', '')"

$ExePath = Join-Path $RootDir "src-tauri\target\release\mycv_studio.exe"
if (-not (Test-Path $ExePath)) {
  throw "Release binary not found at $ExePath. Run 'npx tauri build' first."
}

# Locate Windows SDK MakeAppx.exe (prefer newest installed SDK)
$KitsBin = "C:\Program Files (x86)\Windows Kits\10\bin"
$MakeAppx = Get-ChildItem $KitsBin -Recurse -Filter "makeappx.exe" -ErrorAction SilentlyContinue |
  Where-Object { $_.FullName -match '\\x64\\makeappx\.exe$' } |
  Sort-Object FullName -Descending |
  Select-Object -First 1

if (-not $MakeAppx) {
  throw "Windows SDK x64 makeappx.exe not found under $KitsBin"
}

$StagingDir = Join-Path $RootDir "src-tauri\target\release\msix_staging"
$AssetsDir = Join-Path $StagingDir "Assets"
$ReleaseDir = Join-Path $RootDir "release"
$OutMsix = Join-Path $ReleaseDir "EXP_MyCV_Studio_${ShortTag}.msix"

if (Test-Path $StagingDir) {
  Remove-Item $StagingDir -Recurse -Force
}
New-Item -ItemType Directory -Path $AssetsDir -Force | Out-Null
New-Item -ItemType Directory -Path $ReleaseDir -Force | Out-Null

# Copy main Tauri binary and Store-compatible icons
Copy-Item $ExePath (Join-Path $StagingDir "mycv_studio.exe") -Force
$IconsSrc = Join-Path $RootDir "src-tauri\icons"
foreach ($iconName in @("StoreLogo.png", "Square44x44Logo.png", "Square150x150Logo.png", "Square71x71Logo.png", "Square310x310Logo.png")) {
  $srcFile = Join-Path $IconsSrc $iconName
  if (Test-Path $srcFile) {
    Copy-Item $srcFile (Join-Path $AssetsDir $iconName) -Force
  }
}

# Create Wide310x150Logo.png (310x150) required when Square310x310Logo is specified in DefaultTile
Add-Type -AssemblyName System.Drawing
$WideLogoPath = Join-Path $AssetsDir "Wide310x150Logo.png"
$SrcIconForWide = Join-Path $IconsSrc "Square150x150Logo.png"
$wideBmp = New-Object System.Drawing.Bitmap 310, 150
$gfx = [System.Drawing.Graphics]::FromImage($wideBmp)
$gfx.Clear([System.Drawing.Color]::Transparent)
$gfx.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$tileSrcImg = [System.Drawing.Image]::FromFile($SrcIconForWide)
$drawSize = 110
$drawX = [int]((310 - $drawSize) / 2)
$drawY = [int]((150 - $drawSize) / 2)
$gfx.DrawImage($tileSrcImg, $drawX, $drawY, $drawSize, $drawSize)
$tileSrcImg.Dispose()
$gfx.Dispose()
$wideBmp.Save($WideLogoPath, [System.Drawing.Imaging.ImageFormat]::Png)
$wideBmp.Dispose()

# Generate AppxManifest.xml
$ManifestXml = @"
<?xml version="1.0" encoding="utf-8"?>
<Package
  xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
  xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
  xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
  IgnorableNamespaces="uap rescap">

  <Identity
    Name="$PackageName"
    Publisher="$Publisher"
    Version="$MsixVersion"
    ProcessorArchitecture="x64" />

  <Properties>
    <DisplayName>$DisplayName</DisplayName>
    <PublisherDisplayName>$PublisherDisplayName</PublisherDisplayName>
    <Description>EXP MyCV Studio - Professional Desktop CV Creator</Description>
    <Logo>Assets\StoreLogo.png</Logo>
  </Properties>

  <Resources>
    <Resource Language="en-us" />
  </Resources>

  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.26100.0" />
  </Dependencies>

  <Capabilities>
    <rescap:Capability Name="runFullTrust" />
  </Capabilities>

  <Applications>
    <Application
      Id="App"
      Executable="mycv_studio.exe"
      EntryPoint="Windows.FullTrustApplication">
      <uap:VisualElements
        DisplayName="$DisplayName"
        Description="EXP MyCV Studio - Professional Desktop CV Creator"
        BackgroundColor="transparent"
        Square150x150Logo="Assets\Square150x150Logo.png"
        Square44x44Logo="Assets\Square44x44Logo.png">
        <uap:DefaultTile
          Square71x71Logo="Assets\Square71x71Logo.png"
          Wide310x150Logo="Assets\Wide310x150Logo.png"
          Square310x310Logo="Assets\Square310x310Logo.png" />
      </uap:VisualElements>
    </Application>
  </Applications>
</Package>
"@

$ManifestPath = Join-Path $StagingDir "AppxManifest.xml"
[System.IO.File]::WriteAllText($ManifestPath, $ManifestXml, (New-Object System.Text.UTF8Encoding($false)))

Write-Host "[MSIX] Packing $OutMsix using $($MakeAppx.FullName)..."
& $MakeAppx.FullName pack /o /d $StagingDir /p $OutMsix
if ($LASTEXITCODE -ne 0) {
  throw "makeappx.exe failed with exit code $LASTEXITCODE"
}

if ($SelfSign) {
  $SignTool = Get-ChildItem $KitsBin -Recurse -Filter "signtool.exe" -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -match '\\x64\\signtool\.exe$' } |
    Sort-Object FullName -Descending |
    Select-Object -First 1
  if (-not $SignTool) {
    throw "signtool.exe not found for self-signing"
  }
  $cert = New-SelfSignedCertificate -Type Custom -Subject $Publisher -KeyUsage DigitalSignature -FriendlyName "EXP MyCV Studio Test MSIX Cert" -CertStoreLocation "Cert:\CurrentUser\My" -TextExtension @("2.5.29.37={text}1.3.6.1.5.5.7.3.3")
  & $SignTool.FullName sign /fd SHA256 /sha1 $cert.Thumbprint $OutMsix
  if ($LASTEXITCODE -ne 0) {
    throw "signtool.exe failed with exit code $LASTEXITCODE"
  }
  Write-Host "[MSIX] Self-signed for local testing with cert thumbprint: $($cert.Thumbprint)"
}

Write-Host "[MSIX] Created successfully: $OutMsix"
