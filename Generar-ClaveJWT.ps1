# Ejecutar desde PowerShell: .\scripts\Generar-ClaveJWT.ps1
# Genera 64 bytes criptograficamente aleatorios para HS256.
# La variable dura solo en esta sesion de PowerShell. En IntelliJ copiar el valor
# a JWT_SECRET en las configuraciones de usuarios, productos y carrito.
$ErrorActionPreference = 'Stop'
$bytes = New-Object byte[] 64
$generador = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try {
    $generador.GetBytes($bytes)
} finally {
    $generador.Dispose()
}
$clave = [Convert]::ToBase64String($bytes)
$env:JWT_SECRET = $clave
Write-Host 'JWT_SECRET generado (Base64 de 64 bytes). Usa este MISMO valor en los tres servicios:' -ForegroundColor Green
Write-Output $clave
Write-Host 'La clave solo esta en la sesion actual. No la subas a Git ni la publiques.' -ForegroundColor Yellow
