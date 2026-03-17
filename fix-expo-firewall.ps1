# Run this as Administrator to allow Expo Metro through Windows Firewall
Write-Host "Adding Expo firewall rules..." -ForegroundColor Cyan

netsh advfirewall firewall add rule name="Expo Metro 8081" dir=in action=allow protocol=TCP localport=8081
netsh advfirewall firewall add rule name="Expo Metro 19000" dir=in action=allow protocol=TCP localport=19000
netsh advfirewall firewall add rule name="Expo Metro 19001" dir=in action=allow protocol=TCP localport=19001

Write-Host "Done! Firewall rules added. Now run: npm start" -ForegroundColor Green
pause
