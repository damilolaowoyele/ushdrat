package com.ushdrat.platform.common.crypto;

import org.bouncycastle.crypto.generators.SCrypt;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.HexFormat;

public class WerkzeugScryptPasswordEncoder implements PasswordEncoder {

    private static final int DEFAULT_N = 32768;
    private static final int DEFAULT_R = 8;
    private static final int DEFAULT_P = 1;
    private static final int KEY_LENGTH_BYTES = 64;
    private static final int SALT_LENGTH = 16;
    private static final String SALT_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

    private final SecureRandom random = new SecureRandom();

    @Override
    public String encode(CharSequence rawPassword) {
        StringBuilder saltBuilder = new StringBuilder(SALT_LENGTH);
        for (int i = 0; i < SALT_LENGTH; i++) {
            saltBuilder.append(SALT_CHARS.charAt(random.nextInt(SALT_CHARS.length())));
        }
        String salt = saltBuilder.toString();

        byte[] derived = SCrypt.generate(
                rawPassword.toString().getBytes(StandardCharsets.UTF_8),
                salt.getBytes(StandardCharsets.UTF_8),
                DEFAULT_N,
                DEFAULT_R,
                DEFAULT_P,
                KEY_LENGTH_BYTES
        );

        String hexHash = HexFormat.of().formatHex(derived);
        return String.format("scrypt:%d:%d:%d$%s$%s", DEFAULT_N, DEFAULT_R, DEFAULT_P, salt, hexHash);
    }

    @Override
    public boolean matches(CharSequence rawPassword, String encodedPassword) {
        if (encodedPassword == null || !encodedPassword.startsWith("scrypt:")) {
            return false;
        }

        String[] parts = encodedPassword.split("\\$");
        if (parts.length != 3) {
            return false;
        }

        String params = parts[0]; // e.g. "scrypt:32768:8:1"
        String salt = parts[1];
        String expectedHashHex = parts[2];

        String[] p = params.split(":");
        if (p.length < 4) {
            return false;
        }

        int n = Integer.parseInt(p[1]);
        int r = Integer.parseInt(p[2]);
        int parallel = Integer.parseInt(p[3]);

        byte[] candidateDerived = SCrypt.generate(
                rawPassword.toString().getBytes(StandardCharsets.UTF_8),
                salt.getBytes(StandardCharsets.UTF_8),
                n,
                r,
                parallel,
                KEY_LENGTH_BYTES
        );

        String candidateHex = HexFormat.of().formatHex(candidateDerived);
        return MessageDigest.isEqual(
                candidateHex.getBytes(StandardCharsets.UTF_8),
                expectedHashHex.getBytes(StandardCharsets.UTF_8)
        );
    }
}

