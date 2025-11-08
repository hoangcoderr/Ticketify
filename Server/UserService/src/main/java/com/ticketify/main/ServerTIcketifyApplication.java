package com.ticketify.main;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class ServerTIcketifyApplication {

    public static void main(String[] args) {
        SpringApplication.run(ServerTIcketifyApplication.class, args);
    }

}
