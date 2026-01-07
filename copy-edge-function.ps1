# Script PowerShell per copiare il codice dell'Edge Function negli appunti

Write-Host "Copiando il codice dell'Edge Function negli appunti..." -ForegroundColor Cyan

$functionPath = "supabase\functions\send-notification\index.ts"

if (Test-Path $functionPath) {
    Get-Content $functionPath -Raw | Set-Clipboard
    Write-Host "Codice copiato negli appunti!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Prossimi passi:" -ForegroundColor Yellow
    Write-Host "1. Vai su Supabase Dashboard -> Edge Functions"
    Write-Host "2. Clicca su Create a new function"
    Write-Host "3. Nome: send-notification"
    Write-Host "4. Incolla il codice (Ctrl+V)"
    Write-Host "5. Clicca su Deploy"
} else {
    Write-Host "File non trovato: $functionPath" -ForegroundColor Red
    Write-Host "Assicurati di essere nella directory principale del progetto" -ForegroundColor Yellow
}

Write-Host ""
Read-Host "Premi INVIO per chiudere"
