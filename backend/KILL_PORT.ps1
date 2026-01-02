# Quick script to kill process on port 8000
# Usage: .\KILL_PORT.ps1

$port = 8000
Write-Host "Checking port $port..."

$connection = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue

if ($connection) {
    $pid = $connection.OwningProcess
    Write-Host "Found process $pid using port $port"
    Stop-Process -Id $pid -Force
    Write-Host "✅ Killed process $pid"
    Start-Sleep -Seconds 1
    
    # Verify
    $check = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if (-not $check) {
        Write-Host "✅ Port $port is now free!"
    } else {
        Write-Host "⚠️ Port still in use"
    }
} else {
    Write-Host "✅ Port $port is already free"
}

