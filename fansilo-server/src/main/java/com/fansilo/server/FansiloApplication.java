package com.fansilo.server;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.fansilo.server.mapper")
public class FansiloApplication {
    public static void main(String[] args) {
        SpringApplication.run(FansiloApplication.class, args);
    }
}
