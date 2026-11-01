package com.ushdrat.platform.ingestion.dhis;

import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Base64;
import java.util.concurrent.Executors;

@Component
public class DhisRestClient {

    public RestClient createClient(String baseUrl, String username, String password) {
        HttpClient httpClient = HttpClient.newBuilder()
                .executor(Executors.newVirtualThreadPerTaskExecutor())
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(httpClient);
        requestFactory.setReadTimeout(Duration.ofSeconds(60));

        String authString = (username != null ? username : "") + ":" + (password != null ? password : "");
        String basicAuth = Base64.getEncoder().encodeToString(authString.getBytes(StandardCharsets.UTF_8));

        String cleanBaseUrl = baseUrl != null ? baseUrl.replaceAll("/+$", "") : "";

        return RestClient.builder()
                .baseUrl(cleanBaseUrl)
                .requestFactory(requestFactory)
                .defaultHeader("Authorization", "Basic " + basicAuth)
                .defaultHeader("Accept", "application/json")
                .build();
    }
}

