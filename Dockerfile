FROM alpine:3.18

# 1. Instalamos kubectl
RUN apk add --no-cache curl \
    && curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" \
    && chmod +x kubectl \
    && mv kubectl /usr/local/bin/

# 2. Creamos la carpeta de configuración para el usuario root
RUN mkdir -p /root/.kube

# 3. COPIAMOS tu archivo de configuración real al contenedor
# (Asegúrate de tener el archivo 'admin.conf' o 'config' en la misma carpeta)
COPY ./kubeconfig /root/.kube/config

# 4. Cuando el contenedor inicie, que abra un shell
CMD ["sh"]