from typing import Optional, Tuple
import base64
import os
from cryptography.fernet import Fernet, InvalidToken
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

"""
app/commons/app_security.py

Simple utilities to encrypt and decrypt strings using Fernet (symmetric encryption).
Also supports deriving a key from a password (PBKDF2HMAC) so you can use a passphrase.
Requires: cryptography
    pip install cryptography
"""




def generate_key() -> bytes:
    """
    Generate a new URL-safe base64-encoded 32-byte key suitable for Fernet.
    Returns bytes (already base64-encoded).
    """

    # generate key using the application secret key as entropy source
    secret_key = os.environ.get('SECRET_KEY', 'default_secret_key_change_me')
    key = base64.urlsafe_b64encode(secret_key.encode("utf-8").ljust(32)[:32])
    return key


def encrypt_string(plaintext: str) -> str:
    """
    Encrypt a plaintext string using the provided Fernet key.
    Returns the token as a utf-8 string.
    """
    key = generate_key()
    f = Fernet(key)
    token = f.encrypt(plaintext.encode("utf-8"))
    return token.decode("utf-8")


def decrypt_string(token: str) -> str:
    """
    Decrypt a token (utf-8 string) using the provided Fernet key.
    Raises InvalidToken on failure.
    """
    f = Fernet(generate_key())
    data = f.decrypt(token.encode("utf-8"))
    return data.decode("utf-8")


def derive_key_from_password(password: str, salt: Optional[bytes] = None, iterations: int = 390_000) -> Tuple[bytes, bytes]:
    """
    Derive a Fernet-compatible key from a password using PBKDF2HMAC (SHA256).
    If salt is None a 16-byte random salt will be generated.
    Returns a tuple (key, salt) where key is base64-url-safe encoded bytes suitable for Fernet.
    Save the salt alongside the token so you can derive the same key for decryption.
    """
    if salt is None:
        salt = os.urandom(16)
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=iterations,
    )
    key = base64.urlsafe_b64encode(kdf.derive(password.encode("utf-8")))
    return key, salt


def encrypt_with_password(plaintext: str, password: str) -> Tuple[str, bytes]:
    """
    Convenience: derive a key from password (with a random salt) and encrypt plaintext.
    Returns (token, salt). You must store the salt to decrypt later.
    """
    key, salt = derive_key_from_password(password)
    token = encrypt_string(plaintext, key)
    return token, salt


def decrypt_with_password(token: str, password: str, salt: bytes, iterations: int = 390_000) -> str:
    """
    Derive key from password and provided salt, then decrypt the token.
    Raises InvalidToken if decryption fails.
    """
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=iterations,
    )
    key = base64.urlsafe_b64encode(kdf.derive(password.encode("utf-8")))
    return decrypt_string(token, key)


# Minimal demonstration when run as script
if __name__ == "__main__":
    # symmetric key example
    key = generate_key()
    secret = "my secret message"
    token = encrypt_string(secret, key)
    print("Fernet token:", token)
    print("Decrypted:", decrypt_string(token, key))

    # password-derived example
    password = "correct horse battery staple"
    token2, salt2 = encrypt_with_password("another secret", password)
    print("Token (password):", token2)
    print("Salt (base64):", base64.b64encode(salt2).decode("utf-8"))
    print("Decrypted (password):", decrypt_with_password(token2, password, salt2))