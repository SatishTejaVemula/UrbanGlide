#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TF_DIR="${ROOT_DIR}/terraform"

if ! command -v terraform >/dev/null 2>&1; then
  echo "Error: terraform is not installed."
  exit 1
fi

PUBLIC_IP="$(terraform -chdir="${TF_DIR}" output -raw public_ip)"
SSH_KEY="$(terraform -chdir="${TF_DIR}" output -raw ssh_private_key_path)"
SSH_OPTS=(-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=10 -i "${SSH_KEY}")

echo "==> Target server: ubuntu@${PUBLIC_IP}"
echo "==> Waiting for SSH and Docker initialization..."

for i in $(seq 1 60); do
  if ssh "${SSH_OPTS[@]}" "ubuntu@${PUBLIC_IP}" "test -f /opt/urbanglide/.cloud-init-ready && docker compose version >/dev/null 2>&1"; then
    echo "==> Docker is ready on ${PUBLIC_IP}."
    break
  fi
  if [ "$i" -eq 60 ]; then
    echo "Error: Timed out waiting for cloud-init and Docker installation."
    exit 1
  fi
  sleep 5
done

echo "==> Ensuring .env exists on remote server..."
ssh "${SSH_OPTS[@]}" "ubuntu@${PUBLIC_IP}" bash -s "${PUBLIC_IP}" <<'REMOTE_ENV'
set -euo pipefail
PUBLIC_IP="$1"
ENV_FILE="/opt/urbanglide/.env"

if [ ! -f "$ENV_FILE" ]; then
  DB_PASS="$(openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | head -c 24)"
  JWT_KEY="$(openssl rand -hex 32)"
  cat > "$ENV_FILE" <<EOF
MYSQL_ROOT_PASSWORD=${DB_PASS}
JWT_SECRET=${JWT_KEY}
CORS_ALLOWED_ORIGINS=http://${PUBLIC_IP},http://localhost,http://localhost:5173
EOF
  chmod 600 "$ENV_FILE"
  echo "Created new $ENV_FILE"
else
  if grep -q '^CORS_ALLOWED_ORIGINS=' "$ENV_FILE"; then
    sed -i "s|^CORS_ALLOWED_ORIGINS=.*|CORS_ALLOWED_ORIGINS=http://${PUBLIC_IP},http://localhost,http://localhost:5173|" "$ENV_FILE"
  else
    echo "CORS_ALLOWED_ORIGINS=http://${PUBLIC_IP},http://localhost,http://localhost:5173" >> "$ENV_FILE"
  fi
  echo "Updated CORS_ALLOWED_ORIGINS in existing $ENV_FILE"
fi
REMOTE_ENV

echo "==> Syncing project source to /opt/urbanglide..."
COPYFILE_DISABLE=1 tar \
  --exclude='.git' \
  --exclude='node_modules' \
  --exclude='*/node_modules' \
  --exclude='target' \
  --exclude='*/target' \
  --exclude='uploads' \
  --exclude='*/uploads' \
  --exclude='terraform' \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude='.DS_Store' \
  -czf - -C "${ROOT_DIR}" . | \
  ssh "${SSH_OPTS[@]}" "ubuntu@${PUBLIC_IP}" "tar -xzf - -C /opt/urbanglide"

echo "==> Building and starting Docker Compose stack..."
ssh "${SSH_OPTS[@]}" "ubuntu@${PUBLIC_IP}" "cd /opt/urbanglide && docker compose up -d --build --remove-orphans"

echo "==> Waiting for services to report healthy..."
for i in $(seq 1 40); do
  if curl -fsS "http://${PUBLIC_IP}/healthz" >/dev/null 2>&1 && \
     curl -fsS "http://${PUBLIC_IP}/api/auth/test" >/dev/null 2>&1; then
    echo "==> Deployment healthy!"
    break
  fi
  if [ "$i" -eq 40 ]; then
    echo "Warning: Services did not all pass HTTP check within timeout. Current status:"
    ssh "${SSH_OPTS[@]}" "ubuntu@${PUBLIC_IP}" "cd /opt/urbanglide && docker compose ps"
    exit 1
  fi
  sleep 10
done

echo ""
echo "UrbanGlide deployed successfully!"
echo "Deployment URL: http://${PUBLIC_IP}"
