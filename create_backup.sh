#!/bin/bash
# DataCorp Project Backup Script
# Crea un archivo comprimido con todo el proyecto listo para subir

echo "🚀 Creating DataCorp Project Backup..."

# Crear directorio de backup
backup_dir="/tmp/datacorp_backup_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$backup_dir"

# Copiar todos los archivos excepto node_modules y .git
echo "📦 Copying project files..."
rsync -av --exclude='node_modules' --exclude='.git' --exclude='server.log' /home/summer4115/Desktop/DATACORP/ "$backup_dir/"

# Crear archivo ZIP
echo "🗜️ Creating ZIP archive..."
cd /tmp
zip_file="DataCorp_Platform_$(date +%Y%m%d_%H%M%S).zip"
zip -r "$zip_file" "$(basename "$backup_dir")"

echo "✅ Backup completed!"
echo "📁 Backup location: /tmp/$zip_file"
echo "📊 Backup size: $(du -h "/tmp/$zip_file" | cut -f1)"

# Mostrar contenido del backup
echo -e "\n📋 Backup contents:"
unzip -l "/tmp/$zip_file" | head -20
echo "..."
echo "Total files: $(unzip -l "/tmp/$zip_file" | tail -1 | awk '{print $2}')"

echo -e "\n🎯 Next steps:"
echo "1. Download: /tmp/$zip_file"
echo "2. Go to: https://github.com/osk4114/DataCorp"
echo "3. Upload all files via web interface"
echo "4. Or extract and push from another machine with working Git setup"

# Limpiar directorio temporal
rm -rf "$backup_dir"

echo -e "\n✨ DataCorp Platform ready for deployment!"
