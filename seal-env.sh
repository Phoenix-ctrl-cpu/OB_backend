#!/bin/bash

# Check for required arguments
if [[ "$#" -ne 2 ]]; then
    echo "Usage: $0 <encrypt|decrypt> <salt>"
    exit 1
fi

ACTION=$1
SALT=$2

case "$ACTION" in
    encrypt)
        echo "Encrypting .env file..."
        openssl enc -aes-256-cbc -salt -in .env -out .env.enc -k "$SALT"
        echo ".env file encrypted to .env.enc"
        ;;
    decrypt)
        echo "Decrypting .env.enc file..."
        openssl enc -aes-256-cbc -d -in .env.enc -out .env -k "$SALT"
        echo ".env.enc file decrypted to .env"
        ;;
    *)
        echo "Invalid action: $ACTION"
        echo "Usage: $0 <encrypt|decrypt> <salt>"
        exit 1
        ;;
esac