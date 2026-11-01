package com.ushdrat.platform.common.crypto;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class CryptoContinuityTest {

    private static final String SECRET_KEY = "8WoHInO02yvGgYUYWCLQAY0Giowa_ww628JoVow7kDE=";

    @Test
    void testWerkzeugScryptMatchesEmpiricalHashFromSpike1() {
        WerkzeugScryptPasswordEncoder encoder = new WerkzeugScryptPasswordEncoder();

        // Hash generated in Spike 1 by Python werkzeug.security.generate_password_hash("admin_password_2026!")
        String empiricalWerkzeugHash = "scrypt:32768:8:1$VLlF8YwzNZJZSFLo$a15f54fc1a530808140951175be8b9f6923ea9ec9b982beacafd9c73e3b2e1deff2ab9d05535e6f0378c38a4cb35f130cba4a70243ad65f35057a3ce9571f175";

        assertTrue(encoder.matches("admin_password_2026!", empiricalWerkzeugHash),
                "WerkzeugScryptPasswordEncoder must match Python Werkzeug generated hash");

        assertFalse(encoder.matches("wrong_password", empiricalWerkzeugHash),
                "WerkzeugScryptPasswordEncoder must reject incorrect password");

        // Test dynamic encode and match
        String dynamicHash = encoder.encode("mySecretHealthPassword2026");
        assertTrue(dynamicHash.startsWith("scrypt:32768:8:1$"));
        assertTrue(encoder.matches("mySecretHealthPassword2026", dynamicHash));
    }

    @Test
    void testSqlAlchemyAesConverterMatchesEmpiricalCiphertextFromSpike1() {
        SqlAlchemyAesAttributeConverter converter = new SqlAlchemyAesAttributeConverter(SECRET_KEY);

        // Ciphertext generated in Spike 1 by sqlalchemy_utils AesEngine with SECRET_KEY
        String empiricalCiphertext = "B+/KV1TLY8MtqnkIswxotKnMN6eoXXJCNWQfnGzcH+VWtNXtxB53TyREj6ZoiPJa";
        String expectedPlaintext = "postgres_super_secret_db_pass_123!";

        String decrypted = converter.convertToEntityAttribute(empiricalCiphertext);
        assertEquals(expectedPlaintext, decrypted,
                "SqlAlchemyAesAttributeConverter must decrypt Python sqlalchemy_utils AesEngine ciphertext");

        // Test round-trip encryption/decryption
        String encrypted = converter.convertToDatabaseColumn("new_production_password_xyz");
        assertEquals("new_production_password_xyz", converter.convertToEntityAttribute(encrypted));
    }

    @Test
    void testFernetCredentialServiceRoundTrip() {
        FernetCredentialService fernet = new FernetCredentialService(SECRET_KEY);

        String plaintext = "dhis2_super_secret_token_abc";
        String encryptedToken = fernet.encrypt(plaintext);

        assertNotNull(encryptedToken);
        String decrypted = fernet.decrypt(encryptedToken);
        assertEquals(plaintext, decrypted, "Fernet encryption roundtrip must match plaintext");
    }
}

