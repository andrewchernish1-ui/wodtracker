$VPS_IP = "95.215.8.138"
$VPS_USER = "root"

Write-Host "Проверка VPS..." -ForegroundColor Cyan

$script = @'
echo "=== System Info ==="
uname -a
echo ""
echo "=== Nginx Status ==="
systemctl status nginx --no-pager -l 2>&1 | head -5
echo ""
echo "=== Nginx Sites ==="
ls -la /etc/nginx/sites-enabled/ 2>&1
echo ""
if [ -f /etc/nginx/sites-enabled/default ]; then
    echo "=== Default Nginx Config ==="
    cat /etc/nginx/sites-enabled/default 2>&1
fi
echo ""
echo "=== Node Version ==="
node --version 2>&1 || echo "Node not installed"
echo ""
echo "=== PM2 Processes ==="
pm2 list 2>&1 || echo "PM2 not installed"
echo ""
echo "=== PostgreSQL ==="
systemctl status postgresql --no-pager 2>&1 | head -5
echo ""
echo "=== Listening Ports ==="
netstat -tuln 2>&1 | head -20
echo ""
echo "=== Project Directory ==="
ls -la /var/www/ 2>&1 || echo "/var/www not found"
'@

$script | ssh -o StrictHostKeyChecking=no -o ConnectTimeout=30 "${VPS_USER}@${VPS_IP}" "bash -s"
