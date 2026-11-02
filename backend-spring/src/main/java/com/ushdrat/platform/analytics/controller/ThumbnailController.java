package com.ushdrat.platform.analytics.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
public class ThumbnailController {

    private static final Logger log = LoggerFactory.getLogger(ThumbnailController.class);

    @Value("${ushdrat.uploads.path:./uploads}")
    private String uploadsPath;

    // 1x1 transparent PNG bytes as safe fallback
    private static final byte[] TRANSPARENT_PNG = new byte[]{
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
            0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08,
            0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, (byte) 0xC4, (byte) 0x89, 0x00, 0x00, 0x00,
            0x0A, 0x49, 0x44, 0x41, 0x54, 0x78, (byte) 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
            0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, (byte) 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49,
            0x45, 0x4E, 0x44, (byte) 0xAE, 0x42, 0x60, (byte) 0x82
    };

    @GetMapping(value = {
            "/charts/thumbnail/{filename:.+}",
            "/api/v1/charts/thumbnail/{filename:.+}"
    })
    public ResponseEntity<Resource> getChartThumbnail(@PathVariable String filename) {
        return serveThumbnail("charts", filename);
    }

    @GetMapping(value = {
            "/dashboards/thumbnail/{filename:.+}",
            "/api/v1/dashboards/thumbnail/{filename:.+}"
    })
    public ResponseEntity<Resource> getDashboardThumbnail(@PathVariable String filename) {
        return serveThumbnail("dashboards", filename);
    }

    private ResponseEntity<Resource> serveThumbnail(String subfolder, String filename) {
        // Prevent path traversal
        String safeName = Paths.get(filename).getFileName().toString();

        List<Path> candidates = List.of(
                Paths.get(uploadsPath, "thumbnails", safeName),
                Paths.get(uploadsPath, subfolder, safeName),
                Paths.get(uploadsPath, safeName),
                Paths.get("./uploads/thumbnails", safeName),
                Paths.get("./uploads", safeName),
                Paths.get("../backend/app/uploads/thumbnails", safeName),
                Paths.get("../backend/app/uploads", safeName)
        );

        for (Path candidate : candidates) {
            Path normalized = candidate.toAbsolutePath().normalize();
            if (Files.exists(normalized) && Files.isRegularFile(normalized)) {
                MediaType mediaType = resolveMediaType(safeName);
                Resource resource = new FileSystemResource(normalized);
                return ResponseEntity.ok()
                        .contentType(mediaType)
                        .header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400")
                        .body(resource);
            }
        }

        log.debug("Thumbnail not found for file: {}. Serving fallback transparent image.", safeName);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(new org.springframework.core.io.ByteArrayResource(TRANSPARENT_PNG));
    }

    private MediaType resolveMediaType(String filename) {
        String lower = filename.toLowerCase();
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
            return MediaType.IMAGE_JPEG;
        }
        if (lower.endsWith(".gif")) {
            return MediaType.IMAGE_GIF;
        }
        return MediaType.IMAGE_PNG;
    }
}

