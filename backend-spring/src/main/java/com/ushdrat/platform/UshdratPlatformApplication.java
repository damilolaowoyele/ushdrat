package com.ushdrat.platform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class UshdratPlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(UshdratPlatformApplication.class, args);
    }
}

