package com.ushdrat.platform.common.crypto;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Arrays;
import java.util.Base64;

@Service
public class FernetCredentialService {

    private final byte[] signingKey;
    private final byte[] encryptionKey;
    private final SecureRandom secureRandom = new SecureRandom();

    public FernetCredentialService(@Value("${security.encryption.secret-key}") String base64Key) {
        try {
            byte[] decodedKey = Base64.getUrlDecoder().decode(base64Key);
            if (decodedKey.length != 32) {
                // If not exactly 32 bytes, derive 32 bytes via SHA-256
                MessageDigest sha = MessageDigest.getInstance("SHA-256");
                decodedKey = sha.digest(base64Key.getBytes(StandardCharsets.UTF_8));
            }
            this.signingKey = Arrays.copyOfRange(decodedKey, 0, 16);
            this.encryptionKey = Arrays.copyOfRange(decodedKey, 16, 32);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to initialize Fernet credential keys", e);
        }
    }

    public String encrypt(String plaintext) {
        if (plaintext == null) return null;
        try {
            byte version = (byte) 0x80;
            long timestamp = Instant.now().getEpochSecond();
            byte[] iv = new byte[16];
            secureRandom.nextBytes(iv);

            Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
            cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(encryptionKey, "AES"), new IvParameterSpec(iv));
            byte[] ciphertext = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));

            ByteBuffer buffer = ByteBuffer.allocate(1 + 8 + 16 + ciphertext.length);
            buffer.put(version);
            buffer.putLong(timestamp);
            buffer.put(iv);
            buffer.put(ciphertext);
            byte[] payloadToSign = buffer.array();

            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(signingKey, "HmacSHA256"));
            byte[] hmac = mac.doFinal(payloadToSign);

            byte[] tokenBytes = new byte[payloadToSign.length + hmac.length];
            System.arraycopy(payloadToSign, 0, tokenBytes, 0, payloadToSign.length);
            System.arraycopy(hmac, 0, tokenBytes, payloadToSign.length, hmac.length);

            return Base64.getUrlEncoder().encodeToString(tokenBytes);
        } catch (Exception e) {
            throw new RuntimeException("Fernet encryption failed", e);
        }
    }

    public String decrypt(String token) {
        if (token == null || token.isBlank()) return null;
        try {
            byte[] tokenBytes = Base64.getUrlDecoder().decode(token);
            if (tokenBytes.length < 1 + 8 + 16 + 32) {
                throw new IllegalArgumentException("Invalid Fernet token length");
            }

            int payloadLength = tokenBytes.length - 32;
            byte[] payload = Arrays.copyOfRange(tokenBytes, 0, payloadLength);
            byte[] receivedHmac = Arrays.copyOfRange(tokenBytes, payloadLength, tokenBytes.length);

            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(signingKey, "HmacSHA256"));
            byte[] computedHmac = mac.doFinal(payload);

            if (!MessageDigest.isEqual(receivedHmac, computedHmac)) {
                throw new SecurityException("Fernet HMAC verification failed: token signature invalid");
            }

            ByteBuffer buffer = ByteBuffer.wrap(payload);
            byte version = buffer.get();
            if (version != (byte) 0x80) {
                throw new IllegalArgumentException("Unsupported Fernet version: " + version);
            }
            long timestamp = buffer.getLong(); // unused directly or can check TTL
            byte[] iv = new byte[16];
            buffer.get(iv);
            byte[] ciphertext = new byte[buffer.remaining()];
            buffer.get(ciphertext);

            Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
            cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(encryptionKey, "AES"), new IvParameterSpec(iv));
            byte[] decrypted = cipher.doFinal(ciphertext);

            return new String(decrypted, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Fernet decryption failed", e);
        }
    }
}

