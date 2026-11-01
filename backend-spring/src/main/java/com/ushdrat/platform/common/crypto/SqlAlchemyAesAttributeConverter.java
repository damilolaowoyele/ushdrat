package com.ushdrat.platform.common.crypto;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.Base64;

@Converter
@Component
public class SqlAlchemyAesAttributeConverter implements AttributeConverter<String, String> {

    private final SecretKeySpec keySpec;
    private final IvParameterSpec ivSpec;

    public SqlAlchemyAesAttributeConverter(@Value("${security.encryption.secret-key}") String secretKey) {
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-256");
            byte[] keyHash = sha.digest(secretKey.getBytes(StandardCharsets.UTF_8)); // 32 bytes = AES-256
            byte[] ivBytes = Arrays.copyOfRange(keyHash, 0, 16); // IV is keyHash[0..15]
            this.keySpec = new SecretKeySpec(keyHash, "AES");
            this.ivSpec = new IvParameterSpec(ivBytes);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to initialize AES key derivation", e);
        }
    }

    @Override
    public String convertToDatabaseColumn(String attribute) {
        if (attribute == null) return null;
        try {
            Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
            cipher.init(Cipher.ENCRYPT_MODE, keySpec, ivSpec);
            byte[] encrypted = cipher.doFinal(attribute.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(encrypted);
        } catch (Exception e) {
            throw new RuntimeException("Database column encryption failed", e);
        }
    }

    @Override
    public String convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isBlank()) return null;
        try {
            byte[] ciphertext = Base64.getDecoder().decode(dbData);
            Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
            cipher.init(Cipher.DECRYPT_MODE, keySpec, ivSpec);
            return new String(cipher.doFinal(ciphertext), StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Database column decryption failed", e);
        }
    }
}

