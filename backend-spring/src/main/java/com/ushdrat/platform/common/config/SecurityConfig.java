package com.ushdrat.platform.common.config;

import com.ushdrat.platform.common.crypto.WerkzeugScryptPasswordEncoder;
import com.ushdrat.platform.identity.security.UnifiedAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final UnifiedAuthenticationFilter unifiedAuthenticationFilter;

    public SecurityConfig(UnifiedAuthenticationFilter unifiedAuthenticationFilter) {
        this.unifiedAuthenticationFilter = unifiedAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new WerkzeugScryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
            .authorizeHttpRequests(auth -> auth
                // Public auth endpoints
                .requestMatchers(HttpMethod.POST, "/login", "/signUp", "/forgot-password", "/reset-password").permitAll()
                // Public system metadata, tags, categories, datasets, and public hub dataset exploration (REQ-CAT-01 to REQ-CAT-06)
                .requestMatchers(HttpMethod.GET, "/api/app-info", "/api/v1/tags", "/api/v1/tags/**", "/api/v1/categories", "/api/v1/categories/**", "/api/v1/datasets", "/api/v1/datasets/**", "/hub_api/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/hub_api/*/data", "/hub_api/**/data").permitAll()
                // Public thumbnails for charts and dashboards
                .requestMatchers(HttpMethod.GET, "/charts/thumbnail/**", "/dashboards/thumbnail/**", "/api/v1/charts/thumbnail/**", "/api/v1/dashboards/thumbnail/**").permitAll()
                // Telemetry & Documentation
                .requestMatchers("/actuator/**", "/swagger-ui/**", "/v3/api-docs/**", "/swagger-ui.html").permitAll()
                // All other business endpoints require authentication
                .anyRequest().authenticated()
            )
            .addFilterBefore(unifiedAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("http://localhost:4200", "http://localhost:3000", "http://127.0.0.1:*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        config.setExposedHeaders(List.of("Authorization", "Content-Disposition"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
